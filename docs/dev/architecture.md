# Architecture

Deskflow ships three executables built from the static libraries in `src/lib`:

| Executable | Source | Role |
|---|---|---|
| `deskflow` (GUI) | `src/apps/deskflow-gui` | Qt Widgets configuration UI; starts and monitors the core. |
| `deskflow-core` | `src/apps/deskflow-core` | Headless server or client that shares the keyboard and mouse. |
| `deskflow-daemon` | `src/apps/deskflow-daemon` | Windows service that runs the core in the user's session. |

## Library layering

Each row is a component: a CMake target and the source files that belong to it. A component may
include headers from itself and from the components it depends on, directly or transitively; its
CMake target links exactly the components in the "Depends on" column. The graph has no cycles.

<!-- layering:components:begin -->
| Layer | Component (CMake target) | Sources (path prefixes under src/) | Depends on | Contents |
|---|---|---|---|---|
| 0 | `common` | `lib/common/` | | Settings, constants, enums, IPC helpers, the status sink. Qt Core (+ DBus on Linux) only. |
| 1 | `arch` | `lib/arch/` | `common` | OS abstraction: sockets, threads, sleep, daemon/service helpers. |
| 2 | `base` | `lib/base/` `lib/mt/` | `arch` | Logging, strings, the event queue; legacy `Thread`/`Mutex`/`CondVar`. |
| 3 | `io` | `lib/io/` | `base` | Streams. |
| 4 | `net` | `lib/net/` | `io` | TCP and TLS sockets, fingerprints, certificate generation. |
| 4 | `domain` | `lib/deskflow/` | `io` | Protocol, key maps and key state, clipboard, `Screen`, `IPlatformScreen`, `AppUtil`. |
| 5 | `server` | `lib/server/` | `domain` `net` | Server state machine and client proxies. |
| 5 | `client` | `lib/client/` | `domain` `net` | Client state machine and server proxies. |
| 5 | `platform` | `lib/platform/` | `domain` | `IPlatformScreen` per OS: X11, libei/portal, macOS, Windows; the X11 keyboard-layout lookup (`XkbLayoutsParser`). |
| 6 | `app` | `lib/deskflow/App.` `lib/deskflow/ServerApp.` `lib/deskflow/ClientApp.` `lib/deskflow/ipc/` `lib/deskflow/unix/AppUtilUnix.` `lib/deskflow/win32/AppUtilWindows.` | `server` `client` `platform` | Process wiring: create a platform screen, run the server or client, IPC servers. |
| 6 | `gui` | `lib/gui/` | `net` | Qt Widgets UI, IPC clients. |
| 7 | `deskflow-core` | `apps/deskflow-core/` | `app` | Executable. |
| 7 | `deskflow-daemon` | `apps/deskflow-daemon/` | `app` | Executable (Windows). |
| 7 | `deskflow-gui` | `apps/deskflow-gui/` | `gui` | Executable. |
<!-- layering:components:end -->

`src/lib/deskflow` builds two targets: `app` takes the files listed in its row (the longest
matching prefix wins) and `domain` takes the rest. `src/lib/mt` has no target of its own; its files
are built into `base` because the event queue locks with `mt` types and `mt` logs through `base`.

Rules:

- The domain talks to the OS only through interfaces such as `IPlatformScreen`, `IEventQueue` and
  `IArchMultithread`. It must not include `platform/`, `server/` or `client/` headers, spawn
  processes, or call into the GUI. Side effects that belong to the application are injected; for
  example `Screen::setEnterLeaveHandler` lets `ServerApp`/`ClientApp` run the user's screen
  enter/exit commands (`App::runScreenCommand`).
- `server`, `client` and `platform` are siblings and do not include each other.
- Status for the GUI (`connectionState`, `peerFingerprint`, ...) is reported through
  `deskflow::reportStatus` (`common/StatusSink.h`). The lower layers never see IPC: the core's
  `CoreIpcServer` installs itself as the `IStatusSink` and forwards each message to the GUI.
  Without a sink, as in unit tests, reports are dropped; tests install a fake sink to assert them.
- `gui` must not link `platform`, `server`, `client` or `app`; the core is reached over IPC. TLS
  certificate policy and the trusted-fingerprint databases live in `gui/TlsUtility`, not in
  `MainWindow`.
- Executables only compose libraries; they contain no logic beyond argument parsing and startup.

### Enforcement

`cmake/CheckLayering.cmake` reads the tables in this section and runs as the `LayeringCheck` ctest
test (registered in `src/unittests`, so it runs locally and in CI with the unit tests). It fails when
a source file under `src/lib` or `src/apps` is in no component, when a file includes
(`#include`/`#import`, quotes or angle brackets) a header of a component it may not use, when the
graph has a cycle, when a component has no CMake target (only `deskflow-daemon` may be missing,
off Windows), when a target's links to other components differ from "Depends on", when a target
builds a source file that the table gives to another component, or when an exception below is no
longer needed. A quoted include is resolved against the including file's directory first
(`"ServerApp.h"`, `"ipc/CoreIpcServer.h"`, `"../server/Server.h"`), then against `src/lib`.
Only direct includes are checked: a header that is allowed may itself include headers of a higher
component, which the exceptions below rely on. Run it alone with
`ctest --test-dir build/src/unittests -R LayeringCheck --output-on-failure`.

To add a dependency, change the table and the target's `target_link_libraries` together. Adding an
exception is a last resort; remove exceptions rather than extend them.

### Remaining exceptions

These includes cross the layering and are allowed file by file.

<!-- layering:exceptions:begin -->
| File (under src/) | Includes | Why |
|---|---|---|
| `lib/arch/win32/ArchDaemonWindows.cpp` | `base/Log.h` | Windows `arch` code logs through `base`, which links `arch`. Log through `IArchLog` instead. |
| `lib/arch/win32/ArchMiscWindows.cpp` | `base/Log.h` `base/String.h` | As above. |
| `lib/arch/win32/ArchNetworkWinsock.cpp` | `base/Log.h` | As above. |
| `lib/platform/MSWindowsScreen.cpp` | `deskflow/App.h` | Calls `AppUtilWindows::instance()` (`app`) for the current keyboard layout, so `platform` needs a symbol from `app`, which comes before it on the link line. MSVC's linker resolves that; GNU ld (MinGW) would not. Move that query into `platform`. |
| `lib/platform/MSWindowsDesks.cpp` | `deskflow/win32/AppUtilWindows.h` | As above. |
<!-- layering:exceptions:end -->

## Legacy threading versus Qt

The core started as a Qt-free C++ code base and is migrating to Qt and the standard library.

| Concern | Legacy (`arch` to `platform`) | Qt / std |
|---|---|---|
| Threads | `Thread`, `IArchMultithread` | `QThread`, `std::thread` |
| Locks | `Mutex`, `Lock`, `CondVar` | `QMutex`, `std::mutex`, `std::condition_variable` |
| Events | `IEventQueue` / `EventQueue`, `EventTypes` | signals and slots, `QMetaObject::invokeMethod` |
| Logging | `LOG_*` macros (`CLOG`) | `qDebug()` etc., routed into `CLOG` by `deskflow-core` |

Rule for new code: use Qt or the standard library. Extend the legacy types only when changing code
that already uses them, and keep each class on one side; do not mix a `Mutex` and a `QMutex` in
the same class. Code in `common` and `gui` is Qt only.

Threading in `deskflow-core`: the Qt main thread runs the Qt event loop and the core IPC server.
`App::run` moves the `App` to a dedicated `QThread` that runs the legacy `EventQueue` and the
server or client. Platform code may add its own threads (for example the glib main loop for
portals, or the macOS event tap). `Settings` is shared by all of them and serialises access
internally; objects that own a `QLocalSocket` must be used from their own thread, which is why
`CoreIpcServer::sendStatus` queues onto the IPC server's thread.

`Settings` is read by the app layer and passed down, not read by the libraries below it. The app
builds a plain options struct from `Settings` and hands it to the objects that need it; tests and
fuzzers fill the struct directly instead of writing a settings file. The server library follows
this: `ServerApp` builds a `server::ServerOptions` (known screens and their per-screen settings,
global server options, listen address, protocol) and passes it to `Config`, and `Server` reads the
protocol from its `Config`. New code in `server`, `client`, `platform`, `net` and `domain` takes its
settings the same way; the remaining `Settings::` calls in those layers are to be moved over.

## Processes and IPC

```
             QProcess (desktop mode)
  GUI  ─────────────────────────────────────▶  deskflow-core
   │   ◀──── core IPC (QLocalSocket) ─────────┘
   │
   └──── daemon IPC (named pipe, Windows service mode) ──▶  deskflow-daemon ──▶ deskflow-core
```

- **Transport.** All IPC uses `QLocalServer`/`QLocalSocket` with newline-terminated UTF-8 text
  messages of the form `command` or `command=args`. `deskflow::ipc::splitMessage` splits on the
  first `=` only. Servers derive from `deskflow::core::ipc::IpcServer` (`src/lib/deskflow/ipc`),
  clients from `deskflow::gui::ipc::IpcClient` (`src/lib/gui/ipc`).
- **Handshake.** On connect a client sends `hello=<version>+<git sha>`; the server answers
  `hello=<same id>` (then replays state messages queued while no client was connected) or
  `versionMismatch=<its id>`, which the client treats as fatal. The server enforces it: until a
  matching hello it answers every command but `noop` with `error=hello required`, it broadcasts
  only to clients that completed the handshake (`bye` goes to all), and after a mismatch it
  disconnects the client (the core still accepts `stop`, so a GUI of another version can replace it). `noop` answers
  `ok`; `bye` is broadcast when a server stops. Messages containing a line break are never sent.
- **Core IPC** (`CoreIpcServer`, name from `deskflow::ipc::coreServerName()`). The GUI launches
  the core with `QProcess` in desktop mode, then connects to learn its state. The core pushes
  `connectionState`, `connectedClients`, `connectionRefused`, `peerFingerprint`,
  `unrecognisedClient`, `secureSocket`, `retryIn` and `missingKeyboardLayouts` (reported through
  `deskflow::reportStatus`, see the layering rules); the GUI may send `stop`. On Unix the socket lives in a
  directory only the current user can access. On Windows the pipe is open to all users only when
  the core runs as SYSTEM, a client must be an elevated administrator or in the core's session, and
  the GUI refuses a pipe server in another session or owned by anyone but its own user or SYSTEM.
- **Daemon IPC** (`DaemonIpcServer`, `kDaemonIpcName`, Windows service mode only). The GUI sends
  `logLevel`, `configFile`, `start`, `stop`, `logPath` and `clearSettings`. The daemon starts the
  core in the active user session; `logPath` returns the daemon's log file, which the GUI tails. Its
  security decisions (who may connect or send commands, which config paths are accepted, owner
  binding, boot re-apply, elevation) are in `deskflow::core::ipc::policy` (`DaemonPolicy.h`) and
  unit tested; the Windows code only gathers the caller's facts. A non-administrator client must
  have a known user SID, and its config file is tied to that user. Only an elevated administrator
  (Administrators enabled in its own token, so not a UAC-filtered admin) can have the core elevated;
  otherwise the core starts unelevated and the GUI is told why (`elevationRefused=<reason>`).
- **Configuration** is not sent over IPC. The GUI writes the settings file and the core reads it:
  in desktop mode the core finds the same default file, in service mode the GUI sends its path
  with `configFile` and the daemon passes it to `deskflow-core <server|client> --settings <file>`.

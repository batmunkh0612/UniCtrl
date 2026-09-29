/*
 * Deskflow -- mouse and keyboard sharing utility
 * SPDX-FileCopyrightText: (C) 2026 Deskflow Developers
 * SPDX-License-Identifier: GPL-2.0-only WITH LicenseRef-OpenSSL-Exception
 */

// Parses the input as a server config. A config that parses must write out as text that reads back
// to the same config and text.

#include "FuzzSupport.h"

#include "common/Settings.h"
#include "server/Config.h"

#include <QCoreApplication>
#include <QTemporaryDir>

#include <sstream>

using deskflow::server::Config;
using deskflow::server::ServerConfigReadException;

namespace {

void initSettings()
{
  static int argc = 1;
  static char name[] = "ServerConfigFuzzer";
  static char *argv[] = {name, nullptr};
  static QCoreApplication app(argc, argv);
  // private settings, so the fuzzer never reads or writes the user's
  static QTemporaryDir dir;
  qputenv("XDG_CONFIG_HOME", dir.path().toLocal8Bit());
  qputenv("XDG_STATE_HOME", dir.path().toLocal8Bit());
  Settings::setSettingsFile(dir.filePath(QStringLiteral("Deskflow.conf")));
  Settings::setStateFile(dir.filePath(QStringLiteral("Deskflow.state")));
  // screens the config can refer to, as the GUI would have saved them
  for (const auto *screen : {"alpha", "beta", "gamma"}) {
    Settings::setValue(Settings::Screen::Name.arg(screen), screen);
  }
  Settings::setValue(Settings::Screen::Aliases.arg("beta"), QStringList{"b1"});
}

bool parse(Config &config, const std::string &text)
{
  std::istringstream in(text);
  try {
    in >> config;
    return true;
  } catch (const ServerConfigReadException &) {
    return false;
  }
}

std::string write(const Config &config)
{
  std::ostringstream out;
  out << config;
  return out.str();
}

} // namespace

extern "C" int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size)
{
  static const bool init = [] {
    deskflow::fuzz::initArchAndLog();
    initSettings();
    return true;
  }();
  (void)init;

  Config config(nullptr);
  if (!parse(config, std::string(reinterpret_cast<const char *>(data), size))) {
    return 0;
  }

  // The listen address comes from the settings, and only with an options section, which writing
  // always adds; so the round trip must hold from the first written text on.
  const auto written = write(config);
  Config reread(nullptr);
  deskflow::fuzz::check(parse(reread, written), "a written config does not parse");
  const auto rewritten = write(reread);
  Config again(nullptr);
  deskflow::fuzz::check(parse(again, rewritten), "a rewritten config does not parse");
  deskflow::fuzz::check(again == reread && write(again) == rewritten, "a written config parses differently");
  return 0;
}

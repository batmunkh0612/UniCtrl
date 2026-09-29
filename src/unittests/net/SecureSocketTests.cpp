/*
 * Deskflow -- mouse and keyboard sharing utility
 * SPDX-FileCopyrightText: (C) 2026 Deskflow Developers
 * SPDX-License-Identifier: GPL-2.0-only WITH LicenseRef-OpenSSL-Exception
 */

#include "SecureSocketTests.h"

#include "../TestSettings.h"

#include "base/EventQueue.h"
#include "base/FunctionJob.h"
#include "common/Settings.h"
#include "mt/Thread.h"
#include "net/FingerprintDatabase.h"
#include "net/NetworkAddress.h"
#include "net/SecureListenSocket.h"
#include "net/SecureSocket.h"
#include "net/SecureUtils.h"
#include "net/SocketException.h"
#include "net/SocketMultiplexer.h"

#include <QDir>
#include <QFile>
#include <QRandomGenerator>
#include <QTest>
#include <QThread>

#include <openssl/pem.h>

#include <atomic>
#include <chrono>
#include <functional>
#include <memory>

namespace {

Fingerprint certFingerprint(const QString &path)
{
  BIO *bio = BIO_new_file(qPrintable(path), "r");
  X509 *cert = PEM_read_bio_X509(bio, nullptr, nullptr, nullptr);
  BIO_free(bio);
  auto fingerprint = deskflow::sslCertFingerprint(cert, QCryptographicHash::Sha256);
  X509_free(cert);
  return fingerprint;
}

bool trust(const QString &dbPath, const Fingerprint &fingerprint)
{
  FingerprintDatabase db;
  db.addTrusted(fingerprint);
  return db.write(dbPath);
}

bool runUntil(EventQueue &events, const std::function<bool()> &done, double seconds = 10.0)
{
  const auto deadline = std::chrono::steady_clock::now() + std::chrono::duration<double>(seconds);
  auto *timer = events.newTimer(0.01, nullptr);
  events.addHandler(EventTypes::Timer, timer, [&](const Event &) {
    if (done() || std::chrono::steady_clock::now() > deadline) {
      events.addEvent(Event(EventTypes::Quit));
    }
  });
  events.loop();
  events.removeHandler(EventTypes::Timer, timer);
  events.deleteTimer(timer);
  return done();
}

QByteArray readAll(IDataSocket &socket)
{
  QByteArray data(static_cast<qsizetype>(socket.getSize()), '\0');
  socket.read(data.data(), static_cast<uint32_t>(data.size()));
  return data;
}

// a server and a client secure socket connected over loopback through one multiplexer
struct TlsPair
{
  EventQueue events;
  SocketMultiplexer multiplexer;
  SecureListenSocket listen;
  std::unique_ptr<IDataSocket> server;
  SecureSocket client;

  bool serverAccepted = false;
  bool serverRejected = false;
  bool clientConnected = false;
  bool clientFailed = false;
  QByteArray serverReceived;
  QByteArray clientReceived;

  explicit TlsPair(SecurityLevel level)
      : listen(&events, &multiplexer, IArchNetwork::AddressFamily::INet, level),
        client(&events, &multiplexer, IArchNetwork::AddressFamily::INet, level)
  {
    using enum EventTypes;
    events.addHandler(ListenSocketConnecting, listen.getEventTarget(), [this](const Event &) {
      server = listen.accept();
      if (!server) {
        return;
      }
      auto *target = server->getEventTarget();
      events.addHandler(ClientListenerAccepted, target, [this](const Event &) { serverAccepted = true; });
      events.addHandler(ClientListenerDisconnectedOnAccept, target, [this](const Event &) { serverRejected = true; });
      events.addHandler(StreamInputReady, target, [this](const Event &) { serverReceived += readAll(*server); });
    });

    auto *target = client.getEventTarget();
    events.addHandler(DataSocketSecureConnected, target, [this](const Event &) { clientConnected = true; });
    events.addHandler(DataSocketConnectionFailed, target, [this](const Event &) { clientFailed = true; });
    events.addHandler(StreamInputReady, target, [this](const Event &) { clientReceived += readAll(client); });

    client.initSsl(false);
    client.connect(bindToFreePort());
  }

  ~TlsPair()
  {
    events.removeHandlers(listen.getEventTarget());
    events.removeHandlers(client.getEventTarget());
    if (server) {
      events.removeHandlers(server->getEventTarget());
    }
  }

  TlsPair(const TlsPair &) = delete;
  TlsPair &operator=(const TlsPair &) = delete;

  NetworkAddress bindToFreePort()
  {
    for (int attempt = 0; attempt < 50; ++attempt) {
      NetworkAddress address("127.0.0.1", QRandomGenerator::global()->bounded(20000, 60000));
      address.resolve();
      try {
        listen.bind(address);
        return address;
      } catch (const SocketAddressInUseException &) {
        continue;
      }
    }
    qFatal("no free port to listen on");
  }

  bool waitForHandshake()
  {
    return runUntil(events, [this] { return serverAccepted && clientConnected; });
  }
};

} // namespace

void SecureSocketTests::initTestCase()
{
  m_arch.init();
  QVERIFY(m_dir.isValid());

  // the certificate path and trusted fingerprint databases all come from settings
  useTestSettings(m_dir);
  QVERIFY(QDir().mkpath(Settings::tlsDir()));

  const auto certPath = QStringLiteral("%1/deskflow.pem").arg(Settings::tlsDir());
  deskflow::generatePemSelfSignedCert(certPath);
  Settings::setValue(Settings::Security::Certificate, certPath);
  m_fingerprint = certFingerprint(certPath);
  QVERIFY(m_fingerprint.isValid());

  const auto otherPath = m_dir.filePath(QStringLiteral("other.pem"));
  deskflow::generatePemSelfSignedCert(otherPath);
  m_otherFingerprint = certFingerprint(otherPath);
  QVERIFY(m_otherFingerprint.isValid());
  QVERIFY(m_otherFingerprint != m_fingerprint);
}

void SecureSocketTests::init()
{
  QFile::remove(Settings::tlsTrustedServersDb());
  QFile::remove(Settings::tlsTrustedClientsDb());
}

void SecureSocketTests::trustedPeers_exchangeDataBothWays()
{
  QVERIFY(trust(Settings::tlsTrustedServersDb(), m_fingerprint));
  QVERIFY(trust(Settings::tlsTrustedClientsDb(), m_fingerprint));

  TlsPair pair(SecurityLevel::PeerAuth);
  QVERIFY(pair.waitForHandshake());

  pair.client.write("ping", 4);
  QVERIFY(runUntil(pair.events, [&pair] { return pair.serverReceived == "ping"; }));

  pair.server->write("pong", 4);
  QVERIFY(runUntil(pair.events, [&pair] { return pair.clientReceived == "pong"; }));
}

void SecureSocketTests::untrustedServer_clientFailsClosed()
{
  QVERIFY(trust(Settings::tlsTrustedServersDb(), m_otherFingerprint));

  TlsPair pair(SecurityLevel::Encrypted);
  QVERIFY(runUntil(pair.events, [&pair] { return pair.clientFailed; }));
  QVERIFY(!pair.clientConnected);
}

void SecureSocketTests::unknownClient_serverRejects()
{
  QVERIFY(trust(Settings::tlsTrustedServersDb(), m_fingerprint));

  TlsPair pair(SecurityLevel::PeerAuth);
  QVERIFY(runUntil(pair.events, [&pair] { return pair.serverRejected; }));
  QVERIFY(!pair.serverAccepted);
}

void SecureSocketTests::close_whilePeerSends_doesNotDeadlock()
{
  QVERIFY(trust(Settings::tlsTrustedServersDb(), m_fingerprint));

  struct Sender
  {
    IDataSocket *socket;
    std::atomic_bool sending = true;
  };

  for (int round = 0; round < 50; ++round) {
    TlsPair pair(SecurityLevel::Encrypted);
    QVERIFY(pair.waitForHandshake());

    // a deskflow Thread rather than std::thread, since the multiplexer tracks its callers' threads
    Sender state{&pair.client};
    Thread sender(new FunctionJob(
        [](void *arg) {
          auto *s = static_cast<Sender *>(arg);
          const QByteArray chunk(64 * 1024, 'x');
          while (s->sending) {
            s->socket->write(chunk.constData(), static_cast<uint32_t>(chunk.size()));
            QThread::usleep(100);
          }
        },
        &state
    ));
    for (int i = 0; pair.server->getSize() == 0 && i < 5000; ++i) {
      QTest::qSleep(1);
    }
    QVERIFY(pair.server->getSize() > 0);

    // close() used to take the socket lock before the multiplexer's job list lock, the reverse
    // of the multiplexer thread servicing the incoming data
    Thread closer(new FunctionJob([](void *s) { static_cast<IDataSocket *>(s)->close(); }, pair.server.get()));
    const bool closed = closer.wait(5.0);
    state.sending = false;
    // a deadlocked multiplexer also blocks the sender's write
    const bool stopped = sender.wait(5.0);
    if (!closed || !stopped) {
      // the threads can't be unwound, so abort rather than hang the suite
      qFatal("SecureSocket::close deadlocked with the socket multiplexer on round %d", round);
    }
  }
}

QTEST_MAIN(SecureSocketTests)

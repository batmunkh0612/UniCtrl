/*
 * Deskflow -- mouse and keyboard sharing utility
 * SPDX-FileCopyrightText: (C) 2026 Deskflow Developers
 * SPDX-License-Identifier: GPL-2.0-only WITH LicenseRef-OpenSSL-Exception
 */

#include "IpcClientTests.h"

#include "gui/ipc/IpcClient.h"

#include <QLocalServer>
#include <QLocalSocket>
#include <QSignalSpy>

using deskflow::gui::ipc::IpcClient;

namespace {

class TestIpcClient : public IpcClient
{
public:
  TestIpcClient(const QString &name, bool trusted)
      : IpcClient(nullptr, name, QStringLiteral("test")),
        m_trusted(trusted)
  {
  }

private:
  bool isServerTrusted(const QLocalSocket &) const override
  {
    return m_trusted;
  }

  bool m_trusted;
};

// Returns what the client sent before the server gave up waiting.
QByteArray receivedFrom(bool trusted, int &failures)
{
  QLocalServer server;
  const auto name = QStringLiteral("deskflow-ipc-client-test-%1").arg(QCoreApplication::applicationPid());
  QLocalServer::removeServer(name);
  if (!server.listen(name)) {
    return "listen failed";
  }

  TestIpcClient client(name, trusted);
  QSignalSpy failed(&client, &IpcClient::connectionFailed);
  client.connectToServer();

  QByteArray data;
  if (server.waitForNewConnection(1000)) {
    auto *socket = server.nextPendingConnection();
    (void)QTest::qWaitFor([&] {
      data += socket->readAll();
      return data.contains('\n') || failed.count() > 0;
    });
  }
  failures = static_cast<int>(failed.count());
  return data;
}

} // namespace

void IpcClientTests::trustedServer_getsHello()
{
  int failures = 0;
  QVERIFY(receivedFrom(true, failures).startsWith("hello="));
  QCOMPARE(failures, 0);
}

void IpcClientTests::untrustedServer_refusedBeforeHello()
{
  int failures = 0;
  QCOMPARE(receivedFrom(false, failures), QByteArray());
  QCOMPARE(failures, 1);
}

QTEST_MAIN(IpcClientTests)

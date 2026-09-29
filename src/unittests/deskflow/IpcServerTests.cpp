/*
 * Deskflow -- mouse and keyboard sharing utility
 * SPDX-FileCopyrightText: (C) 2026 Deskflow Developers
 * SPDX-License-Identifier: GPL-2.0-only WITH LicenseRef-OpenSSL-Exception
 */

#include "IpcServerTests.h"

#include "common/VersionInfo.h"
#include "deskflow/ipc/IpcServer.h"

#include <QCoreApplication>
#include <QLocalSocket>

#include <memory>

using deskflow::core::ipc::IpcServer;

namespace {

class TestIpcServer : public IpcServer
{
public:
  explicit TestIpcServer(const QString &name)
      : IpcServer(nullptr, name, QStringLiteral("test"), QLocalServer::UserAccessOption)
  {
  }

  QList<QStringList> m_commands;

private:
  void processCommand(QLocalSocket *, const QString &, const QStringList &parts) override
  {
    m_commands.append(parts);
  }
};

QString uniqueServerName()
{
  static int counter = 0;
  return QStringLiteral("deskflow-ipc-test-%1-%2").arg(QCoreApplication::applicationPid()).arg(++counter);
}

std::unique_ptr<TestIpcServer> startServer(const QString &name)
{
  auto server = std::make_unique<TestIpcServer>(name);
  server->listen();
  return server;
}

QStringList readLines(QLocalSocket &socket, qsizetype count)
{
  QStringList lines;
  (void)QTest::qWaitFor([&] {
    while (socket.canReadLine()) {
      lines.append(QString::fromUtf8(socket.readLine()).chopped(1));
    }
    return lines.size() >= count;
  });
  return lines;
}

bool connectClient(QLocalSocket &client, const QString &name)
{
  client.connectToServer(name);
  if (!client.waitForConnected(1000)) {
    return false;
  }
  // A round trip guarantees the server has registered the client.
  client.write("noop\n");
  return readLines(client, 1) == QStringList{QStringLiteral("ok")};
}

QString helloMessage()
{
  return QStringLiteral("hello=%1+%2").arg(kVersion, kVersionGitSha);
}

} // namespace

void IpcServerTests::argsKeepEquals()
{
  const auto name = uniqueServerName();
  const auto server = startServer(name);
  QLocalSocket client;
  QVERIFY(connectClient(client, name));

  client.write("custom=a=b\n");
  QTRY_COMPARE(server->m_commands.size(), 1);
  QCOMPARE(server->m_commands.at(0), (QStringList{"custom", "a=b"}));
}

void IpcServerTests::partialLineIsBuffered()
{
  const auto name = uniqueServerName();
  const auto server = startServer(name);
  QLocalSocket client;
  QVERIFY(connectClient(client, name));

  client.write("cus");
  client.flush();
  QTest::qWait(100);
  QVERIFY(server->m_commands.isEmpty());

  client.write("tom=x\n");
  QTRY_COMPARE(server->m_commands.size(), 1);
  QCOMPARE(server->m_commands.at(0), (QStringList{"custom", "x"}));
}

void IpcServerTests::oversizedLineDisconnects()
{
  const auto name = uniqueServerName();
  const auto server = startServer(name);
  QLocalSocket client;
  QVERIFY(connectClient(client, name));

  client.write(QByteArray(128 * 1024, 'x'));
  QTRY_COMPARE(client.state(), QLocalSocket::UnconnectedState);
  QVERIFY(server->m_commands.isEmpty());
}

void IpcServerTests::lineBreakInArgsIsNotSent()
{
  const auto name = uniqueServerName();
  const auto server = startServer(name);
  QLocalSocket client;
  QVERIFY(connectClient(client, name));

  server->broadcastCommand(QStringLiteral("unrecognisedClient"), QStringLiteral("evil\nconnectionState=Connected"));
  server->broadcastCommand(QStringLiteral("unrecognisedClient"), QStringLiteral("evil\rconnectionState=Connected"));
  server->broadcastCommand(QStringLiteral("connectionState"), QStringLiteral("Listening"));

  QCOMPARE(readLines(client, 1), QStringList{QStringLiteral("connectionState=Listening")});
}

void IpcServerTests::trailingLineBreakIsTrimmed()
{
  const auto name = uniqueServerName();
  const auto server = startServer(name);
  QLocalSocket client;
  QVERIFY(connectClient(client, name));

  server->broadcastCommand(QStringLiteral("secureSocket"), QStringLiteral("TLSv1.3\r\n"));

  QCOMPARE(readLines(client, 1), QStringList{QStringLiteral("secureSocket=TLSv1.3")});
}

void IpcServerTests::lineBreakDoesNotEvictPendingState()
{
  const auto name = uniqueServerName();
  const auto server = startServer(name);

  server->broadcastCommand(QStringLiteral("connectedClients"), QStringLiteral("laptop"));
  server->broadcastCommand(QStringLiteral("connectedClients"), QStringLiteral("evil\nconnectionState=Connected"));

  QLocalSocket client;
  client.connectToServer(name);
  QVERIFY(client.waitForConnected(1000));
  client.write(helloMessage().toUtf8() + '\n');

  const QStringList expected = {helloMessage(), QStringLiteral("connectedClients=laptop")};
  auto lines = readLines(client, expected.size());
  QTest::qWait(100);
  lines += readLines(client, 0);
  QCOMPARE(lines, expected);
}

void IpcServerTests::pendingStateKeepsLatest()
{
  const auto name = uniqueServerName();
  const auto server = startServer(name);

  server->broadcastCommand(QStringLiteral("connectionState"), QStringLiteral("Connecting"));
  server->broadcastCommand(QStringLiteral("unrecognisedClient"), QStringLiteral("laptop"));
  server->broadcastCommand(QStringLiteral("connectionState"), QStringLiteral("Connected"));
  server->broadcastCommand(QStringLiteral("unrecognisedClient"), QStringLiteral("laptop"));
  server->broadcastCommand(QStringLiteral("unrecognisedClient"), QStringLiteral("desktop"));

  QLocalSocket client;
  client.connectToServer(name);
  QVERIFY(client.waitForConnected(1000));
  client.write(helloMessage().toUtf8() + '\n');

  const QStringList expected = {
      helloMessage(), QStringLiteral("connectionState=Connected"), QStringLiteral("unrecognisedClient=laptop"),
      QStringLiteral("unrecognisedClient=desktop")
  };
  auto lines = readLines(client, expected.size());
  QTest::qWait(100);
  lines += readLines(client, 0);
  QCOMPARE(lines, expected);
}

void IpcServerTests::pendingMessagesAreCapped()
{
  const auto name = uniqueServerName();
  const auto server = startServer(name);

  for (int i = 0; i < 150; ++i) {
    server->broadcastCommand(QStringLiteral("event"), QString::number(i));
  }

  QLocalSocket client;
  client.connectToServer(name);
  QVERIFY(client.waitForConnected(1000));
  client.write(helloMessage().toUtf8() + '\n');

  auto lines = readLines(client, 101);
  QTest::qWait(100);
  lines += readLines(client, 0);
  QCOMPARE(lines.size(), 101);
  QCOMPARE(lines.at(1), QStringLiteral("event=50"));
  QCOMPARE(lines.last(), QStringLiteral("event=149"));
}

QTEST_MAIN(IpcServerTests)

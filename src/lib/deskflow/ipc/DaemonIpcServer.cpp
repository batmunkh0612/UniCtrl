/*
 * Deskflow -- mouse and keyboard sharing utility
 * SPDX-FileCopyrightText: (C) 2025-2026 Synergy App Ltd
 * SPDX-License-Identifier: GPL-2.0-only WITH LicenseRef-OpenSSL-Exception
 */

#include "DaemonIpcServer.h"

#include "base/Log.h"
#include "common/Constants.h"

#include <QLocalSocket>
#include <QVariant>

#if defined(Q_OS_WIN)
#define WIN32_LEAN_AND_MEAN
#include <Windows.h>
#endif

namespace deskflow::core::ipc {

const auto kAckMessage = "ok";
const auto kErrorMessage = "error";
const auto kAdminProperty = "deskflowIpcAdmin";
#if defined(Q_OS_WIN)
const auto kSessionProperty = "deskflowIpcSession";
#endif
const auto kUserSidProperty = "deskflowIpcUserSid";

// The daemon runs as SYSTEM but the GUI runs as a regular user, so the pipe is open to all and callers are checked.
DaemonIpcServer::DaemonIpcServer(QObject *parent, const QString &logFilename)
    : IpcServer(parent, kDaemonIpcName, QStringLiteral("daemon"), QLocalServer::WorldAccessOption),
      m_logFilename(logFilename)
{
  // do nothing
}

void DaemonIpcServer::processCommand(QLocalSocket *clientSocket, const QString &command, const QStringList &parts)
{
  if (!isStillInConsoleSession(clientSocket)) {
    writeToClientSocket(clientSocket, kErrorMessage);
    return;
  }

  if (command == QStringLiteral("logLevel")) {
    processLogLevel(clientSocket, parts);
  } else if (command == QStringLiteral("configFile")) {
    processConfigFile(clientSocket, parts);
  } else if (command == QStringLiteral("start")) {
    LOG_DEBUG("daemon ipc server got start message");
    Q_EMIT startProcessRequested(clientSocket->property(kAdminProperty).toBool());
    writeToClientSocket(clientSocket, kAckMessage);
  } else if (command == QStringLiteral("stop")) {
    LOG_DEBUG("daemon ipc server got stop message");
    Q_EMIT stopProcessRequested();
    writeToClientSocket(clientSocket, kAckMessage);
  } else if (command == QStringLiteral("logPath")) {
    LOG_DEBUG("daemon ipc server got log path request");
    writeToClientSocket(clientSocket, QStringLiteral("logPath=%1").arg(m_logFilename.toUtf8()));
  } else if (command == QStringLiteral("clearSettings")) {
    LOG_DEBUG("daemon ipc server got clear settings message");
    Q_EMIT clearSettingsRequested();
    writeToClientSocket(clientSocket, kAckMessage);
  } else {
    LOG_WARN("daemon ipc server got unknown command: %s", command.toUtf8().constData());
  }
}

void DaemonIpcServer::processLogLevel(QLocalSocket *&clientSocket, const QStringList &messageParts)
{
  if (messageParts.size() < 2) {
    LOG_ERR("daemon ipc server got invalid log level message");
    writeToClientSocket(clientSocket, kErrorMessage);
    return;
  }

  const auto &logLevel = messageParts.at(1);
  if (logLevel.isEmpty()) {
    LOG_ERR("daemon ipc server got empty log level");
    writeToClientSocket(clientSocket, kErrorMessage);
    return;
  }

  LOG_DEBUG("daemon ipc server got new log level: %s", logLevel.toUtf8().constData());
  Q_EMIT logLevelChanged(logLevel);
  writeToClientSocket(clientSocket, kAckMessage);
}

void DaemonIpcServer::processConfigFile(QLocalSocket *&clientSocket, const QStringList &messageParts)
{
  if (messageParts.size() < 2) {
    LOG_ERR("daemon ipc server got invalid config file message");
    writeToClientSocket(clientSocket, kErrorMessage);
    return;
  }

  const auto &configFile = messageParts.at(1);
  if (configFile.isEmpty()) {
    LOG_ERR("daemon ipc server got empty config file path");
    writeToClientSocket(clientSocket, kErrorMessage);
    return;
  }

  LOG_DEBUG("daemon ipc server got config file: %s", configFile.toUtf8().constData());
  Q_EMIT configFileChanged(
      configFile, clientSocket->property(kAdminProperty).toBool(), clientSocket->property(kUserSidProperty).toString()
  );
  writeToClientSocket(clientSocket, kAckMessage);
}

bool DaemonIpcServer::isStillInConsoleSession(const QLocalSocket *clientSocket) const
{
#if defined(Q_OS_WIN)
  // The console user may have changed since this client connected.
  if (!clientSocket->property(kAdminProperty).toBool() &&
      clientSocket->property(kSessionProperty).toUInt() != WTSGetActiveConsoleSessionId()) {
    LOG_WARN("daemon ipc server refused command from non-admin client no longer on the console session");
    return false;
  }
#else
  Q_UNUSED(clientSocket)
#endif
  return true;
}

#if defined(Q_OS_WIN)
bool DaemonIpcServer::isClientAllowed(QLocalSocket *clientSocket)
{
  const auto client = pipeClient(clientSocket);
  if (!client) {
    return false;
  }

  // A non-admin config is tied to its owner, so the owner must be known.
  if (!client->isAdmin && client->userSid.isEmpty()) {
    LOG_WARN("daemon ipc server refused non-admin client with unknown user");
    return false;
  }

  // The core runs on the console session, so only that session's user or an admin may control it.
  if (!client->isAdmin && client->sessionId != WTSGetActiveConsoleSessionId()) {
    LOG_WARN("daemon ipc server refused non-admin client from session %u", client->sessionId);
    return false;
  }

  clientSocket->setProperty(kAdminProperty, client->isAdmin);
  clientSocket->setProperty(kSessionProperty, client->sessionId);
  clientSocket->setProperty(kUserSidProperty, client->userSid);
  return true;
}
#endif

} // namespace deskflow::core::ipc

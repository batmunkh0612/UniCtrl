/*
 * Deskflow -- mouse and keyboard sharing utility
 * SPDX-FileCopyrightText: (C) 2025-2026 Synergy App Ltd
 * SPDX-License-Identifier: GPL-2.0-only WITH LicenseRef-OpenSSL-Exception
 */

#include "CoreIpcServer.h"

#include "base/Log.h"
#include "common/IpcUtils.h"

#include <QLocalSocket>

#if defined(Q_OS_WIN)
#define WIN32_LEAN_AND_MEAN
#include <Windows.h>
#endif

namespace deskflow::core::ipc {

#if defined(Q_OS_WIN)
// An elevated core runs as SYSTEM while the GUI does not, so the pipe stays open and callers are checked instead.
const auto kSocketOptions = QLocalServer::WorldAccessOption;
#else
const auto kSocketOptions = QLocalServer::UserAccessOption;
#endif

CoreIpcServer::CoreIpcServer(QObject *parent)
    : IpcServer(parent, deskflow::ipc::coreServerName(), QStringLiteral("core"), kSocketOptions)
{
  setStatusSink(this);
}

CoreIpcServer::~CoreIpcServer()
{
  if (statusSink() == this) {
    setStatusSink(nullptr);
  }
}

void CoreIpcServer::sendStatus(const QString &command, const QString &args)
{
  // Queued because callers may not be on the main thread,
  // and QLocalSocket can only be written to from its owning thread.
  QMetaObject::invokeMethod(this, [this, command, args] { broadcastCommand(command, args); }, Qt::QueuedConnection);
}

void CoreIpcServer::processCommand(QLocalSocket *clientSocket, const QString &command, const QStringList &parts)
{
  Q_UNUSED(parts)
  if (command == QStringLiteral("stop")) {
    LOG_DEBUG("core ipc server got stop message");
    writeToClientSocket(clientSocket, QStringLiteral("ok"));
    broadcastCommand(QStringLiteral("bye"));
    Q_EMIT stopProcessRequested();
    return;
  }
  LOG_WARN("core ipc server got unknown command: %s", command.toUtf8().constData());
}

#if defined(Q_OS_WIN)
bool CoreIpcServer::isClientAllowed(QLocalSocket *clientSocket)
{
  const auto client = pipeClient(clientSocket);
  DWORD sessionId = 0;
  if (!client || !ProcessIdToSessionId(GetCurrentProcessId(), &sessionId)) {
    return false;
  }

  if (!client->isAdmin && client->sessionId != sessionId) {
    LOG_WARN("core ipc server refused non-admin client from session %u", client->sessionId);
    return false;
  }
  return true;
}
#endif

} // namespace deskflow::core::ipc

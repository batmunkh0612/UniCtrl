/*
 * Deskflow -- mouse and keyboard sharing utility
 * SPDX-FileCopyrightText: (C) 2026 Deskflow Developers
 * SPDX-License-Identifier: GPL-2.0-only WITH LicenseRef-OpenSSL-Exception
 */

#pragma once

#include <QTemporaryDir>
#include <QTest>

class PlatformScreenTests : public QObject
{
  Q_OBJECT

private Q_SLOTS:
  void initTestCase();
  void needsInputFilterBeforeEnable_default_false();

private:
  QTemporaryDir m_dir;
};

/*
 * Deskflow -- mouse and keyboard sharing utility
 * SPDX-FileCopyrightText: (C) 2025 Chris Rizzitello <sithlord48@gmail.com>
 * SPDX-License-Identifier: GPL-2.0-only WITH LicenseRef-OpenSSL-Exception
 */

#include "SettingsTests.h"

#include <QCoreApplication>
#include <QSignalSpy>
#include <QThread>

#include <atomic>

void SettingsTests::initTestCase()
{
  QVERIFY(m_dir.isValid());
  // Settings reads these when first constructed; keep it off the user's real files
  qputenv("XDG_CONFIG_HOME", m_dir.path().toLocal8Bit());
  qputenv("XDG_STATE_HOME", m_dir.path().toLocal8Bit());
}

void SettingsTests::setSettingsFile()
{
  Settings::setSettingsFile(m_settingsFile);
}

void SettingsTests::setStateFile()
{
  Settings::setStateFile(m_stateFile);
}

void SettingsTests::settingsFile()
{
  QVERIFY(Settings::settingsFile().endsWith(m_settingsFile));
}

void SettingsTests::settingsPath()
{
  QVERIFY(Settings::settingsPath().endsWith(m_settingsPath));
}

void SettingsTests::tlsDir()
{
  QVERIFY(Settings::tlsDir().endsWith(m_expectedTlsDir));
}

void SettingsTests::tlsTrustedServersDb()
{
  QVERIFY(Settings::tlsTrustedServersDb().endsWith(m_expectedTlsServerDB));
}

void SettingsTests::tlsTrustedClientsDb()
{
  QVERIFY(Settings::tlsTrustedClientsDb().endsWith(m_expectedTlsClientDB));
}

void SettingsTests::checkValidSettings()
{
  QSignalSpy spy(Settings::instance(), &Settings::settingsChanged);
  QVERIFY(spy.isValid());

  const auto keysToCheck = QRegularExpression(QLatin1String("[^%1]").arg(Settings::Core::ComputerName));
  const auto validKeys = Settings::validKeys().filter(keysToCheck);
  for (const auto &setting : validKeys) {
    const auto value = Settings::value(setting).toString();
    QCOMPARE(Settings::defaultValue(setting).toString(), value);

    Settings::setValue(setting, "NEW_VALUE");
    QCOMPARE(spy.count(), 1);
    QCOMPARE(qvariant_cast<QString>(spy.first().at(0)), setting);
    QCOMPARE(Settings::value(setting).toString(), "NEW_VALUE");

    Settings::setValue(setting);
    QCOMPARE(spy.count(), 2);
    QCOMPARE(Settings::value(setting).toString(), value);

    // Reset the spy for the next loop
    spy.clear();
    QCOMPARE(spy.count(), 0);
  }
}

void SettingsTests::checkCleanScreenName()
{
  const auto input = QStringLiteral("--!_ _-S@c#r$e%e^&*(n)= +Name\n[1]2|3?4--5>6<,7`~/8*90\\.lan--..    ..");
  const auto expected = QStringLiteral("Screen_Name_1234--567890.lan");

  Settings::setValue(Settings::Core::ComputerName, input);

  QCOMPARE(Settings::value(Settings::Core::ComputerName).toString(), expected);
}

void SettingsTests::checkCleanScreenName_LongName()
{
  QString input;
  input.fill('f', 300);
  input.prepend('.');

  QString expected;
  expected.fill('f', 255);

  Settings::setValue(Settings::Core::ComputerName, input);

  QCOMPARE(Settings::value(Settings::Core::ComputerName).toString(), expected);
}

void SettingsTests::checkClearState()
{
  Settings::setValue(Settings::Gui::WindowGeometry, QRect(1, 2, 3, 4));
  QVERIFY(Settings::value(Settings::Gui::WindowGeometry).toRect().isValid());

  Settings::clearState();

  QVERIFY(!Settings::value(Settings::Gui::WindowGeometry).toRect().isValid());
}

void SettingsTests::concurrentAccess()
{
  const auto otherFile = QStringLiteral("%1/Other.conf").arg(m_settingsPathTemp);
  std::atomic_bool stop = false;

  QList<QThread *> threads;
  for (const auto &key : {Settings::Core::ScreenEnterCommand, Settings::Core::ScreenExitCommand}) {
    threads.append(QThread::create([&stop, key] {
      for (int i = 0; !stop; ++i) {
        Settings::setValue(key, QString::number(i));
        std::ignore = Settings::value(key);
        std::ignore = Settings::tlsDir();
      }
    }));
    threads.last()->start();
  }

  // Swapping the file replaces the QSettings instance the workers are using.
  for (int i = 0; i < 200; ++i) {
    Settings::setSettingsFile(i % 2 ? otherFile : m_settingsFile);
    QCoreApplication::sendPostedEvents(nullptr, QEvent::DeferredDelete);
  }

  stop = true;
  for (auto *thread : std::as_const(threads)) {
    QVERIFY(thread->wait(10000));
    delete thread;
  }

  Settings::setSettingsFile(m_settingsFile);
  QVERIFY(Settings::settingsFile().endsWith(m_settingsFile));
}

QTEST_MAIN(SettingsTests)

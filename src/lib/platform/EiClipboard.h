/*
 * Deskflow -- mouse and keyboard sharing utility
 * SPDX-FileCopyrightText: (C) 2026 Red Hat, Inc.
 * SPDX-License-Identifier: GPL-2.0-only WITH LicenseRef-OpenSSL-Exception
 */

#pragma once

#include "deskflow/Clipboard.h"
#include "deskflow/ClipboardTypes.h"

namespace deskflow {

//! EI/Portal clipboard implementation
/*!
In-memory clipboard cache for EI (libei) and portal-based input capture.
*/
class EiClipboard : public Clipboard
{
public:
  explicit EiClipboard(ClipboardID id) : m_id(id)
  {
  }
  ~EiClipboard() override = default;

  //! Get clipboard ID
  ClipboardID getID() const
  {
    return m_id;
  }

private:
  ClipboardID m_id;
};

} // namespace deskflow

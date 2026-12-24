// SPDX-License-Identifier: GPL-3.0-or-later

/** Export PDF / impression A4 via la boîte de dialogue d'impression du navigateur. */
export function exportPdf(): void {
  window.print();
}

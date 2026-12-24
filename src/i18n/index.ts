// SPDX-License-Identifier: GPL-3.0-or-later

import type { LocaleCode } from '../regions/types';
import { MESSAGES_FR, type UiMessages } from './fr';

export type { UiMessages };

const DICTIONARIES: Record<LocaleCode, UiMessages> = {
  fr: MESSAGES_FR,
};

export function getMessages(locale: LocaleCode = 'fr'): UiMessages {
  return DICTIONARIES[locale] ?? MESSAGES_FR;
}

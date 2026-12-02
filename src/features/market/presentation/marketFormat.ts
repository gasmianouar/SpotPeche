import { formatDayMonth, formatFullDate, formatTime } from '@/core/i18n/dates';
import type { Language } from '@/core/i18n/languages';
import { translate } from '@/core/i18n/translations';

const groupThousands = (units: number, separator: string) => String(units).replace(/\B(?=(\d{3})+(?!\d))/g, separator);

/** Centimes → « 65 € », « 1 200,50 € » (français, arabe) ou « €65 », « €1,200.50 » (anglais). */
export function formatPrice(cents: number, language: Language): string {
  const units = Math.floor(cents / 100);
  const rest = cents % 100;
  if (language === 'en') {
    return `€${groupThousands(units, ',')}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`;
  }
  // Espace fine insécable entre les milliers et avant « € » : jamais coupée en fin de ligne.
  return `${groupThousands(units, ' ')}${rest ? `,${String(rest).padStart(2, '0')}` : ''} €`;
}

/** Date d'une annonce : « À l'instant », « Aujourd'hui · 07:40 », « 23 nov. », « 23 nov. 2025 ». */
export function formatListingDate(ms: number, language: Language, now: Date = new Date()): string {
  const d = new Date(ms);
  if (now.getTime() - ms < 60_000) return translate(language, 'common.justNow');
  if (d.toDateString() === now.toDateString()) return `${translate(language, 'common.today')} · ${formatTime(d)}`;
  return d.getFullYear() === now.getFullYear() ? formatDayMonth(language, d) : formatFullDate(language, d);
}

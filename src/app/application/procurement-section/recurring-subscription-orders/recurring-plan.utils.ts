/** Shared display helpers for the Recurring & Subscription order pages. */

/** selectedDays codes in week order: [code, short label, full label]. */
const DAYS: [string, string, string][] = [
  ['Su', 'Sun', 'Sunday'],
  ['Mo', 'Mon', 'Monday'],
  ['Tu', 'Tue', 'Tuesday'],
  ['We', 'Wed', 'Wednesday'],
  ['Th', 'Thu', 'Thursday'],
  ['Fr', 'Fri', 'Friday'],
  ['Sa', 'Sat', 'Saturday'],
];

/** ["Th", "Tu"] -> "Tue & Thu" (or "Tuesday & Thursday" with full = true), in week order. */
export function formatPlanDays(days: string[] | null | undefined, full = false): string {
  if (!days?.length) return '';
  return DAYS.filter(([code]) => days.includes(code))
    .map(([, short, long]) => (full ? long : short))
    .join(' & ');
}

/** marketplaceusers name -> "Mr. John Doe" ('--' when there is no name). */
export function formatCustomerName(
  title: string | null | undefined,
  firstName: string | null | undefined,
  lastName: string | null | undefined,
): string {
  const name = [firstName, lastName].filter(Boolean).join(' ').trim();
  if (!name) return '--';
  return title ? `${title}. ${name}` : name;
}

/** validityPeriod in weeks -> "03 Months" (12 / 26 / 52 weeks = 3 / 6 / 12 months). */
export function formatValidityMonths(weeks: number | null | undefined): string {
  const w = Number(weeks);
  if (!w || w <= 0) return '';
  const months = Math.max(1, Math.round((w * 12) / 52));
  return `${String(months).padStart(2, '0')} ${months === 1 ? 'Month' : 'Months'}`;
}

/** "Once a Week Recurring Order" or "<package names> Subscription Order". */
export function planTitle(
  ordType: string,
  sheduleType: string | null,
  packageNames: string[] | null | undefined,
): string {
  if (ordType === 'Subscription') {
    const packages = packageNames?.length ? packageNames.join(', ') : 'Package';
    return `${packages} Subscription Order`;
  }
  return `${sheduleType ?? ''} Recurring Order`.trim();
}

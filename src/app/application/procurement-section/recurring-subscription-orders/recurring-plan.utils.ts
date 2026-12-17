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

/** "Once a Week Recurring Order" or "<package names> Subscription". */
export function planTitle(
  ordType: string,
  sheduleType: string | null,
  packageNames: string[] | null | undefined,
): string {
  if (ordType === 'Subscription') {
    const packages = packageNames?.length ? packageNames.join(', ') : 'Package';
    return `${packages} Subscription`;
  }
  return `${sheduleType ?? ''} Recurring Order`.trim();
}

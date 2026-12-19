export const HER_NAME = "Karkuzhali";
export const FROM_NAME = "Anangan";

/** Her date of birth: 20 December 2006. */
export const BIRTH = { year: 2006, month: 12, day: 20 } as const;

export type BirthdayStatus = {
  /** True for the whole of 20 December, in the visitor's own time zone. */
  isToday: boolean;
  /** Midnight at the start of the birthday being counted down to (or celebrated today). */
  target: Date;
  /** The age she turns on that birthday. */
  age: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function getBirthdayStatus(now: Date): BirthdayStatus {
  const monthIndex = BIRTH.month - 1;
  const isToday = now.getMonth() === monthIndex && now.getDate() === BIRTH.day;

  let target = new Date(now.getFullYear(), monthIndex, BIRTH.day);
  if (!isToday && now.getTime() > target.getTime()) {
    target = new Date(now.getFullYear() + 1, monthIndex, BIRTH.day);
  }

  const totalSeconds = isToday ? 0 : Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));

  return {
    isToday,
    target,
    age: target.getFullYear() - BIRTH.year,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

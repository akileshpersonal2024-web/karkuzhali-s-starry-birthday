export const HER_NAME = "Karkuzhali";
export const FROM_NAME = "Anangan";

/** Her date of birth: 20 December 2007. */
export const BIRTH = { year: 2007, month: 12, day: 20 } as const;

/** The birthday this site celebrates. Everything stays locked until midnight at the start of this day. */
export const PARTY_YEAR = 2026;

/**
 * The secret preview code. Opening the site with ?preview=<this code> at the end of the address
 * skips the countdown. Change it to anything you like; keep it away from the birthday girl.
 */
export const PREVIEW_CODE = "anangan-sneak-peek-2012";

export type PartyStatus = {
  /** True from midnight on the birthday (in the visitor's own time zone) and for ever after. */
  unlocked: boolean;
  /** The age she turns. */
  age: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function getPartyStatus(now: Date): PartyStatus {
  const opensAt = new Date(PARTY_YEAR, BIRTH.month - 1, BIRTH.day);
  const totalSeconds = Math.max(0, Math.ceil((opensAt.getTime() - now.getTime()) / 1000));

  return {
    unlocked: totalSeconds === 0,
    age: PARTY_YEAR - BIRTH.year,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/** Whether the pages behind the countdown may be shown. */
export function canEnter(now: Date, previewCode?: string): boolean {
  return previewCode === PREVIEW_CODE || getPartyStatus(now).unlocked;
}

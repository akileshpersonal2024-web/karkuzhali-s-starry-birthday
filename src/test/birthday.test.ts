import { describe, expect, it } from "vitest";

import { canEnter, getPartyStatus, PREVIEW_CODE } from "@/lib/birthday";

describe("birthday lock", () => {
  it("stays locked and counts down before 20 December", () => {
    const now = new Date(2026, 11, 19, 5, 14, 0);
    const status = getPartyStatus(now);

    expect(status.unlocked).toBe(false);
    expect([status.days, status.hours, status.minutes, status.seconds]).toEqual([0, 18, 46, 0]);
    expect(canEnter(now)).toBe(false);
    expect(canEnter(new Date(2026, 11, 19, 23, 59, 59))).toBe(false);
  });

  it("opens at midnight on 20 December, when she turns 19", () => {
    const now = new Date(2026, 11, 20, 0, 0, 0);
    const status = getPartyStatus(now);

    expect(status.unlocked).toBe(true);
    expect(status.age).toBe(19);
    expect(canEnter(now)).toBe(true);
  });

  it("stays open after the birthday has passed", () => {
    expect(canEnter(new Date(2026, 11, 25, 12, 0, 0))).toBe(true);
    expect(canEnter(new Date(2027, 5, 1))).toBe(true);
  });

  it("lets only the secret preview code skip the countdown", () => {
    const before = new Date(2026, 11, 19, 5, 14, 0);

    expect(canEnter(before, PREVIEW_CODE)).toBe(true);
    expect(canEnter(before, "wrong-code")).toBe(false);
    expect(canEnter(before, "")).toBe(false);
  });
});

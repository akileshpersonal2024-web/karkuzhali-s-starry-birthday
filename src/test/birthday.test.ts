import { describe, expect, it } from "vitest";

import { getBirthdayStatus } from "@/lib/birthday";

describe("birthday countdown", () => {
  it("counts down to 20 December when the birthday is still ahead this year", () => {
    const status = getBirthdayStatus(new Date(2026, 11, 19, 5, 14, 0));

    expect(status.isToday).toBe(false);
    expect(status.age).toBe(20);
    expect([status.days, status.hours, status.minutes, status.seconds]).toEqual([0, 18, 46, 0]);
  });

  it("celebrates all day on 20 December instead of counting down", () => {
    const status = getBirthdayStatus(new Date(2026, 11, 20, 23, 59, 59));

    expect(status.isToday).toBe(true);
    expect(status.age).toBe(20);
    expect(status.days + status.hours + status.minutes + status.seconds).toBe(0);
  });

  it("moves on to next year's birthday once the day has passed", () => {
    const status = getBirthdayStatus(new Date(2026, 11, 21, 0, 0, 0));

    expect(status.isToday).toBe(false);
    expect(status.target.getFullYear()).toBe(2027);
    expect(status.age).toBe(21);
    expect(status.days).toBe(364);
  });
});

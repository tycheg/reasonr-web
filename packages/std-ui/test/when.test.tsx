// WhenInput: now or a later time on a 15-minute step, the past left out.
import { describe, expect, it } from "vitest";
import { firstSlot, slots } from "../src/when";

describe("WhenInput", () => {
  it("the first time offered is at least 15 minutes ahead, on the step", () => {
    expect(firstSlot(new Date(2026, 11, 5, 14, 7, 30)).toString()).toBe(new Date(2026, 11, 5, 14, 30).toString());
    expect(firstSlot(new Date(2026, 11, 5, 14, 0)).toString()).toBe(new Date(2026, 11, 5, 14, 15).toString());
    expect(firstSlot(new Date(2026, 11, 5, 14, 7), 30).toString()).toBe(new Date(2026, 11, 5, 14, 45).toString());
  });

  it("today offers the times left; another day all of them", () => {
    const now = new Date(2026, 11, 5, 23, 10);
    expect(slots(new Date(2026, 11, 5), now).map((d) => d.getHours() + ":" + d.getMinutes())).toEqual(["23:30", "23:45"]);
    expect(slots(new Date(2026, 11, 6), now)).toHaveLength(96);
  });
});

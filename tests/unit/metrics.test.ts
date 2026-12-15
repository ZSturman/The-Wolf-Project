import { describe, expect, it } from "vitest";
import { buildDemoDataset } from "@/data/demo";
import { isAdminAction } from "@/lib/domain/admin-actions";
import { percent, sortCasesForDisplay, summarize, usd } from "@/lib/domain/metrics";

describe("metrics", () => {
  it("percent is clamped and safe for zero goals", () => {
    expect(percent(50, 100)).toBe(50);
    expect(percent(500, 100)).toBe(100);
    expect(percent(-5, 100)).toBe(0);
    expect(percent(10, 0)).toBe(0);
  });

  it("formats currency", () => {
    expect(usd(1234)).toBe("$1,234");
    expect(usd(1.5, { cents: true })).toBe("$1.50");
  });

  it("summary totals are internally consistent", () => {
    const ds = buildDemoDataset();
    const s = summarize(ds);
    expect(s.generalFund + s.caseDirected).toBe(s.totalRaised);
    expect(s.months.reduce((a, m) => a + m.total, 0)).toBe(s.totalRaised);
    expect(s.months.every((m) => m.monthly + m.oneTime === m.total)).toBe(true);
    expect(Object.values(s.statusCounts).reduce((a, b) => a + b, 0)).toBe(ds.cases.length);
  });

  it("sorts featured open cases first", () => {
    const sorted = sortCasesForDisplay(buildDemoDataset().cases);
    expect(sorted[0].featured).toBe(true);
    expect(sorted.at(-1)?.status).toBe("memorial");
  });

  it("rejects unknown admin actions", () => {
    expect(isAdminAction({ type: "dropDatabase" })).toBe(false);
    expect(isAdminAction(null)).toBe(false);
    expect(isAdminAction({ type: "deleteCase", slug: "x" })).toBe(true);
  });
});

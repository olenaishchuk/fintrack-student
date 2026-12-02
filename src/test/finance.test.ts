import { describe, expect, it } from "vitest";

import { getExpensesByCategory, getTotals, type Transaction } from "@/lib/finance";

const data: Transaction[] = [
  {
    id: "1",
    amount: 2000,
    type: "income",
    category: "Стипендія",
    date: "2026-12-01",
    description: "",
  },
  { id: "2", amount: 300, type: "expense", category: "Їжа", date: "2026-12-02", description: "" },
  { id: "3", amount: 200, type: "expense", category: "Їжа", date: "2026-12-03", description: "" },
  {
    id: "4",
    amount: 100,
    type: "expense",
    category: "Транспорт",
    date: "2026-12-03",
    description: "",
  },
  {
    id: "5",
    amount: 1000,
    type: "income",
    category: "Від батьків",
    date: "2026-11-10",
    description: "",
  },
  { id: "6", amount: 400, type: "expense", category: "Житло", date: "2026-11-11", description: "" },
];

describe("finance totals", () => {
  it("balance is all income minus all expenses", () => {
    expect(getTotals(data)).toEqual({ income: 3000, expense: 1000, balance: 2000 });
  });

  it("monthly totals count only that month", () => {
    expect(getTotals(data, "2026-12")).toEqual({ income: 2000, expense: 600, balance: 1400 });
  });

  it("sums a month's expenses per category, largest first", () => {
    expect(getExpensesByCategory(data, "2026-12")).toEqual([
      { category: "Їжа", amount: 500 },
      { category: "Транспорт", amount: 100 },
    ]);
  });
});

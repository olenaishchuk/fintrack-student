export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  description: string;
}

export const CATEGORIES: Record<TransactionType, readonly string[]> = {
  income: ["Стипендія", "Від батьків", "Підробіток", "Інше"],
  expense: ["Їжа", "Транспорт", "Навчання", "Розваги", "Житло", "Зв'язок", "Одяг", "Інше"],
};

export const TYPE_LABELS: Record<TransactionType, string> = {
  income: "Дохід",
  expense: "Витрата",
};

const MONTHS = [
  "Січень",
  "Лютий",
  "Березень",
  "Квітень",
  "Травень",
  "Червень",
  "Липень",
  "Серпень",
  "Вересень",
  "Жовтень",
  "Листопад",
  "Грудень",
];

const MONTHS_GENITIVE = [
  "січня",
  "лютого",
  "березня",
  "квітня",
  "травня",
  "червня",
  "липня",
  "серпня",
  "вересня",
  "жовтня",
  "листопада",
  "грудня",
];

/** Month key of a transaction date, YYYY-MM. */
export function monthKey(date: string): string {
  return date.slice(0, 7);
}

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  const index = (y ?? 0) * 12 + ((m ?? 1) - 1) + delta;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function formatMonth(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return `${MONTHS[(m ?? 1) - 1] ?? ""} ${y ?? ""}`;
}

export function formatDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${d ?? ""} ${MONTHS_GENITIVE[(m ?? 1) - 1] ?? ""} ${y ?? ""}`;
}

// Hand-rolled (not Intl) so server and browser render identical text.
export function formatMoney(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  const fixed = Math.abs(amount).toFixed(2);
  const [whole = "0", fraction = "00"] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return `${sign}${grouped}${fraction === "00" ? "" : `,${fraction}`}\u00a0₴`;
}

export function latestMonth(transactions: readonly Transaction[]): string | undefined {
  return transactions.reduce<string | undefined>((latest, t) => {
    const key = monthKey(t.date);
    return latest === undefined || key > latest ? key : latest;
  }, undefined);
}

export interface Totals {
  income: number;
  expense: number;
  balance: number;
}

/** Income, expenses and balance (income minus expenses); for one month when `month` is given. */
export function getTotals(transactions: readonly Transaction[], month?: string): Totals {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (month !== undefined && monthKey(t.date) !== month) continue;
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}

/** Expenses of one month summed per category, largest first. */
export function getExpensesByCategory(
  transactions: readonly Transaction[],
  month: string,
): { category: string; amount: number }[] {
  const sums = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== "expense" || monthKey(t.date) !== month) continue;
    sums.set(t.category, (sums.get(t.category) ?? 0) + t.amount);
  }
  return [...sums.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function sortByDateDesc(transactions: readonly Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
}

export type TypeFilter = "all" | TransactionType;

export interface TransactionFilters {
  type: TypeFilter;
  /** Empty string means every category. */
  category: string;
  /** Text looked up in the description; empty string means no search. */
  query: string;
}

/** Categories offered by the category filter for the chosen type. */
export function categoriesForFilter(type: TypeFilter): string[] {
  if (type !== "all") return [...CATEGORIES[type]];
  return [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];
}

/** Keeps the transactions that match the type, the category and the description search at once. */
export function filterTransactions(
  transactions: readonly Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  const query = filters.query.trim().toLowerCase();
  return transactions.filter(
    (t) =>
      (filters.type === "all" || t.type === filters.type) &&
      (filters.category === "" || t.category === filters.category) &&
      (query === "" || t.description.toLowerCase().includes(query)),
  );
}

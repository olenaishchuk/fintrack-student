import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatMoney } from "@/lib/finance";

const chartConfig = {
  amount: { label: "Витрати", color: "var(--expense)" },
} satisfies ChartConfig;

export function ExpenseChart({ data }: { data: { category: string; amount: number }[] }) {
  if (data.length === 0) {
    return (
      <p className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        За цей місяць витрат немає.
      </p>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
      <BarChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="category" tickLine={false} axisLine={false} tickMargin={10} interval={0} />
        <YAxis hide />
        <ChartTooltip
          cursor={{ fill: "var(--muted)", opacity: 0.4 }}
          content={
            <ChartTooltipContent hideIndicator formatter={(value) => formatMoney(Number(value))} />
          }
        />
        <Bar dataKey="amount" fill="var(--color-amount)" radius={[8, 8, 2, 2]} maxBarSize={56} />
      </BarChart>
    </ChartContainer>
  );
}

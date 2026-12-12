import { cn } from "@/lib/utils";

export function MonthlyChart({
  months,
}: {
  months: { label: string; created: number; approved: number; valueCents: number }[];
}) {
  const max = Math.max(1, ...months.map((month) => month.created));

  return (
    <div className="flex h-40 items-end gap-2">
      {months.map((month, index) => (
        <div key={`${month.label}-${index}`} className="flex h-full flex-1 flex-col items-center gap-1.5">
          <div className="flex w-full flex-1 items-end justify-center gap-0.5">
            <div
              className="w-5 max-w-full rounded-t-sm bg-primary/20 transition-[height]"
              style={{ height: `${Math.max(month.created ? 4 : 0, (month.created / max) * 100)}%` }}
              title={`${month.created} orçamento(s) criado(s)`}
            />
            <div
              className={cn("w-5 max-w-full rounded-t-sm bg-primary transition-[height]")}
              style={{ height: `${Math.max(month.approved ? 4 : 0, (month.approved / max) * 100)}%` }}
              title={`${month.approved} aprovado(s)`}
            />
          </div>
          <span className="text-[10px] font-medium uppercase text-subtle">{month.label}</span>
        </div>
      ))}
    </div>
  );
}

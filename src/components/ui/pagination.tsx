import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

export function Pagination({
  page,
  totalPages,
  basePath,
  searchParams,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const href = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams ?? {})) {
      if (value) params.set(key, value);
    }
    if (target > 1) params.set("page", String(target));
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <nav className="flex items-center justify-between gap-2" aria-label="Paginação">
      <span className="text-[11px] text-subtle">
        Página {page} de {totalPages}
      </span>
      <div className="flex items-center gap-1.5">
        <Link
          href={href(page - 1)}
          aria-disabled={page <= 1}
          className={cn(
            buttonClasses({ variant: "outline", size: "sm" }),
            page <= 1 && "pointer-events-none opacity-40"
          )}
        >
          <ChevronLeft className="size-3.5" /> Anterior
        </Link>
        <Link
          href={href(page + 1)}
          aria-disabled={page >= totalPages}
          className={cn(
            buttonClasses({ variant: "outline", size: "sm" }),
            page >= totalPages && "pointer-events-none opacity-40"
          )}
        >
          Próxima <ChevronRight className="size-3.5" />
        </Link>
      </div>
    </nav>
  );
}

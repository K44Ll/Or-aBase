import { ActivityIcon, eventMeta } from "@/components/domain/activity-icon";
import { formatDateTime } from "@/lib/utils";
import type { QuotationEventType } from "@prisma/client";
import Link from "next/link";

export type FeedEvent = {
  id: string;
  type: QuotationEventType;
  createdAt: Date;
  quotation: { id: string; number: number; title: string };
};

export function ActivityFeed({ events }: { events: FeedEvent[] }) {
  return (
    <ol className="relative flex flex-col gap-4 before:absolute before:bottom-1 before:left-3.5 before:top-1 before:w-px before:bg-border">
      {events.map((event) => (
        <li key={event.id} className="relative flex items-start gap-3">
          <ActivityIcon type={event.type} />
          <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
            <span className="text-xs font-medium leading-tight text-foreground">
              {eventMeta(event.type).label}
            </span>
            <span className="truncate text-[11px] text-subtle">
              <Link href={`/orcamentos/${event.quotation.id}`} className="hover:text-primary">
                #{event.quotation.number} · {event.quotation.title}
              </Link>{" "}
              · {formatDateTime(event.createdAt)}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}

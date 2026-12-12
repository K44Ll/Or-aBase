import { PageHeader } from "@/components/app-shell/page-header";
import { ActivityFeed } from "@/components/domain/activity-feed";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { requireUser } from "@/lib/session";
import { listActivity } from "@/server/events";
import { Activity } from "lucide-react";

export const metadata = { title: "Atividades" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function ActivityPage(props: PageProps<"/atividades">) {
  const user = await requireUser();
  const params = await props.searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const { events, total, totalPages } = await listActivity(user.id, { page });

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title="Atividades"
        description="Tudo o que aconteceu com seus orçamentos, em ordem cronológica."
      />
      <div className="flex flex-1 flex-col gap-3 px-5 pb-10 md:px-8">
        <Card>
          <CardContent>
            {events.length === 0 ? (
              <EmptyState
                icon={<Activity />}
                title="Nenhuma atividade registrada"
                description="Criação, compartilhamento, visualização e respostas dos orçamentos aparecem aqui."
              />
            ) : (
              <ActivityFeed events={events} />
            )}
          </CardContent>
        </Card>
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-subtle">{total} evento(s)</span>
          <Pagination page={page} totalPages={totalPages} basePath="/atividades" />
        </div>
      </div>
    </div>
  );
}

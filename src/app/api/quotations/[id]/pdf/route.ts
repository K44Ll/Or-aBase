import { renderQuotationPdf } from "@/lib/pdf/render";
import { getSession } from "@/lib/session";
import { getQuotationPdfData } from "@/server/pdf-data";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/quotations/[id]/pdf">
) {
  const session = await getSession();
  if (!session?.user) {
    return new Response("Não autorizado.", { status: 401 });
  }

  const { id } = await context.params;
  const data = await getQuotationPdfData(session.user.id, id);
  if (!data) {
    return new Response("Orçamento não encontrado.", { status: 404 });
  }

  const buffer = await renderQuotationPdf(data);
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="orcamento-${data.number}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}

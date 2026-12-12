import { renderQuotationPdf } from "@/lib/pdf/render";
import { getPublicQuotationPdfData } from "@/server/pdf-data";

export async function GET(_request: Request, context: RouteContext<"/api/p/[token]/pdf">) {
  const { token } = await context.params;
  const data = await getPublicQuotationPdfData(token);
  if (!data) {
    return new Response("Documento não encontrado ou link inválido.", { status: 404 });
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

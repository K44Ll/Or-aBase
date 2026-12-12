import { renderToBuffer } from "@react-pdf/renderer";
import { QuotationDocument } from "./quotation-document";
import type { QuotationPdfData } from "./types";

export async function renderQuotationPdf(data: QuotationPdfData): Promise<Buffer> {
  return renderToBuffer(<QuotationDocument data={data} />);
}

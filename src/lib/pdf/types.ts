export type QuotationPdfItem = {
  name: string;
  description: string | null;
  unit: string | null;
  quantity: string;
  unitPriceCents: number;
  totalCents: number;
};

export type QuotationPdfData = {
  number: number;
  title: string;
  description: string | null;
  issueDate: Date;
  validUntil: Date | null;
  notes: string | null;
  terms: string | null;
  subtotalCents: number;
  discountCents: number;
  additionCents: number;
  totalCents: number;
  items: QuotationPdfItem[];
  customer: {
    name: string;
    company: string | null;
    email: string | null;
    phone: string | null;
    document: string | null;
    address: string | null;
  } | null;
  business: {
    tradeName: string | null;
    legalName: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    document: string | null;
  };
};

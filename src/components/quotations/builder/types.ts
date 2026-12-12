export type BuilderItem = {
  key: string;
  id?: string;
  name: string;
  description: string;
  unit: string;
  quantity: string;
  unitPrice: string;
};

export type BuilderCustomer = { id: string; name: string; company: string | null };

export type BuilderDefaults = {
  validityDays: number;
  notes: string | null;
  terms: string | null;
};

export type BuilderInitial = {
  id?: string;
  customerId: string;
  title: string;
  description: string;
  issueDate: string;
  validUntil: string;
  notes: string;
  terms: string;
  discountCents: number;
  additionCents: number;
  items: BuilderItem[];
};

let counter = 0;
export function createEmptyItem(): BuilderItem {
  counter += 1;
  return {
    key: `new-${Date.now()}-${counter}`,
    name: "",
    description: "",
    unit: "",
    quantity: "1",
    unitPrice: "",
  };
}

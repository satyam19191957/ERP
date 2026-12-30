import { z } from "zod";
import { addressKeys, type Row } from "./api";
export const labels: Row = {
  legalName: "Legal name",
  baseCurrency: "Base currency",
  fiscalYearStartMonth: "Fiscal year start month",
  line1: "Address line 1",
  line2: "Address line 2",
  city: "City",
  region: "State or region",
  country: "Country",
  postalCode: "Postal code",
  taxId: "Tax ID",
  phone: "Phone",
  email: "Email",
  currency: "Currency",
  paymentTermId: "Payment term",
  receivableAccountId: "Receivable account",
  payableAccountId: "Payable account",
  accountId: "Tax account",
  rate: "Rate",
  code: "Code",
  name: "Name",
  treatment: "Treatment",
  precision: "Precision",
  date: "Date",
};
const party = ["legalName", "currency", "paymentTermId"];
const contact = ["taxId", "email", "phone", ...addressKeys];
export const definitions: Record<
  string,
  {
    title: string;
    singular: string;
    fields: string[];
    columns: number;
    grant: string;
  }
> = {
  company: {
    title: "Company",
    singular: "company",
    fields: [
      "legalName",
      "baseCurrency",
      "fiscalYearStartMonth",
      ...addressKeys,
    ],
    columns: 0,
    grant: "settings:manage",
  },
  customers: {
    title: "Customers",
    singular: "customer",
    fields: [...party, "receivableAccountId", ...contact],
    columns: 3,
    grant: "sales:operate",
  },
  vendors: {
    title: "Vendors",
    singular: "vendor",
    fields: [...party, "payableAccountId", ...contact],
    columns: 3,
    grant: "purchase:operate",
  },
  taxes: {
    title: "Taxes",
    singular: "tax",
    fields: ["code", "name", "rate", "treatment", "accountId"],
    columns: 4,
    grant: "settings:manage",
  },
  currencies: {
    title: "Currencies",
    singular: "currency",
    fields: ["code", "precision"],
    columns: 2,
    grant: "settings:manage",
  },
  "exchange-rates": {
    title: "Exchange rates",
    singular: "exchange rate",
    fields: ["currency", "date", "rate"],
    columns: 3,
    grant: "finance:post",
  },
};
export const optional = ["phone", "email", "taxId", "line2"];
export function fieldLabel(path: string, k: string) {
  return path === "currencies" && k === "code" ? "ISO code" : labels[k];
}

export function recordSchema(path: string) {
  const shape: Record<string, z.ZodType<string>> = {};
  for (const key of definitions[path].fields) {
    shape[key] = optional.includes(key)
      ? z.string().trim()
      : z
          .string()
          .trim()
          .min(1, fieldLabel(path, key) + " is required.");
  }
  if (shape.email)
    shape.email = z
      .string()
      .trim()
      .pipe(
        z.union([z.literal(""), z.email()], { error: "Enter a valid email." }),
      );
  if (path === "currencies") {
    shape.code = z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/, "Use a three-letter ISO code.");
    shape.precision = z
      .string()
      .trim()
      .regex(/^\d+$/, "Enter a non-negative whole number.");
  }
  if (shape.rate)
    shape.rate = z
      .string()
      .trim()
      .regex(/^\d+(\.\d+)?$/, "Enter a valid decimal rate.")
      .refine(
        (v) => path !== "exchange-rates" || /[1-9]/.test(v),
        "Rate must be positive.",
      );
  return z.object(shape);
}

import type { AuthUser } from "../auth/types/auth.types";
import { mockUser } from "../auth/mocks/auth.mock";

export type Row = Record<string, string>;
export const base = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
export const tokenKey = base ? "peldrow_access_token" : "peldrow_demo_token";
export function token() {
  return sessionStorage.getItem(tokenKey) || localStorage.getItem(tokenKey);
}

export class RequestError extends Error {
  status: number;
  fields: Row;
  constructor(message: string, status = 400, fields: Row = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

// The API rotates its HttpOnly cookie. Parallel requests must share one refresh.
let refresh: Promise<string> | undefined;
async function renew(access: string) {
  const storage =
    sessionStorage.getItem(tokenKey) === access ? sessionStorage : localStorage;
  const response = await fetch(base + "/auth/refresh", {
    method: "POST",
    credentials: "include",
  });
  if (!response.ok)
    throw new RequestError("Session refresh failed", response.status);
  const result = await response.json();
  const next = result.data?.accessToken ?? result.accessToken;
  if (typeof next !== "string" || !next)
    throw new RequestError("Missing access token", 401);
  if (token() !== access) throw new RequestError("Session changed", 409);
  storage.setItem(tokenKey, next);
  return next as string;
}

export async function request(path: string, method = "GET", body?: unknown) {
  const access = [
    "auth/login",
    "auth/logout",
    "auth/forgot-password",
    "auth/reset-password",
  ].includes(path)
    ? null
    : token();
  const send = (access: string | null) =>
    fetch(base + "/" + path, {
      method,
      credentials: "include",
      signal: path === "auth/logout" ? AbortSignal.timeout(15000) : undefined,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(access ? { Authorization: "Bearer " + access } : {}),
      },
      body: JSON.stringify(body),
    });
  let response = await send(access);
  if (response.status === 401 && access && access === token()) {
    refresh ??= renew(access).finally(() => {
      refresh = undefined;
    });
    try {
      const updated = await refresh;
      if (token() !== updated) throw new RequestError("Session changed", 409);
      response = await send(updated);
      if (response.status === 401 && updated === token())
        window.dispatchEvent(new Event("peldrow:session-expired"));
    } catch (error) {
      if (
        error instanceof RequestError &&
        [401, 403, 404].includes(error.status)
      ) {
        if (token() === access)
          window.dispatchEvent(new Event("peldrow:session-expired"));
      }
      throw error;
    }
  }
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    if (
      response.status === 401 &&
      access &&
      access === token() &&
      path !== "auth/me"
    ) {
      window.dispatchEvent(new Event("peldrow:session-expired"));
    }
    const error =
      typeof json?.error === "object" && json.error ? json.error : json;
    const messages = Array.isArray(error?.message) ? error.message : [];
    const fields: Row = {};
    for (const message of messages) {
      const [key] = String(message).split(" ");
      fields[key] = message;
    }
    throw new RequestError(
      messages.join(" ") ||
        error?.message ||
        json?.message ||
        response.statusText ||
        "Request failed",
      response.status,
      error?.fields ?? error?.fieldErrors ?? error?.errors ?? fields,
    );
  }
  return json?.page ? json : (json?.data ?? json);
}

const defaults: Record<string, Row[]> = {
  company: [
    {
      legalName: mockUser.company.name,
      baseCurrency: "INR",
      fiscalYearStartMonth: "4",
    },
  ],
  currencies: [
    { code: "INR", precision: "2" },
    { code: "USD", precision: "2" },
  ],
  "payment-terms": [
    { id: "pt-net-30", name: "Net 30 days" },
    { id: "pt-net-15", name: "Net 15 days" },
    { id: "due_on_receipt", name: "Due on receipt" },
  ],
  accounts: [
    { id: "acc-ar-001", name: "Accounts receivable", code: "AR-001" },
    { id: "acc-ap-001", name: "Accounts payable", code: "AP-001" },
    { id: "tax", name: "Tax payable", code: "2100" },
  ],
};
function demoRows(path: string): Row[] {
  return (
    JSON.parse(localStorage.getItem("demo." + path) || "null") ??
    defaults[path] ??
    []
  );
}

const roles: Record<string, string[]> = {
  accountant: ["master:write", "finance:post"],
  buyer: ["purchase:operate"],
  sales: ["sales:operate"],
  auditor: [],
};
export const demoRoles = ["demo", ...Object.keys(roles)];
export const demoPassword = "Peldrow@123";

export async function currentUser(): Promise<AuthUser> {
  if (base) {
    const profile = await request("auth/me");
    return {
      id: profile.id,
      email: profile.email,
      name:
        [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
        profile.name ||
        profile.email,
      role: profile.roles?.join(", ") || profile.role || "User",
      grants: profile.permissions ?? profile.grants ?? [],
      company: profile.company,
    };
  }
  const role = token()?.split(":")[1] ?? "demo";
  const grants = roles[role];
  return {
    ...mockUser,
    ...(grants
      ? {
          role,
          email: role + "@peldrow.com",
          grants: ["master:read", ...grants],
        }
      : {}),
    company: { ...mockUser.company, name: demoRows("company")[0].legalName },
  };
}

export async function authenticate(
  email: string,
  password: string,
  companyCode: string,
) {
  if (base)
    return (
      await request("auth/login", "POST", { email, password, companyCode })
    ).accessToken;
  const role = email.split("@")[0];
  if (
    password !== demoPassword ||
    !demoRoles.includes(role) ||
    email !== role + "@peldrow.com"
  )
    throw new Error("Invalid email or password.");
  return "peldrow-demo-access-token:" + role;
}

export async function customerPage(q: string, cursor: string, limit = 25) {
  if (!base) {
    const matches = demoRows("customers").filter((row) =>
      row.legalName.toLowerCase().includes(q.toLowerCase()),
    );
    const start = cursor
      ? matches.findIndex((row) => row.id === cursor) + 1
      : 0;
    const rows = matches.slice(start, start + limit);
    return {
      rows,
      nextCursor: start + limit < matches.length ? rows.at(-1)?.id : null,
    };
  }
  const params = new URLSearchParams({ limit: String(limit) });
  if (q) params.set("q", q);
  if (cursor) params.set("cursor", cursor);
  const result = await request("customers?" + params);
  const next: string | null = result.page?.nextCursor ?? null;
  return {
    rows: normalize("customers", result.data ?? result.items ?? result),
    nextCursor: next === cursor ? null : next,
  };
}

export async function list(path: string): Promise<Row[]> {
  if (!base) return demoRows(path);
  const result = await request(path);
  return normalize(
    path,
    path === "company" ? [result] : (result.items ?? result.data ?? result),
  );
}

function normalize(path: string, rows: Row[]): Row[] {
  return rows
    .filter(
      (r: Row) => path !== "accounts" || Boolean(r.postable ?? r.isPostable),
    )
    .map((r: Row) => {
      const address = (r.address || r.billingAddress || {}) as unknown as Row;
      const term = r.paymentTerm as unknown as Row | undefined;
      return {
        ...r,
        termName: term?.name ?? r.paymentTermId,
        line1: address.street,
        region: address.state,
        ...address,
      };
    });
}

export const addressKeys = [
  "line1",
  "line2",
  "city",
  "region",
  "postalCode",
  "country",
];
export async function save(path: string, values: Row, id?: string) {
  const company = path === "company";
  if (!base) {
    const rows = demoRows(path);
    if (
      path === "exchange-rates" &&
      rows.some((r) => r.currency === values.currency && r.date === values.date)
    )
      throw new RequestError(
        "A rate already exists for this currency and date. Choose another date.",
        409,
      );
    if (
      ["currencies", "taxes"].includes(path) &&
      rows.some((r) => r.code === values.code && (!id || r.id !== id))
    )
      throw new RequestError("Code already exists.", 409);
    const row = { ...values, id: id || crypto.randomUUID() };
    localStorage.setItem(
      "demo." + path,
      JSON.stringify(
        company
          ? [row]
          : id
            ? rows.map((r) => (r.id === id ? row : r))
            : [row, ...rows],
      ),
    );
    return;
  }
  const body: Record<string, unknown> = { ...values };
  for (const k of ["email", "phone", "taxId"])
    if (body[k] === "") delete body[k];
  if (company || path === "vendors" || path === "customers") {
    body[company ? "address" : "billingAddress"] = Object.fromEntries(
      addressKeys.map((k) => [k, values[k]]),
    );
    for (const k of addressKeys) delete body[k];
  }
  for (const k of ["precision", "fiscalYearStartMonth"])
    if (k in body) body[k] = Number(body[k]);
  await request(
    path + (id && !company ? "/" + encodeURIComponent(id) : ""),
    company || id ? "PATCH" : "POST",
    body,
  );
}

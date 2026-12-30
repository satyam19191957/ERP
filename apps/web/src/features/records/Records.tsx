import { useMemo, useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import DataTable from "../../shared/components/DataTable";
import {
  recordSchema,
  labels,
  definitions,
  optional,
  fieldLabel,
} from "./schema";
import { useAuth } from "../auth/hooks/useAuth";
import Button from "../../shared/components/Button/Button";
import Input from "../../shared/components/Input/Input";
import Select from "../../shared/components/Select/Select";
import { customerPage, list, save, RequestError, type Row } from "./api";
import "./records.css";

const sources: Row = {
  paymentTermId: "payment-terms",
  currency: "currencies",
  baseCurrency: "currencies",
  accountId: "accounts",
  payableAccountId: "accounts",
  receivableAccountId: "accounts",
};
type Options = Record<string, { label: string; value: string }[]>;
async function load(path: string) {
  const options: Options = {
    treatment: ["exclusive", "inclusive"].map((value) => ({
      value,
      label: value,
    })),
    fiscalYearStartMonth: Array.from({ length: 12 }, (_, i) => ({
      value: String(i + 1),
      label: new Date(2026, i, 1).toLocaleString(undefined, { month: "long" }),
    })),
  };
  const missing: string[] = [];
  await Promise.all(
    definitions[path].fields
      .filter((k) => sources[k])
      .map(async (k) => {
        let items: Row[];
        try {
          items = await list(sources[k]);
        } catch (error) {
          if (!(error instanceof RequestError) || error.status !== 404)
            throw error;
          missing.push(labels[k]);
          return;
        }
        if (k === "paymentTermId" && items.length === 0) {
          missing.push(labels[k]);
          return;
        }
        options[k] = items.map((r) => ({
          value: r.id && sources[k] !== "currencies" ? r.id : r.code,
          label:
            sources[k] === "accounts"
              ? r.code + " - " + r.name
              : r.name || r.code,
        }));
      }),
  );
  return { options, missing };
}

export default function Records({ path }: { path: string }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            refetchOnWindowFocus: false,
            staleTime: 30000,
          },
        },
      }),
  );
  const { can } = useAuth();
  if (path !== "company" && !can("master:read")) return <p>Access denied</p>;
  return (
    <QueryClientProvider client={client}>
      <Panel path={path} />
      {path === "currencies" && <Panel path="exchange-rates" />}
    </QueryClientProvider>
  );
}

function Panel({ path }: { path: string }) {
  const { can, renameCompany } = useAuth();
  const { title, singular, fields, columns, grant } = definitions[path];
  const editable = can(grant) || (path === "customers" && can("master:write"));
  const company = path === "company";
  const customers = path === "customers";
  const [editing, edit] = useState<Row | null>(null);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [history, setHistory] = useState<string[]>([""]);
  const cursor = history.at(-1) ?? "";
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["records", path, q, cursor],
    queryFn: () =>
      customers
        ? customerPage(q, cursor)
        : list(path).then((rows) => ({ rows, nextCursor: null })),
  });
  const lookups = useQuery({
    queryKey: ["lookups", path],
    queryFn: () => load(path),
  });
  const { mutateAsync } = useMutation({
    mutationFn: ({ values, id }: { values: Row; id?: string }) =>
      save(path, values, id),
  });
  const data = query.data;
  const current = company ? data?.rows[0] : editing;
  const headers = useMemo(
    () =>
      Object.fromEntries(
        fields.slice(0, columns).map((k) => [k, fieldLabel(path, k)]),
      ),
    [fields, columns, path],
  );
  function resetSearch(value: string) {
    setSearch(value);
    setQ(value.trim());
    setHistory([""]);
    setNotice("");
  }
  const error = query.error ?? lookups.error;
  return (
    <section className="records">
      <header>
        <h2>{title}</h2>
        {editable && !editing && !company && data && (
          <Button
            onClick={() => {
              edit({});
              setNotice("");
            }}
          >
            Create {singular}
          </Button>
        )}
      </header>
      {path === "exchange-rates" && (
        <p>Units of foreign currency per 1 unit of the company currency.</p>
      )}
      {customers && !editing && (
        <div role="search" className="flex flex-wrap items-end gap-3 mb-4">
          <div className="flex-1 min-w-48">
            <Input
              type="search"
              label="Search customers"
              placeholder="Legal name"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (!e.target.value) resetSearch("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") resetSearch(search);
              }}
            />
          </div>
          <Button onClick={() => resetSearch(search)}>Search</Button>
          {(q || search) && (
            <Button variant="secondary" onClick={() => resetSearch("")}>
              Clear
            </Button>
          )}
        </div>
      )}
      {error && (
        <p role="alert">
          {error.message}{" "}
          <Button
            onClick={() => {
              void query.refetch();
              void lookups.refetch();
            }}
          >
            Retry
          </Button>
        </p>
      )}
      {(query.isLoading || lookups.isLoading) && (
        <p role="status">Loading...</p>
      )}
      {notice && <p role="status">{notice}</p>}
      {current && lookups.data && (
        <Editor
          key={current.id || "new"}
          path={path}
          row={current}
          editable={editable}
          options={lookups.data}
          cancel={() => edit(null)}
          submit={async (values) => {
            setNotice("");
            await mutateAsync({ values, id: current.id });
            if (company) renameCompany(values.legalName);
            else edit(null);
            if (customers) resetSearch("");
            setNotice("Saved successfully.");
            await client.invalidateQueries({ queryKey: ["records", path] });
            if (path === "currencies")
              await client.invalidateQueries({
                queryKey: ["lookups", "exchange-rates"],
              });
          }}
        />
      )}
      {data && !company && (
        <div className="record-list">
          {!data.rows.length ? (
            <p>
              {q
                ? "No matching customers"
                : "No " + title.toLowerCase() + " yet"}
            </p>
          ) : (
            <DataTable
              title={title}
              rows={data.rows}
              headers={headers}
              render={(row, k) =>
                k === "date"
                  ? new Date(
                      row.date.slice(0, 10) + "T00:00:00",
                    ).toLocaleDateString()
                  : (lookups.data?.options[k]?.find((o) => o.value === row[k])
                      ?.label ??
                    (k === "paymentTermId" ? row.termName || row[k] : row[k]))
              }
              actions={
                editable &&
                !editing &&
                columns >= 3 &&
                path !== "exchange-rates"
                  ? (row) => (
                      <Button
                        variant="secondary"
                        onClick={() => {
                          edit(row);
                          setNotice("");
                        }}
                      >
                        Edit
                      </Button>
                    )
                  : undefined
              }
            />
          )}
        </div>
      )}
      {customers && !editing && (
        <nav
          aria-label="Customer pages"
          className="flex flex-wrap items-center justify-end gap-3 mt-4"
        >
          <span aria-live="polite">Page {history.length}</span>
          <Button
            variant="secondary"
            disabled={history.length === 1}
            onClick={() => setHistory(history.slice(0, -1))}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            disabled={!data?.nextCursor || query.isFetching}
            onClick={() => {
              if (data?.nextCursor) setHistory([...history, data.nextCursor]);
            }}
          >
            Next
          </Button>
        </nav>
      )}
    </section>
  );
}

function Editor({
  path,
  row,
  editable,
  options,
  cancel,
  submit,
}: {
  path: string;
  row: Row;
  editable: boolean;
  options: Awaited<ReturnType<typeof load>>;
  cancel: () => void;
  submit: (values: Row) => Promise<void>;
}) {
  const { fields, singular } = definitions[path];
  const company = path === "company";
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Row>({
    defaultValues: Object.fromEntries(
      fields.map((k) => [k, String(row[k] ?? (k === "precision" ? "2" : ""))]),
    ),
    resolver: (values) => {
      const parsed = recordSchema(path).safeParse(values);
      if (parsed.success) return { values: parsed.data, errors: {} };
      return {
        values: {},
        errors: Object.fromEntries(
          parsed.error.issues.map((issue) => [
            issue.path[0],
            { type: "validation", message: issue.message },
          ]),
        ),
      };
    },
  });
  const onSubmit = handleSubmit(async (values) => {
    if (!editable || isSubmitting) return;
    try {
      await submit(values);
    } catch (error) {
      let message = error instanceof Error ? error.message : "Save failed.";
      if (error instanceof RequestError) {
        for (const [key, msg] of Object.entries(error.fields)) {
          const field = key.split(".").pop()!;
          if (fields.includes(field)) setError(field, { message: String(msg) });
        }
        if (company && error.status === 403)
          message = "You do not have permission to edit the company.";
        if (company && error.status === 409)
          message =
            "The base currency is locked because a journal has been posted.";
      }
      setError("root.server", { message });
    }
  });
  return (
    <form noValidate onSubmit={onSubmit}>
      {!company && (
        <h3>
          {row.id ? "Edit" : "Create"} {singular}
        </h3>
      )}
      {options.missing.length > 0 && (
        <p role="status">
          Lookup unavailable for {options.missing.join(", ")}. Enter the exact
          code or ID from your ERP.
        </p>
      )}
      <fieldset disabled={!editable || isSubmitting}>
        {fields.map((k) => {
          const props = {
            ...register(k),
            label: fieldLabel(path, k),
            error: errors[k]?.message,
            required: !optional.includes(k),
          };
          const choices = options.options[k];
          const keepTerm =
            k === "paymentTermId" &&
            row[k] &&
            choices &&
            !choices.some((item) => item.value === row[k]);
          return choices ? (
            <Select
              key={k}
              {...props}
              options={
                keepTerm
                  ? [
                      ...choices,
                      { value: row[k], label: row.termName || row[k] },
                    ]
                  : choices
              }
            />
          ) : (
            <Input
              key={k}
              {...props}
              type={k === "email" || k === "date" ? k : "text"}
              inputMode={k === "rate" ? "decimal" : undefined}
            />
          );
        })}
      </fieldset>
      {errors.root?.server?.message && (
        <p role="alert">{errors.root.server.message}</p>
      )}
      {editable ? (
        <footer>
          <Button type="submit" isLoading={isSubmitting}>
            Save
          </Button>
          {!company && (
            <Button
              variant="secondary"
              disabled={isSubmitting}
              onClick={cancel}
            >
              Cancel
            </Button>
          )}
        </footer>
      ) : (
        <p>Read only</p>
      )}
    </form>
  );
}

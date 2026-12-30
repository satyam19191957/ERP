import { useMemo, type ReactNode } from "react";
import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";

const features = tableFeatures({});
type Data = Record<string, string>;
const helper = createColumnHelper<typeof features, Data>();

export default function DataTable({
  title,
  rows,
  headers,
  render,
  actions,
}: {
  title: string;
  rows: Data[];
  headers: Record<string, string>;
  render: (row: Data, key: string) => ReactNode;
  actions?: (row: Data) => ReactNode;
}) {
  const columns = useMemo(
    () =>
      helper.columns(
        Object.entries(headers).map(([key, header]) =>
          helper.accessor(key, { header }),
        ),
      ),
    [headers],
  );
  const table = useTable({ features, columns, data: rows });
  return (
    <table aria-label={title}>
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => (
              <th scope="col" key={header.id}>
                <table.FlexRender header={header} />
              </th>
            ))}
            {actions && <th scope="col">Actions</th>}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getAllCells().map((cell) => (
              <td key={cell.id}>{render(row.original, cell.column.id)}</td>
            ))}
            {actions && <td>{actions(row.original)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

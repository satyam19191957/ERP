export function dueDate(
  invoiceDate: Date,
  term: { dueDays: number },
): Date {
  const result = new Date(invoiceDate.getTime());

  result.setUTCDate(result.getUTCDate() + term.dueDays);

  return result;
}
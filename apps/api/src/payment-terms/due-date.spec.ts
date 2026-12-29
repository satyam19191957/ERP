import { dueDate } from './due-date.js';

describe('dueDate', () => {
  it('should add 30 days to the invoice date', () => {
    const invoiceDate = new Date('2026-11-01T00:00:00.000Z');

    const result = dueDate(invoiceDate, { dueDays: 30 });

    expect(result.toISOString()).toBe('2026-12-01T00:00:00.000Z');
  });

  it('should add 15 days to the invoice date', () => {
    const invoiceDate = new Date('2026-11-01T00:00:00.000Z');

    const result = dueDate(invoiceDate, { dueDays: 15 });

    expect(result.toISOString()).toBe('2026-11-16T00:00:00.000Z');
  });

  it('should return the same date for due on receipt', () => {
    const invoiceDate = new Date('2026-11-01T00:00:00.000Z');

    const result = dueDate(invoiceDate, { dueDays: 0 });

    expect(result.toISOString()).toBe('2026-11-01T00:00:00.000Z');
  });
});
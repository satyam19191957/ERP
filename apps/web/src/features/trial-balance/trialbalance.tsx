
import { useState } from "react";
import "./trialbalance.css";

type Account = {
  code: string;
  name: string;
  type: string;
  debit: number;
  credit: number;
};

const accounts: Account[] = [
  { code: "1001", name: "Cash", type: "Asset", debit: 15000, credit: 0 },
  { code: "1002", name: "Accounts Receivable", type: "Asset", debit: 5000, credit: 0 },
  { code: "1501", name: "Equipment", type: "Asset", debit: 10000, credit: 0 },
  { code: "2001", name: "Accounts Payable", type: "Liability", debit: 0, credit: 4000 },
  { code: "3001", name: "Owner's Capital", type: "Equity", debit: 0, credit: 16000 },
  { code: "4001", name: "Sales Revenue", type: "Income", debit: 0, credit: 10000 },
];

function TrialBalance() {
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("April 2026");

  const totalDebit = accounts.reduce(
    (total, account) => total + account.debit, 0
  );

  const totalCredit = accounts.reduce(
    (total, account) => total + account.credit, 0
  );

  const difference = totalDebit - totalCredit;

  const filteredAccounts = accounts.filter((account) =>
    `${account.code} ${account.name} ${account.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatAmount = (amount: number) =>
    amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="trial-balance-page">
      <div className="tb-header">
        <div>
          <h1>Trial Balance</h1>
          <p>View and review account debit and credit balances.</p>
        </div>

        <span className={difference === 0 ? "tb-balanced" : "tb-unbalanced"}>
          {difference === 0 ? "Balanced" : "Not Balanced"}
        </span>
      </div>

      <div className="tb-filters">
        <div>
          <label>Company</label>
          <input value="Peldrow Company" readOnly />
        </div>

        <div>
          <label>Fiscal Period</label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option>April 2026</option>
            <option>May 2026</option>
            <option>June 2026</option>
          </select>
        </div>

        <div>
          <label>Search Account</label>
          <input
            placeholder="Search account code or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="tb-summary">
        <div className="tb-card">
          <p>Total Debit</p>
          <h2>₹ {formatAmount(totalDebit)}</h2>
        </div>

        <div className="tb-card">
          <p>Total Credit</p>
          <h2>₹ {formatAmount(totalCredit)}</h2>
        </div>

        <div className="tb-card">
          <p>Difference</p>
          <h2>₹ {formatAmount(difference)}</h2>
        </div>
      </div>

      <div className="tb-table-container">
        <h2>Account Balances</h2>

        <table className="tb-table">
          <thead>
            <tr>
              <th>Account Code</th>
              <th>Account Name</th>
              <th>Account Type</th>
              <th>Debit (₹)</th>
              <th>Credit (₹)</th>
            </tr>
          </thead>

          <tbody>
            {filteredAccounts.map((account) => (
              <tr key={account.code}>
                <td>{account.code}</td>
                <td>{account.name}</td>
                <td>{account.type}</td>
                <td>{formatAmount(account.debit)}</td>
                <td>{formatAmount(account.credit)}</td>
              </tr>
            ))}

            {filteredAccounts.length === 0 && (
              <tr>
                <td colSpan={5} className="tb-empty">
                  No accounts found.
                </td>
              </tr>
            )}
          </tbody>

          <tfoot>
            <tr>
              <td colSpan={3}>Total</td>
              <td>{formatAmount(totalDebit)}</td>
              <td>{formatAmount(totalCredit)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <p className="tb-note">
        Note: This page currently uses sample data for frontend development.
      </p>
    </div>
  );
}

export default TrialBalance;

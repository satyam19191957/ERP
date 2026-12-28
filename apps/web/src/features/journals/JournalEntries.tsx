

import { useMemo, useState } from "react";
import "./JournalEntries.css";

type JournalEntry = {
  id: number;
  number: string;
  date: string;
  description: string;
  reference: string;
  debit: number;
  credit: number;
  status: "Draft" | "Posted";
};

function JournalEntries() {
  const [entries, setEntries] = useState<JournalEntry[]>([
    {
      id: 1,
      number: "JE-0001",
      date: "2026-04-01",
      description: "Opening balance",
      reference: "OB-001",
      debit: 50000,
      credit: 50000,
      status: "Posted",
    },
    {
      id: 2,
      number: "JE-0002",
      date: "2026-04-05",
      description: "Office rent payment",
      reference: "PAY-001",
      debit: 15000,
      credit: 15000,
      status: "Posted",
    },
    {
      id: 3,
      number: "JE-0003",
      date: "2026-04-10",
      description: "Purchase of office supplies",
      reference: "PUR-001",
      debit: 5000,
      credit: 5000,
      status: "Draft",
    },
    {
      id: 4,
      number: "JE-0004",
      date: "2026-04-15",
      description: "Sales revenue adjustment",
      reference: "SAL-001",
      debit: 12000,
      credit: 12000,
      status: "Posted",
    },
    {
      id: 5,
      number: "JE-0005",
      date: "2026-04-20",
      description: "Salary expense",
      reference: "PAY-002",
      debit: 25000,
      credit: 25000,
      status: "Draft",
    },
  ]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [date, setDate] = useState("2026-04-23");
  const [description, setDescription] = useState("");
  const [reference, setReference] = useState("");
  const [debit, setDebit] = useState("");
  const [credit, setCredit] = useState("");
  const [error, setError] = useState("");

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const matchesSearch =
        entry.number.toLowerCase().includes(search.toLowerCase()) ||
        entry.description.toLowerCase().includes(search.toLowerCase()) ||
        entry.reference.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || entry.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [entries, search, statusFilter]);

  const totalDebit = entries.reduce(
    (sum, entry) => sum + entry.debit,
    0
  );

  const totalCredit = entries.reduce(
    (sum, entry) => sum + entry.credit,
    0
  );

  const formatAmount = (amount: number) =>
    amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const resetForm = () => {
    setDate("2026-04-23");
    setDescription("");
    setReference("");
    setDebit("");
    setCredit("");
    setError("");
  };

  const handleSave = () => {
    if (!date || !description.trim() || !reference.trim()) {
      setError("Please fill in all the required fields.");
      return;
    }

    const debitAmount = Number(debit);
    const creditAmount = Number(credit);

    if (
      !Number.isFinite(debitAmount) ||
      !Number.isFinite(creditAmount) ||
      debitAmount < 0 ||
      creditAmount < 0 ||
      debitAmount === 0 ||
      creditAmount === 0
    ) {
      setError("Enter valid debit and credit amounts.");
      return;
    }

    if (debitAmount !== creditAmount) {
      setError("Total debit and credit must be equal.");
      return;
    }

    const nextNumber = `JE-${String(entries.length + 1).padStart(4, "0")}`;

    const newEntry: JournalEntry = {
      id: Date.now(),
      number: nextNumber,
      date,
      description: description.trim(),
      reference: reference.trim(),
      debit: debitAmount,
      credit: creditAmount,
      status: "Draft",
    };

    setEntries((previous) => [...previous, newEntry]);
    setShowForm(false);
    resetForm();
  };

  return (
    <div className="journals-page">
      <div className="journals-header">
        <div>
          <h1>Journal Entries</h1>
          <p>Manage and monitor your financial journal entries.</p>
        </div>

        <button
          className="journal-add-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add Journal Entry
        </button>
      </div>

      <div className="journal-summary">
        <div className="journal-card">
          <span>Total Entries</span>
          <h2>{entries.length}</h2>
        </div>

        <div className="journal-card">
          <span>Total Debit</span>
          <h2>₹ {formatAmount(totalDebit)}</h2>
        </div>

        <div className="journal-card">
          <span>Total Credit</span>
          <h2>₹ {formatAmount(totalCredit)}</h2>
        </div>

        <div className="journal-card">
          <span>Balance Difference</span>
          <h2>₹ {formatAmount(Math.abs(totalDebit - totalCredit))}</h2>
        </div>
      </div>

      <div className="journal-table-section">
        <div className="journal-toolbar">
          <input
            type="text"
            placeholder="Search journal entries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Posted">Posted</option>
          </select>
        </div>

        <div className="journal-table-wrapper">
          <table className="journal-table">
            <thead>
              <tr>
                <th>Journal No.</th>
                <th>Date</th>
                <th>Description</th>
                <th>Reference</th>
                <th>Debit (₹)</th>
                <th>Credit (₹)</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredEntries.length > 0 ? (
                filteredEntries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="journal-number">{entry.number}</td>
                    <td>{entry.date}</td>
                    <td>{entry.description}</td>
                    <td>{entry.reference}</td>
                    <td>{formatAmount(entry.debit)}</td>
                    <td>{formatAmount(entry.credit)}</td>
                    <td>
                      <span
                        className={`journal-status ${entry.status.toLowerCase()}`}
                      >
                        {entry.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="journal-empty">
                    No journal entries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="journal-modal-overlay">
          <div className="journal-modal">
            <h2>Add Journal Entry</h2>

            <label>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <label>Description</label>
            <input
              type="text"
              placeholder="Enter description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label>Reference</label>
            <input
              type="text"
              placeholder="Enter reference number"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />

            <div className="journal-amount-fields">
              <div>
                <label>Debit (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={debit}
                  onChange={(e) => setDebit(e.target.value)}
                />
              </div>

              <div>
                <label>Credit (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={credit}
                  onChange={(e) => setCredit(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="journal-error">{error}</p>}

            <div className="journal-modal-actions">
              <button
                className="journal-cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                Cancel
              </button>

              <button
                className="journal-save-btn"
                onClick={handleSave}
              >
                Save Journal Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JournalEntries;

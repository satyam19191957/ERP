import { useState } from "react";
import { Plus, Search, X } from "lucide-react";
import "./accountspage.css";

type AccountType =
  | "Asset"
  | "Liability"
  | "Equity"
  | "Income"
  | "Expense";

type Account = {
  id: number;
  code: string;
  name: string;
  type: AccountType;
};

const initialAccounts: Account[] = [
  { id: 1, code: "1000", name: "Cash", type: "Asset" },
  { id: 2, code: "1100", name: "Bank Account", type: "Asset" },
  { id: 3, code: "2000", name: "Accounts Payable", type: "Liability" },
  { id: 4, code: "3000", name: "Owner's Equity", type: "Equity" },
  { id: 5, code: "4000", name: "Sales Revenue", type: "Income" },
  { id: 6, code: "5000", name: "Office Expenses", type: "Expense" },
];

function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("Asset");
  const [error, setError] = useState("");

  const filteredAccounts = accounts.filter((account) =>
    `${account.code} ${account.name} ${account.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!code.trim() || !name.trim()) {
      setError("Please enter account code and account name.");
      return;
    }

    if (accounts.some((account) => account.code === code.trim())) {
      setError("This account code already exists.");
      return;
    }

    const newAccount: Account = {
      id: Date.now(),
      code: code.trim(),
      name: name.trim(),
      type,
    };

    setAccounts((previous) => [...previous, newAccount]);

    setCode("");
    setName("");
    setType("Asset");
    setError("");
    setShowForm(false);
  }

  return (
    <div className="accounts-page">
      <div className="accounts-header">
        <div>
          <h1>Chart of Accounts</h1>
          <p>Manage your company's financial accounts.</p>
        </div>

        <button
          className="add-account-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Add Account
        </button>
      </div>

      <div className="accounts-summary">
        {(["Asset", "Liability", "Equity", "Income", "Expense"] as AccountType[]).map(
          (accountType) => (
            <div className="summary-card" key={accountType}>
              <h3>{accountType}</h3>
              <p>
                {accounts.filter((account) => account.type === accountType).length}
              </p>
            </div>
          )
        )}
      </div>

      <div className="accounts-table-section">
        <div className="accounts-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search accounts..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <table className="accounts-table">
          <thead>
            <tr>
              <th>Account Code</th>
              <th>Account Name</th>
              <th>Account Type</th>
            </tr>
          </thead>

          <tbody>
            {filteredAccounts.length > 0 ? (
              filteredAccounts.map((account) => (
                <tr key={account.id}>
                  <td>{account.code}</td>
                  <td>{account.name}</td>
                  <td>{account.type}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3}>No accounts found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="account-modal">
          <div className="account-modal-content">
            <div className="modal-header">
              <h2>Add New Account</h2>
              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Account Code</label>
              <input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Example: 1200"
              />

              <label>Account Name</label>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter account name"
              />

              <label>Account Type</label>
              <select
                value={type}
                onChange={(event) =>
                  setType(event.target.value as AccountType)
                }
              >
                <option value="Asset">Asset</option>
                <option value="Liability">Liability</option>
                <option value="Equity">Equity</option>
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>

              {error && <p className="form-error">{error}</p>}

              <button type="submit" className="add-account-btn">
                Save Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AccountsPage;
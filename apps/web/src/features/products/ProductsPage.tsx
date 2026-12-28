
import { useMemo, useState } from "react";
import "./ProductsPage.css";

type Product = {
  id: number;
  code: string;
  name: string;
  category: string;
  type: "Stockable" | "Service" | "Consumable";
  unit: string;
  status: "Active" | "Inactive";
};

function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([
    {
      id: 1,
      code: "PRD-001",
      name: "Laptop",
      category: "Electronics",
      type: "Stockable",
      unit: "Nos",
      status: "Active",
    },
    {
      id: 2,
      code: "PRD-002",
      name: "Office Chair",
      category: "Furniture",
      type: "Stockable",
      unit: "Nos",
      status: "Active",
    },
    {
      id: 3,
      code: "PRD-003",
      name: "Desk",
      category: "Furniture",
      type: "Stockable",
      unit: "Nos",
      status: "Active",
    },
    {
      id: 4,
      code: "PRD-004",
      name: "Mouse",
      category: "Electronics",
      type: "Stockable",
      unit: "Nos",
      status: "Active",
    },
    {
      id: 5,
      code: "PRD-005",
      name: "Keyboard",
      category: "Electronics",
      type: "Stockable",
      unit: "Nos",
      status: "Active",
    },
  ]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Category");
  const [typeFilter, setTypeFilter] = useState("All Type");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [type, setType] = useState<Product["type"]>("Stockable");
  const [unit, setUnit] = useState("Nos");
  const [status, setStatus] = useState<Product["status"]>("Active");
  const [error, setError] = useState("");

  const categories = [
    "Electronics",
    "Furniture",
    "Stationery",
    "Accessories",
    "Other",
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchMatch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.code.toLowerCase().includes(search.toLowerCase());

      const categoryMatch =
        categoryFilter === "All Category" ||
        product.category === categoryFilter;

      const typeMatch =
        typeFilter === "All Type" || product.type === typeFilter;

      const statusMatch =
        statusFilter === "All Status" || product.status === statusFilter;

      return searchMatch && categoryMatch && typeMatch && statusMatch;
    });
  }, [products, search, categoryFilter, typeFilter, statusFilter]);

  const resetForm = () => {
    setCode("");
    setName("");
    setCategory("Electronics");
    setType("Stockable");
    setUnit("Nos");
    setStatus("Active");
    setError("");
    setEditingId(null);
  };

  const openCreateForm = () => {
    resetForm();

    const nextNumber =
      Math.max(0, ...products.map((product) => product.id)) + 1;

    setCode(`PRD-${String(nextNumber).padStart(3, "0")}`);
    setShowForm(true);
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);
    setCode(product.code);
    setName(product.name);
    setCategory(product.category);
    setType(product.type);
    setUnit(product.unit);
    setStatus(product.status);
    setError("");
    setActiveMenu(null);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!code.trim() || !name.trim() || !unit.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    const duplicateCode = products.some(
      (product) =>
        product.code.toLowerCase() === code.trim().toLowerCase() &&
        product.id !== editingId
    );

    if (duplicateCode) {
      setError("This product code already exists.");
      return;
    }

    if (editingId !== null) {
      setProducts((previous) =>
        previous.map((product) =>
          product.id === editingId
            ? {
                ...product,
                code: code.trim(),
                name: name.trim(),
                category,
                type,
                unit: unit.trim(),
                status,
              }
            : product
        )
      );
    } else {
      const newProduct: Product = {
        id: Date.now(),
        code: code.trim(),
        name: name.trim(),
        category,
        type,
        unit: unit.trim(),
        status,
      };

      setProducts((previous) => [...previous, newProduct]);
    }

    setShowForm(false);
    resetForm();
  };

  const handleDelete = (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (confirmed) {
      setProducts((previous) =>
        previous.filter((product) => product.id !== id)
      );
    }

    setActiveMenu(null);
  };

  return (
    <div className="products-page">
      <div className="products-breadcrumb">
        <span>Inventory</span>
        <span>›</span>
        <span>Products</span>
      </div>

      <div className="products-header">
        <div>
          <h1>Products</h1>
          <p>Manage your products and services</p>
        </div>

        <button
          className="create-product-btn"
          onClick={openCreateForm}
        >
          + Create Product
        </button>
      </div>

      <div className="products-filters">
        <div className="product-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option>All Category</option>
          {categories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option>All Type</option>
          <option>Stockable</option>
          <option>Service</option>
          <option>Consumable</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option>All Status</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>

        <button
          className="product-filter-btn"
          onClick={() => {
            setSearch("");
            setCategoryFilter("All Category");
            setTypeFilter("All Type");
            setStatusFilter("All Status");
          }}
        >
          ⚑ Filter / Reset
        </button>
      </div>

      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Product Code</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Type</th>
              <th>Unit of Measure</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.code}</td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{product.type}</td>
                  <td>{product.unit}</td>
                  <td>
                    <span
                      className={`product-status ${product.status.toLowerCase()}`}
                    >
                      <span className="status-dot"></span>
                      {product.status}
                    </span>
                  </td>
                  <td className="product-action-cell">
                    <button
                      className="product-menu-btn"
                      onClick={() =>
                        setActiveMenu(
                          activeMenu === product.id ? null : product.id
                        )
                      }
                    >
                      ⋮
                    </button>

                    {activeMenu === product.id && (
                      <div className="product-action-menu">
                        <button onClick={() => openEditForm(product)}>
                          Edit
                        </button>
                        <button
                          className="delete-option"
                          onClick={() => handleDelete(product.id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="products-empty">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="products-pagination">
          <span>
            Showing {filteredProducts.length > 0 ? 1 : 0} –{" "}
            {filteredProducts.length} of {filteredProducts.length} products
          </span>
          <div>
            <button disabled>‹</button>
            <button className="current-page">1</button>
            <button disabled>›</button>
          </div>
        </div>
      </div>

      {showForm && (
        <div
          className="product-drawer-backdrop"
          onClick={() => setShowForm(false)}
        >
          <div
            className="product-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="product-drawer-header">
              <h2>
                {editingId !== null ? "Edit Product" : "Create Product"}
              </h2>

              <button
                className="product-close-btn"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                ×
              </button>
            </div>

            <div className="product-form">
              <label>
                Product Code <span>*</span>
              </label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter product code"
              />

              <label>
                Product Name <span>*</span>
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter product name"
              />

              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>

              <label>Product Type</label>
              <select
                value={type}
                onChange={(e) =>
                  setType(e.target.value as Product["type"])
                }
              >
                <option>Stockable</option>
                <option>Service</option>
                <option>Consumable</option>
              </select>

              <label>Unit of Measure</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                <option>Nos</option>
                <option>Kg</option>
                <option>Gram</option>
                <option>Liter</option>
                <option>Meter</option>
                <option>Box</option>
                <option>Hour</option>
              </select>

              <label>Status</label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as Product["status"])
                }
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>

              {error && <p className="product-error">{error}</p>}

              <div className="product-form-actions">
                <button
                  className="product-cancel-btn"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>

                <button
                  className="product-submit-btn"
                  onClick={handleSave}
                >
                  {editingId !== null ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductsPage;

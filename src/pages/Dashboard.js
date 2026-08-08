import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "../styles/Dashboard.css";

const API = "http://localhost:5000/api/products";

function Dashboard() {
  const { logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortBy, setSortBy] = useState("name");

  const [form, setForm] = useState({
    name: "",
    price: "",
    quantity: "",
    category: ""
  });

  // Fetch products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API);
      setProducts(res.data || []);
    } catch (err) {
      showMessage("Failed to fetch products", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.price || !form.quantity) {
      showMessage("Please fill in all required fields", "error");
      return;
    }

    if (form.price < 0 || form.quantity < 0) {
      showMessage("Price and quantity must be positive", "error");
      return;
    }

    setLoading(true);
    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, form);
        showMessage("Product updated successfully", "success");
        setEditingId(null);
      } else {
        await axios.post(API, form);
        showMessage("Product added successfully", "success");
      }

      fetchProducts();
      setForm({ name: "", price: "", quantity: "", category: "" });
    } catch (err) {
      showMessage(err.response?.data?.error || "Failed to save product", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setLoading(true);
    try {
      await axios.delete(`${API}/${id}`);
      showMessage("Product deleted successfully", "success");
      fetchProducts();
    } catch (err) {
      showMessage(err.response?.data?.error || "Failed to delete product", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name || "",
      price: product.price || "",
      quantity: product.quantity || "",
      category: product.category || ""
    });
    setEditingId(product._id);
    window.scrollTo(0, 0);
  };

  const handleCancel = () => {
    setForm({ name: "", price: "", quantity: "", category: "" });
    setEditingId(null);
  };

  // Filter and sort products
  const categories = ["All", ...new Set(products.map(p => p.category).filter(Boolean))];
  
  let filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "All" || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  if (sortBy === "price") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortBy === "quantity") {
    filteredProducts.sort((a, b) => a.quantity - b.quantity);
  } else {
    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
  }

  const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
  const lowStockItems = products.filter(p => p.quantity < 10).length;

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo">📦</div>
            <div>
              <h1>Inventory Pro</h1>
              <p>Smart Inventory Management</p>
            </div>
          </div>
          <button onClick={logout} className="logout-btn">
            <span>🚪 Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="dashboard-container">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="stats-card">
            <div className="stat">
              <div className="stat-value">{products.length}</div>
              <div className="stat-label">Total Products</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <div className="stat-value">${totalValue.toFixed(0)}</div>
              <div className="stat-label">Inventory Value</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <div className="stat-value" style={{ color: "#ff6b6b" }}>{lowStockItems}</div>
              <div className="stat-label">Low Stock Items</div>
            </div>
          </div>
        </aside>

        {/* Main Area */}
        <main className="main-content">
          {/* Message */}
          {message.text && (
            <div className={`message message-${message.type}`}>
              {message.type === "success" && "✓"}
              {message.type === "error" && "✕"}
              {message.text}
            </div>
          )}

          {/* Add/Edit Form */}
          <section className="form-section">
            <div className="form-header">
              <h2>{editingId ? "✏️ Edit Product" : "➕ Add New Product"}</h2>
              <p className="form-subtitle">
                {editingId ? "Update the product details below" : "Create a new product for your inventory"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="product-form">
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="name">Product Name *</label>
                  <input
                    id="name"
                    name="name"
                    placeholder="e.g., Laptop Pro 15"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <input
                    id="category"
                    name="category"
                    placeholder="e.g., Electronics"
                    value={form.category}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="price">Price (USD) *</label>
                  <div className="input-prefix">
                    <span>$</span>
                    <input
                      id="price"
                      name="price"
                      type="number"
                      placeholder="0.00"
                      value={form.price}
                      onChange={handleChange}
                      step="0.01"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="quantity">Quantity *</label>
                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    placeholder="0"
                    value={form.quantity}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? "Processing..." : editingId ? "Update Product" : "Add Product"}
                </button>
                {editingId && (
                  <button type="button" onClick={handleCancel} className="btn-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Products Section */}
          <section className="products-section">
            <div className="section-header">
              <h2>Product Inventory</h2>
              <p className="section-subtitle">Manage all your products in one place</p>
            </div>

            {/* Filters & Search */}
            <div className="filters-bar">
              <div className="search-box">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="filter-controls">
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="filter-select"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="filter-select"
                >
                  <option value="name">Sort by Name</option>
                  <option value="price">Sort by Price</option>
                  <option value="quantity">Sort by Quantity</option>
                </select>
              </div>
            </div>

            {/* Products List */}
            {loading ? (
              <div className="empty-state">
                <div className="spinner"></div>
                <p>Loading products...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No products found</h3>
                <p>{products.length === 0 ? "Add your first product to get started" : "Try adjusting your filters"}</p>
              </div>
            ) : (
              <div className="products-grid">
                {filteredProducts.map(product => (
                  <div key={product._id} className="product-card">
                    <div className="product-header">
                      <h3>{product.name}</h3>
                      {product.quantity < 10 && (
                        <span className="badge badge-warning">Low Stock</span>
                      )}
                    </div>

                    {product.category && (
                      <p className="product-category">📁 {product.category}</p>
                    )}

                    <div className="product-details">
                      <div className="detail-row">
                        <span className="label">Price</span>
                        <span className="value">${parseFloat(product.price).toFixed(2)}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Quantity</span>
                        <span className="value">{product.quantity} units</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Value</span>
                        <span className="value">${(product.price * product.quantity).toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="product-actions">
                      <button
                        onClick={() => handleEdit(product)}
                        disabled={loading}
                        className="action-btn edit-btn"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        disabled={loading}
                        className="action-btn delete-btn"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;

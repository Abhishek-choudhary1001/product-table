// src/App.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const API = "https://dummyjson.com";

async function fetchProducts({ page = 1, limit = 10, q, category } = {}) {
  const skip = (page - 1) * limit;
  let url;
  if (q && q.trim()) {
    url = `${API}/products/search?q=${encodeURIComponent(q)}&limit=${limit}&skip=${skip}`;
  } else if (category && category !== "all") {
    url = `${API}/products/category/${encodeURIComponent(category)}?limit=${limit}&skip=${skip}`;
  } else {
    url = `${API}/products?limit=${limit}&skip=${skip}`;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch products (${res.status})`);
  return res.json();
}

async function fetchCategories() {
  const res = await fetch(`${API}/products/categories`);
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}

async function addProductApi(payload) {
  const res = await fetch(`${API}/products/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to add product");
  return res.json();
}

async function updateProductApi(id, payload) {
  const res = await fetch(`${API}/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update product");
  return res.json();
}

async function deleteProductApi(id) {
  const res = await fetch(`${API}/products/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete product");
  return res.json();
}

/* Modal Component */
function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-50 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}

/* Product Form */
function ProductForm({ initial = null, categories = [], onClose, onSaved }) {
  const qc = useQueryClient();
  const isEdit = Boolean(initial);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [price, setPrice] = useState(initial?.price ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [stock, setStock] = useState(initial?.stock ?? "");

  useEffect(() => {
    setTitle(initial?.title ?? "");
    setPrice(initial?.price ?? "");
    setCategory(initial?.category ?? "");
    setStock(initial?.stock ?? "");
  }, [initial]);

  const addMut = useMutation({
    mutationFn: (payload) => addProductApi(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      onSaved?.();
      onClose?.();
    },
  });

  const editMut = useMutation({
    mutationFn: ({ id, payload }) => updateProductApi(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      onSaved?.();
      onClose?.();
    },
  });

  const submitting = addMut.isLoading || editMut.isLoading;
  const error = addMut.error || editMut.error;

  function submit() {
    const payload = { title, price: Number(price), category, stock: Number(stock) };
    if (isEdit) {
      editMut.mutate({ id: initial.id, payload });
    } else {
      addMut.mutate(payload);
    }
  }

  return (
    <div className="space-y-3">
      <label className="block">
        <div className="text-sm font-medium">Title</div>
        <input className="mt-1 w-full rounded border px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="block">
        <div className="text-sm font-medium">Price</div>
        <input type="number" className="mt-1 w-full rounded border px-3 py-2" value={price} onChange={(e) => setPrice(e.target.value)} />
      </label>
      <label className="block">
        <div className="text-sm font-medium">Category</div>
        <select className="mt-1 w-full rounded border px-3 py-2" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Select category</option>
          {categories.map((c, idx) => <option key={idx} value={typeof c === "string" ? c : c.slug ?? c.name}>{typeof c === "string" ? c : c.name ?? c.slug}</option>)}
        </select>
      </label>
      <label className="block">
        <div className="text-sm font-medium">Stock</div>
        <input type="number" className="mt-1 w-full rounded border px-3 py-2" value={stock} onChange={(e) => setStock(e.target.value)} />
      </label>

      {error && <div className="text-red-600 text-sm">Error: {error.message}</div>}

      <div className="mt-4 flex justify-end gap-2">
        <button className="rounded border px-4 py-2" onClick={onClose} disabled={submitting}>Cancel</button>
        <button className="rounded bg-indigo-600 px-4 py-2 text-white" onClick={submit} disabled={submitting || !title || !price || !category || !stock}>
          {submitting ? "Saving..." : isEdit ? "Save" : "Create"}
        </button>
      </div>
    </div>
  );
}

/* Products Table */
function ProductsTable() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 10;
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [category, setCategory] = useState("all");

  const queryKey = useMemo(() => ["products", page, limit, search || undefined, category], [page, limit, search, category]);

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey,
    queryFn: () => fetchProducts({ page, limit, q: search || undefined, category }),
    keepPreviousData: true,
  });

  const { data: categoriesData } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  const deleteMut = useMutation({
    mutationFn: (id) => deleteProductApi(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const openAdd = () => { setEditingProduct(null); setFormOpen(true); };
  const openEdit = (p) => { setEditingProduct(p); setFormOpen(true); };
  const closeForm = () => { setEditingProduct(null); setFormOpen(false); };

  const handleSearchKeyDown = (e) => { if (e.key === "Enter") { setSearch(searchInput.trim()); setPage(1); } };
  const handleSearchClick = () => { setSearch(searchInput.trim()); setPage(1); };

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (isError) return <div className="p-6 text-red-600">Error: {error.message}</div>;

  const products = data?.products ?? [];
  const total = data?.total ?? 0;
  const maxPage = Math.max(1, Math.ceil(total / limit));

  const renderCategory = (cat) => typeof cat === "string" ? cat : cat?.name ?? cat?.slug ?? "N/A";

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <aside className="w-48 p-4 border-r bg-gray-50 rounded">
        <h2 className="font-bold mb-4">Sidebar</h2>
        <ul className="space-y-2 text-sm">
          <li>Dashboard</li>
          <li>Products</li>
          <li>Settings</li>
        </ul>
      </aside>

      {/* Main Content */}
      <div className="flex-1 space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-2 items-center">
            <input
              placeholder="Search..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="rounded border px-3 py-2"
            />
            <button className="rounded bg-indigo-600 px-3 py-2 text-white" onClick={handleSearchClick}>Search</button>
            <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="rounded border px-3 py-2">
              <option value="all">All categories</option>
              {(categoriesData || []).map((c, idx) => <option key={idx} value={typeof c === "string" ? c : c.slug ?? c.name}>{typeof c === "string" ? c : c.name ?? c.slug}</option>)}
            </select>
          </div>

          <div className="flex gap-2">
            <button className="rounded bg-green-600 px-3 py-2 text-white" onClick={openAdd}>Add Product</button>
            <div className="text-sm self-center">{isFetching ? "Refreshing..." : `Total: ${total}`}</div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-md border bg-white">
          <table className="min-w-full table-auto">
            <thead>
              <tr className="text-left">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-3">{p.id}</td>
                  <td className="px-4 py-3">{p.title}</td>
                  <td className="px-4 py-3">${p.price}</td>
                  <td className="px-4 py-3">{renderCategory(p.category)}</td>
                  <td className="px-4 py-3 text-right">{p.stock ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button className="rounded border px-3 py-1 text-sm" onClick={() => openEdit(p)}>Edit</button>
                      <button className="rounded bg-red-600 px-3 py-1 text-sm text-white" onClick={() => { if(!confirm("Delete?")) return; deleteMut.mutate(p.id); }}>
                        {deleteMut.isLoading ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-sm">No products found</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <div className="text-sm">Showing {(page - 1) * limit + 1}-{Math.min(page * limit, total)} of {total}</div>
          <div className="flex gap-2">
            <button className="rounded border px-3 py-1" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</button>
            <button className="rounded border px-3 py-1" onClick={() => setPage(p => Math.min(maxPage, p + 1))} disabled={page >= maxPage}>Next</button>
          </div>
        </div>

        {/* Modal */}
        <Modal open={Boolean(formOpen)} onClose={closeForm} title={editingProduct ? `Edit #${editingProduct.id}` : "Add Product"}>
          <ProductForm initial={editingProduct} categories={categoriesData || []} onClose={closeForm} onSaved={() => qc.invalidateQueries({ queryKey: ["products"] })} />
        </Modal>
      </div>
    </div>
  );
}

/* App Root */
const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 p-6">
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Product Dashboard</h1>
              <p className="text-sm text-gray-600">React Query + DummyJSON — no toasts</p>
            </div>
          </header>
          <main>
            <ProductsTable />
          </main>
        </div>
      </div>
    </QueryClientProvider>
  );
}

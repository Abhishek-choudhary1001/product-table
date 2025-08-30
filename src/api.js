// src/api.js
const API_BASE = "https://dummyjson.com";

export async function fetchProducts(page = 1, limit = 10, category = "all", search = "") {
  let url = `${API_BASE}/products?limit=${limit}&skip=${(page - 1) * limit}`;
  if (category !== "all") url = `${API_BASE}/products/category/${category}?limit=${limit}&skip=${(page - 1) * limit}`;
  if (search) url = `${API_BASE}/products/search?q=${search}&limit=${limit}&skip=${(page - 1) * limit}`;
  
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${API_BASE}/products/categories`);
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json(); // returns an array of category objects [{slug, name, url}] or strings
}

export async function createProduct(data) {
  const res = await fetch(`${API_BASE}/products/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create product");
  return res.json();
}

export async function updateProduct(id, data) {
  const res = await fetch(`${API_BASE}/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update product");
  return res.json();
}

export async function deleteProduct(id) {
  const res = await fetch(`${API_BASE}/products/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete product");
  return res.json();
}

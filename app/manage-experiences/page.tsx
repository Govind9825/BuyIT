"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/header";

type Product = {
  _id?: string;
  id?: string;
  name: string;
  description: string;
  image: string;
  price: number;
  category?: string;
  stock?: number;
};

export default function ManageProductsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Product>({
    name: "",
    description: "",
    image: "",
    price: 0,
    category: "",
    stock: 100,
  });
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      // verify owner
      const me = await fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json());
      if (!me?.user || me.user.role !== "owner") {
        router.push("/sign-in");
        return;
      }
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = await res.json();
      if (data.success) setItems(data.data);
      setLoading(false);
    })();
  }, [router]);

  function resetForm() {
    setForm({ name: "", description: "", image: "", price: 0, category: "", stock: 100 });
    setEditingIdx(null);
  }

  async function save() {
    setError(null);
    const payload = { ...form };
    if (!payload.name || !payload.description || !payload.image || payload.price <= 0) {
      setError("Please fill all required fields");
      return;
    }

    const method = editingIdx === null ? "POST" : "PUT";
    const id = (form as any)._id || (form as any).id;
    const url = editingIdx === null ? "/api/products" : `/api/products/${id}`;
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Failed to save");
      return;
    }
    // refresh list
    const list = await fetch("/api/products", { cache: "no-store" }).then((r) => r.json());
    setItems(list.data || []);
    resetForm();
  }

  async function remove(idx: number) {
    const id = (items[idx] as any)._id || items[idx].id;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      const list = await fetch("/api/products", { cache: "no-store" }).then((r) => r.json());
      setItems(list.data || []);
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold mb-6">Manage Products</h1>
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white border rounded p-4 space-y-3">
              <input 
                placeholder="Product Name *" 
                className="w-full border rounded px-3 py-2" 
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} 
              />
              <input 
                placeholder="Image URL *" 
                className="w-full border rounded px-3 py-2" 
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })} 
              />
              <input 
                placeholder="Category (e.g., Electronics, Fashion)" 
                className="w-full border rounded px-3 py-2" 
                value={form.category || ""}
                onChange={(e) => setForm({ ...form, category: e.target.value })} 
              />
              <input 
                placeholder="Price *" 
                type="number" 
                min="0"
                className="w-full border rounded px-3 py-2" 
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} 
              />
              <input 
                placeholder="Stock Quantity" 
                type="number" 
                min="0"
                className="w-full border rounded px-3 py-2" 
                value={form.stock || 100}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} 
              />
              <textarea 
                placeholder="Description *" 
                rows={4}
                className="w-full border rounded px-3 py-2" 
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} 
              />
              <div className="flex gap-2">
                <button onClick={save} className="bg-black text-white px-4 py-2 rounded">
                  {editingIdx === null ? "Add Product" : "Save Changes"}
                </button>
                {editingIdx !== null && (
                  <button onClick={resetForm} className="px-4 py-2 border rounded">Cancel</button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.map((it, idx) => (
                <div key={idx} className="border rounded p-4 space-y-2">
                  <div className="font-semibold text-lg">{it.name}</div>
                  {it.category && (
                    <div className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded inline-block">
                      {it.category}
                    </div>
                  )}
                  <div className="text-sm text-gray-600">₹{it.price} {it.stock !== undefined && `• Stock: ${it.stock}`}</div>
                  <div className="text-sm line-clamp-2 text-gray-700">{it.description}</div>
                  <div className="flex gap-2 pt-2">
                    <button 
                      onClick={() => { 
                        setEditingIdx(idx); 
                        setForm({ 
                          name: it.name,
                          description: it.description,
                          image: it.image,
                          price: it.price,
                          category: it.category || "",
                          stock: it.stock || 100,
                          _id: (it as any)._id,
                          id: (it as any).id,
                        }); 
                      }} 
                      className="px-3 py-1 border rounded hover:bg-gray-50"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete "${it.name}"?`)) {
                          remove(idx);
                        }
                      }} 
                      className="px-3 py-1 border rounded text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

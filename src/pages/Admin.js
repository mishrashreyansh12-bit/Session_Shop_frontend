import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import API_BASE from '../utils/api';

const initialForm = {
  name: '',
  description: '',
  price: '',
  image: '',
  images: '',
  category: '',
  categories: '',
  subcategory: '',
  tags: '',
  stock: '',
  brand: '',
  sku: '',
  season: 'Shop',
  premium: false,
  featured: false,
  bestseller: false,
  newArrival: false,
};

const Admin = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  const backendUrl = `${API_BASE}/api/products`;

  useEffect(() => {
    if (user === null) {
      navigate('/login');
    } else if (user && user.role !== 'admin') {
      navigate('/');
    }
  }, [user, navigate]);

  const normalizeList = (value) =>
    String(value || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

  const resetForm = () => {
    setForm(initialForm);
    setSelectedId(null);
    setStatus(null);
    setError(null);
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(backendUrl);
      setProducts(data);
      setLoading(false);
    } catch (err) {
      setError('Unable to load products.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus(null);
    setError(null);

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price || 0),
      image: form.image || normalizeList(form.images)[0] || '',
      images: normalizeList(form.images),
      category: form.category,
      categories: normalizeList(form.categories),
      subcategory: form.subcategory,
      tags: normalizeList(form.tags),
      stock: Number(form.stock || 0),
      brand: form.brand,
      sku: form.sku,
      season: form.season || 'Shop',
      premium: form.premium === true,
      featured: form.featured === true,
      bestseller: form.bestseller === true,
      newArrival: form.newArrival === true,
    };

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      if (selectedId) {
        await axios.put(`${backendUrl}/${selectedId}`, payload, config);
        setStatus('Product updated successfully.');
      } else {
        await axios.post(backendUrl, payload, config);
        setStatus('Product added successfully.');
      }
      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please check the fields and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setSelectedId(product._id);
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      image: product.image || '',
      images: (product.images || []).join(', '),
      category: product.category || '',
      categories: (product.categories || []).join(', '),
      subcategory: product.subcategory || '',
      tags: (product.tags || []).join(', '),
      stock: product.stock || '',
      brand: product.brand || '',
      sku: product.sku || '',
      season: product.season || 'Shop',
      premium: product.premium || false,
      featured: product.featured || false,
      bestseller: product.bestseller || false,
      newArrival: product.newArrival || false,
    });
    setStatus(null);
    setError(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) {
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`${backendUrl}/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setStatus('Product deleted successfully.');
      if (selectedId === id) {
        resetForm();
      }
      await fetchProducts();
    } catch (err) {
      setError('Failed to delete product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-extrabold text-black dark:text-white mb-3">Admin Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl">
            Manage your product catalog from one place. Create, edit, delete, assign categories and tags, update stock, price, brand and SKU quickly.
          </p>
        </motion.div>

        <div className="grid gap-8 xl:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-gray-200 bg-white/90 p-8 shadow-sm dark:border-gray-800 dark:bg-slate-950/80">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-black dark:text-white">{selectedId ? 'Update Product' : 'Add New Product'}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Fill out product details and save into the database.</p>
                </div>
                {selectedId && (
                  <button
                    onClick={resetForm}
                    className="rounded-full border border-gray-300 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Product Name</span>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Brand</span>
                    <input
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Price</span>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Stock Quantity</span>
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Description</span>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={4}
                    className="mt-2 w-full rounded-3xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Main Image URL</span>
                    <input
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Image URLs (comma separated)</span>
                    <input
                      value={form.images}
                      onChange={(e) => setForm({ ...form, images: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Main Category <span className="text-red-500">*</span></span>
                    <input
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      placeholder="e.g. Skincare, Body Care"
                      required
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Categories (comma separated)</span>
                    <input
                      value={form.categories}
                      onChange={(e) => setForm({ ...form, categories: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Subcategory</span>
                    <input
                      value={form.subcategory}
                      onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Tags (comma separated)</span>
                    <input
                      value={form.tags}
                      onChange={(e) => setForm({ ...form, tags: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">SKU</span>
                    <input
                      value={form.sku}
                      onChange={(e) => setForm({ ...form, sku: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Season</span>
                    <input
                      value={form.season}
                      onChange={(e) => setForm({ ...form, season: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 dark:border-gray-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>
                </div>
 
                <div className="grid gap-4 grid-cols-2 sm:grid-cols-4 py-3 px-1 border-y border-gray-100 dark:border-gray-800">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.premium}
                      onChange={(e) => setForm({ ...form, premium: e.target.checked })}
                      className="w-4.5 h-4.5 rounded border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-black focus:ring-black accent-black"
                    />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Premium</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="w-4.5 h-4.5 rounded border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-black focus:ring-black accent-black"
                    />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Featured</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.bestseller}
                      onChange={(e) => setForm({ ...form, bestseller: e.target.checked })}
                      className="w-4.5 h-4.5 rounded border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-black focus:ring-black accent-black"
                    />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Bestseller</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.newArrival}
                      onChange={(e) => setForm({ ...form, newArrival: e.target.checked })}
                      className="w-4.5 h-4.5 rounded border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 text-black focus:ring-black accent-black"
                    />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">New Arrival</span>
                  </label>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1 text-sm text-gray-500 dark:text-gray-400">
                    {status && <p className="text-green-600 dark:text-green-400">{status}</p>}
                    {error && <p className="text-red-600 dark:text-red-400">{error}</p>}
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center rounded-full bg-black px-6 py-3 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-gray-100"
                  >
                    {selectedId ? 'Save Changes' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>

            <div className="rounded-3xl border border-gray-200 bg-white/90 p-8 shadow-sm dark:border-gray-800 dark:bg-slate-950/80">
              <h2 className="text-2xl font-bold text-black dark:text-white mb-4">Catalog Summary</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-gray-50 p-5 text-sm text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                  <p className="font-semibold mb-2">Total Products</p>
                  <p className="text-3xl font-bold">{products.length}</p>
                </div>
                <div className="rounded-2xl bg-gray-50 p-5 text-sm text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                  <p className="font-semibold mb-2">Featured Category</p>
                  <p>{products[0]?.category || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm dark:border-gray-800 dark:bg-slate-950/80">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-black dark:text-white">Products</h2>
              <span className="text-sm text-gray-500 dark:text-gray-400">{products.length} items</span>
            </div>

            {loading ? (
              <div className="text-sm text-gray-500 dark:text-gray-400">Loading products...</div>
            ) : products.length === 0 ? (
              <div className="text-sm text-gray-500 dark:text-gray-400">No products available.</div>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-black/10 dark:border-gray-800 dark:bg-slate-950"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="h-14 w-14 overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
                            <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <p className="text-lg font-semibold text-black dark:text-white">{product.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{product.category} / {product.subcategory || 'No subcategory'}</p>
                          </div>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2 text-sm text-gray-500 dark:text-gray-400">
                          <p>Price: ₹{product.price?.toLocaleString('en-IN')}</p>
                          <p>Stock: {product.stock ?? 'N/A'}</p>
                          <p>Brand: {product.brand || 'N/A'}</p>
                          <p>SKU: {product.sku || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="rounded-full border border-black bg-black px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-gray-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-gray-100"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product._id)}
                          className="rounded-full border border-red-400 bg-red-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-red-600 transition hover:bg-red-100 dark:border-red-600 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-900"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;

import { useEffect, useState } from 'react';
import api from '../api/axios';

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Home'];

export default function ProductForm({ editingProduct, onSuccess, onCancel }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [stock, setStock] = useState('10');
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setTitle(editingProduct.title || '');
      setDescription(editingProduct.description || '');
      setPrice(String(editingProduct.price ?? ''));
      setCategory(editingProduct.category || 'Electronics');
      setStock(String(editingProduct.stock ?? '0'));
      setImage(null);
    } else {
      setTitle('');
      setDescription('');
      setPrice('');
      setCategory('Electronics');
      setStock('10');
      setImage(null);
    }
  }, [editingProduct]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('category', category);
      formData.append('stock', stock);
      if (image) {
        formData.append('image', image);
      }

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, formData);
      } else {
        await api.post('/products', formData);
      }

      if (!editingProduct) {
        setTitle('');
        setDescription('');
        setPrice('');
        setStock('10');
        setImage(null);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-[#e5e7eb] bg-white p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-[#1f2937]">
          {editingProduct ? 'Edit Product' : 'Add New Product'}
        </h2>
        {editingProduct && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-medium text-gray-500 hover:underline"
          >
            Cancel Edit
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded border border-[#e5e7eb] px-3 py-1.5 text-sm focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded border border-[#e5e7eb] bg-white px-3 py-1.5 text-sm focus:border-[#2563eb] focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Price (₹)</label>
          <input
            type="number"
            min="0"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded border border-[#e5e7eb] px-3 py-1.5 text-sm focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Stock</label>
          <input
            type="number"
            min="0"
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full rounded border border-[#e5e7eb] px-3 py-1.5 text-sm focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-gray-600">Description</label>
          <textarea
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded border border-[#e5e7eb] px-3 py-1.5 text-sm focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-gray-600">
            Product Image {editingProduct ? '(optional)' : '(required)'}
          </label>
          <input
            type="file"
            accept="image/*"
            required={!editingProduct}
            onChange={(e) => setImage(e.target.files[0] || null)}
            className="block w-full text-sm text-gray-600 file:mr-3 file:rounded file:border file:border-[#e5e7eb] file:bg-gray-50 file:px-3 file:py-1 file:text-xs file:font-medium file:text-[#1f2937]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-4 rounded bg-[#2563eb] px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {submitting
          ? 'Saving...'
          : editingProduct
            ? 'Update Product'
            : 'Create Product'}
      </button>
    </form>
  );
}

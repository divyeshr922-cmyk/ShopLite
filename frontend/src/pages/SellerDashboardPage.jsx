import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ProductForm from '../components/ProductForm';

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

  const loadData = async () => {
    try {
      const [prodRes, orderRes] = await Promise.all([
        api.get('/products'),
        api.get('/orders/seller-orders'),
      ]);
      const mine = prodRes.data.filter(
        (p) => p.seller?._id === user.id || p.seller === user.id
      );
      setProducts(mine);
      setOrders(orderRes.data);
    } catch {
      // keep existing state on transient errors
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    loadData();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-[#1f2937]">Seller Dashboard</h1>

      <ProductForm
        editingProduct={editingProduct}
        onSuccess={() => {
          setEditingProduct(null);
          loadData();
        }}
        onCancel={() => setEditingProduct(null)}
      />

      <section>
        <h2 className="mb-3 text-lg font-semibold text-[#1f2937]">My Products</h2>
        <div className="overflow-x-auto rounded-lg border border-[#e5e7eb] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e5e7eb] bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {products.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                    No products listed yet.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id}>
                    <td className="px-4 py-3 font-medium text-[#1f2937]">{product.title}</td>
                    <td className="px-4 py-3 text-gray-600">{product.category}</td>
                    <td className="px-4 py-3">₹{product.price.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">{product.stock}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setEditingProduct(product)}
                        className="mr-3 text-xs font-medium text-[#2563eb] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-[#1f2937]">Orders for My Products</h2>
        <div className="overflow-x-auto rounded-lg border border-[#e5e7eb] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e5e7eb] bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Your Items</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const sellerItems = order.items.filter(
                    (item) => item.seller === user.id || item.seller?._id === user.id
                  );
                  return (
                    <tr key={order._id}>
                      <td className="px-4 py-3 font-medium">#{order._id.slice(-6)}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {order.user?.name || 'Customer'}
                      </td>
                      <td className="px-4 py-3">
                        {sellerItems
                          .map((i) => `${i.title} (×${i.quantity})`)
                          .join(', ')}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-[#2563eb]">
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

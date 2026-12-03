import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import ProductForm from '../components/ProductForm';

export default function AdminDashboardPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'products';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
  });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

  const loadAll = async () => {
    try {
      const [ordersRes, productsRes, usersRes] = await Promise.all([
        api.get('/orders/all'),
        api.get('/products'),
        api.get('/users'),
      ]);
      setOrders(ordersRes.data.orders || []);
      setStats(ordersRes.data.stats || {});
      setProducts(productsRes.data || []);
      setUsers(usersRes.data || []);
    } catch {
      // ignore transient errors
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['products', 'orders', 'users'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    loadAll();
  };

  const handleStatusChange = async (orderId, orderStatus) => {
    await api.put(`/orders/${orderId}/status`, { orderStatus });
    loadAll();
  };

  const handleRoleChange = async (userId, role) => {
    await api.put(`/users/${userId}/role`, { role });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-[#1f2937]">Admin Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#e5e7eb] bg-white p-4">
          <p className="text-xs font-medium text-gray-500">Total Revenue</p>
          <p className="mt-1 text-2xl font-bold text-[#1f2937]">
            ₹{(stats.totalRevenue || 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-lg border border-[#e5e7eb] bg-white p-4">
          <p className="text-xs font-medium text-gray-500">Total Orders</p>
          <p className="mt-1 text-2xl font-bold text-[#1f2937]">{stats.totalOrders || 0}</p>
        </div>
        <div className="rounded-lg border border-[#e5e7eb] bg-white p-4">
          <p className="text-xs font-medium text-gray-500">Total Products</p>
          <p className="mt-1 text-2xl font-bold text-[#1f2937]">{stats.totalProducts || 0}</p>
        </div>
        <div className="rounded-lg border border-[#e5e7eb] bg-white p-4">
          <p className="text-xs font-medium text-gray-500">Total Users</p>
          <p className="mt-1 text-2xl font-bold text-[#1f2937]">{stats.totalUsers || 0}</p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-[#e5e7eb]">
        {['products', 'orders', 'users'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`border-b-2 px-4 py-2 text-sm font-medium capitalize ${
              activeTab === tab
                ? 'border-[#2563eb] text-[#2563eb]'
                : 'border-transparent text-gray-500 hover:text-[#1f2937]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'products' && (
        <div className="space-y-6">
          <ProductForm
            editingProduct={editingProduct}
            onSuccess={() => {
              setEditingProduct(null);
              loadAll();
            }}
            onCancel={() => setEditingProduct(null)}
          />

          <div className="overflow-x-auto rounded-lg border border-[#e5e7eb] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e5e7eb] bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {products.map((product) => (
                  <tr key={product._id}>
                    <td className="px-4 py-3 font-medium text-[#1f2937]">{product.title}</td>
                    <td className="px-4 py-3 text-gray-600">{product.category}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {product.seller?.name || 'N/A'}
                    </td>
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
                        onClick={() => handleDeleteProduct(product._id)}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="overflow-x-auto rounded-lg border border-[#e5e7eb] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e5e7eb] bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="px-4 py-3 font-medium">#{order._id.slice(-6)}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {order.user?.name || 'User'} ({order.user?.email || ''})
                  </td>
                  <td className="px-4 py-3">₹{order.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {order.razorpayPaymentId}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className="rounded border border-[#e5e7eb] bg-white px-2.5 py-1 text-xs focus:border-[#2563eb] focus:outline-none"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="overflow-x-auto rounded-lg border border-[#e5e7eb] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e5e7eb] bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium text-[#1f2937]">{u.name}</td>
                  <td className="px-4 py-3 text-gray-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="rounded border border-[#e5e7eb] bg-white px-2.5 py-1 text-xs focus:border-[#2563eb] focus:outline-none"
                    >
                      <option value="user">user</option>
                      <option value="sales">sales</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

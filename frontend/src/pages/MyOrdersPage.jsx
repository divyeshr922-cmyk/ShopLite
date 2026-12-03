import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="py-12 text-center text-sm text-gray-500">Loading orders...</p>;
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-[#1f2937]">My Orders</h1>

      {orders.length === 0 ? (
        <div className="rounded-lg border border-[#e5e7eb] bg-white p-8 text-center text-sm text-gray-500">
          You have not placed any orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-lg border border-[#e5e7eb] bg-white p-5"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e7eb] pb-3 text-sm">
                <div>
                  <span className="font-medium text-[#1f2937]">Order #{order._id.slice(-6)}</span>
                  <span className="ml-3 text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">
                    Payment ID: {order.razorpayPaymentId}
                  </span>
                  <span className="rounded bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-[#2563eb]">
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-gray-700">
                    <span>
                      {item.title} × {item.quantity}
                    </span>
                    <span>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex justify-between border-t border-[#e5e7eb] pt-3 text-sm font-semibold text-[#1f2937]">
                <span>Total Paid</span>
                <span>₹{order.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

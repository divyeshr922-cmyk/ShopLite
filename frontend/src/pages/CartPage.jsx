import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CartPage() {
  const { cartItems, updateCartQty, removeFromCart, clearCartState } = useShop();
  const { user } = useAuth();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const handleCheckout = async () => {
    setError('');
    setPaying(true);

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Failed to load Razorpay checkout script');
        setPaying(false);
        return;
      }

      const { data: orderData } = await api.post('/orders/create-razorpay-order');

      const options = {
        key: orderData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'ShopLite',
        description: 'Order Payment',
        order_id: orderData.orderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        modal: {
          ondismiss: () => console.log('Checkout closed by user'),
        },
        handler: async (response) => {
          try {
            await api.post('/orders/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearCartState();
            navigate('/orders');
          } catch (err) {
            setError(err.response?.data?.message || 'Payment verification failed');
          }
        },
        theme: {
          color: '#2563eb',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', (response) => {
        alert(response.error.description);
      });
      razorpay.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not initiate payment');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-[#1f2937]">Shopping Cart</h1>

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="rounded-lg border border-[#e5e7eb] bg-white p-8 text-center">
          <p className="mb-3 text-sm text-gray-500">Your cart is empty.</p>
          <Link to="/" className="text-sm font-medium text-[#2563eb] hover:underline">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {cartItems.map(({ product, quantity }) => (
              <div
                key={product._id}
                className="flex items-center justify-between gap-4 rounded-lg border border-[#e5e7eb] bg-white p-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="h-16 w-16 rounded object-cover"
                  />
                  <div>
                    <h2 className="text-sm font-semibold text-[#1f2937]">{product.title}</h2>
                    <p className="text-sm text-gray-600">
                      ₹{product.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded border border-[#e5e7eb]">
                    <button
                      onClick={() => updateCartQty(product._id, quantity - 1)}
                      className="px-2 py-1 text-gray-600 hover:bg-gray-50"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-sm font-medium">{quantity}</span>
                    <button
                      onClick={() => updateCartQty(product._id, quantity + 1)}
                      className="px-2 py-1 text-gray-600 hover:bg-gray-50"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(product._id)}
                    aria-label="Remove item"
                    className="rounded p-1.5 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-lg border border-[#e5e7eb] bg-white p-5">
            <h2 className="mb-4 text-base font-semibold text-[#1f2937]">Order Summary</h2>
            <div className="mb-4 flex justify-between border-b border-[#e5e7eb] pb-3 text-sm">
              <span className="text-gray-600">Total</span>
              <span className="text-lg font-bold text-[#1f2937]">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={paying}
              className="w-full rounded bg-[#2563eb] py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {paying ? 'Processing...' : 'Pay with Razorpay'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useShop();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardLink =
    user?.role === 'admin'
      ? { to: '/admin', label: 'Admin Dashboard' }
      : user?.role === 'sales'
        ? { to: '/seller', label: 'Seller Dashboard' }
        : { to: '/orders', label: 'My Orders' };

  const addProductPath = user?.role === 'admin' ? '/admin?tab=products' : '/seller';

  return (
    <header className="border-b border-[#e5e7eb] bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link to="/" className="text-xl font-bold tracking-tight text-[#1f2937]">
          ShopLite
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium text-[#1f2937]">
          <Link to="/" className="hover:text-[#2563eb]">
            Home
          </Link>

          <Link to="/wishlist" className="flex items-center gap-1 hover:text-[#2563eb]">
            <Heart className="h-4 w-4" />
            <span>Wishlist</span>
          </Link>

          <Link to="/cart" className="relative flex items-center gap-1 hover:text-[#2563eb]">
            <ShoppingCart className="h-4 w-4" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span
                key={cartCount}
                className="ml-0.5 rounded-full bg-[#2563eb] px-1.5 py-0.5 text-xs font-semibold text-white transition-transform duration-150 animate-bounce"
                style={{ animationIterationCount: 1, animationDuration: '300ms' }}
              >
                {cartCount}
              </span>
            )}
          </Link>

          {user && (user.role === 'admin' || user.role === 'sales') && (
            <Link
              to={addProductPath}
              className="rounded border border-[#2563eb] px-2.5 py-1 text-xs font-semibold text-[#2563eb] hover:bg-blue-50"
            >
              + Add Product
            </Link>
          )}

          {user ? (
            <>
              <Link to={dashboardLink.to} className="hover:text-[#2563eb]">
                {dashboardLink.label}
              </Link>
              <button
                onClick={handleLogout}
                className="rounded border border-[#e5e7eb] px-3 py-1 text-sm hover:bg-gray-50"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded bg-[#2563eb] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

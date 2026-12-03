import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'sales') navigate('/seller');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password@123');
    setError('');
  };

  return (
    <div className="mx-auto mt-12 max-w-md rounded-lg border border-[#e5e7eb] bg-white p-6">
      <h1 className="mb-1 text-2xl font-semibold text-[#1f2937]">Sign in</h1>
      <p className="mb-6 text-sm text-gray-500">Welcome back to ShopLite</p>

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-[#1f2937]">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded border border-[#e5e7eb] px-3 py-2 text-sm focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1f2937]">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded border border-[#e5e7eb] px-3 py-2 text-sm focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-[#2563eb] py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <div className="mt-6 border-t border-[#e5e7eb] pt-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
          Quick-fill Demo Accounts
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => fillDemo('user@example.com')}
            className="rounded border border-[#e5e7eb] px-2 py-1.5 text-xs font-medium text-[#1f2937] hover:bg-gray-50"
          >
            User
          </button>
          <button
            type="button"
            onClick={() => fillDemo('sales@example.com')}
            className="rounded border border-[#e5e7eb] px-2 py-1.5 text-xs font-medium text-[#1f2937] hover:bg-gray-50"
          >
            Sales
          </button>
          <button
            type="button"
            onClick={() => fillDemo('admin@example.com')}
            className="rounded border border-[#e5e7eb] px-2 py-1.5 text-xs font-medium text-[#1f2937] hover:bg-gray-50"
          >
            Admin
          </button>
        </div>
      </div>

      <p className="mt-5 text-center text-sm text-gray-600">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-medium text-[#2563eb] hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Accessories', 'Home'];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [addingId, setAddingId] = useState(null);
  const [addedId, setAddedId] = useState(null);

  const { user } = useAuth();
  const { wishlist, addToCart, toggleWishlist } = useShop();
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;

      const { data } = await api.get('/products', { params });
      setProducts(data);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    api.get('/products').then((res) => setProducts(res.data)).catch(() => {});
  };

  const isWishlisted = (productId) => wishlist.some((item) => item._id === productId);

  const handleAddToCart = async (productId) => {
    if (!user) return navigate('/login');
    setAddingId(productId);
    try {
      await addToCart(productId);
      setAddedId(productId);
      setTimeout(() => {
        setAddedId((prev) => (prev === productId ? null : prev));
      }, 1200);
    } finally {
      setAddingId(null);
    }
  };

  const handleToggleWishlist = async (productId) => {
    if (!user) return navigate('/login');
    await toggleWishlist(productId);
  };

  return (
    <div>
      <form
        onSubmit={handleFilterSubmit}
        className="mb-6 flex flex-wrap items-end gap-3 rounded-lg border border-[#e5e7eb] bg-white p-4"
      >
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-medium text-gray-600">Search</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded border border-[#e5e7eb] px-3 py-1.5 text-sm focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        <div className="w-40">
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

        <div className="w-28">
          <label className="mb-1 block text-xs font-medium text-gray-600">Min Price</label>
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="₹0"
            className="w-full rounded border border-[#e5e7eb] px-3 py-1.5 text-sm focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        <div className="w-28">
          <label className="mb-1 block text-xs font-medium text-gray-600">Max Price</label>
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="₹10000"
            className="w-full rounded border border-[#e5e7eb] px-3 py-1.5 text-sm focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded bg-[#2563eb] px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded border border-[#e5e7eb] px-3 py-1.5 text-sm text-[#1f2937] hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </form>

      {loading ? (
        <p className="py-12 text-center text-sm text-gray-500">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-500">No products match your filters.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const liked = isWishlisted(product._id);
            return (
              <div
                key={product._id}
                className="flex flex-col overflow-hidden rounded-lg border border-[#e5e7eb] bg-white"
              >
                <div className="relative aspect-[4/3] bg-gray-100">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="h-full w-full object-cover"
                  />
                  <button
                    onClick={() => handleToggleWishlist(product._id)}
                    aria-label="Toggle wishlist"
                    className="absolute right-2.5 top-2.5 rounded-full border border-[#e5e7eb] bg-white p-1.5 text-gray-600 hover:text-red-500"
                  >
                    <Heart
                      className={`h-4 w-4 ${liked ? 'fill-red-500 text-red-500' : ''}`}
                    />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <span className="mb-1 text-xs font-medium text-gray-500">
                    {product.category}
                  </span>
                  <h2 className="mb-1 line-clamp-1 text-sm font-semibold text-[#1f2937]">
                    {product.title}
                  </h2>
                  <p className="mb-3 line-clamp-2 text-xs text-gray-500">
                    {product.description}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="text-base font-bold text-[#1f2937]">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => handleAddToCart(product._id)}
                      disabled={product.stock === 0 || addingId === product._id}
                      className={`rounded px-3 py-1.5 text-xs font-medium text-white transition-all duration-150 active:scale-95 ${
                        product.stock === 0
                          ? 'bg-gray-300'
                          : addedId === product._id
                            ? 'bg-green-600'
                            : 'bg-[#2563eb] hover:bg-blue-700'
                      }`}
                    >
                      {product.stock === 0
                        ? 'Out of Stock'
                        : addingId === product._id
                          ? 'Adding...'
                          : addedId === product._id
                            ? 'Added ✓'
                            : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

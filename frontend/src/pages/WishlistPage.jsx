import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function WishlistPage() {
  const { wishlist, addToCart, toggleWishlist } = useShop();

  const handleMoveToCart = async (productId) => {
    await addToCart(productId);
    await toggleWishlist(productId);
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-[#1f2937]">My Wishlist</h1>

      {wishlist.length === 0 ? (
        <div className="rounded-lg border border-[#e5e7eb] bg-white p-8 text-center">
          <p className="mb-3 text-sm text-gray-500">Your wishlist is empty.</p>
          <Link to="/" className="text-sm font-medium text-[#2563eb] hover:underline">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((product) => (
            <div
              key={product._id}
              className="flex flex-col overflow-hidden rounded-lg border border-[#e5e7eb] bg-white"
            >
              <img
                src={product.imageUrl}
                alt={product.title}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-4">
                <span className="text-xs text-gray-500">{product.category}</span>
                <h2 className="mb-1 text-sm font-semibold text-[#1f2937]">{product.title}</h2>
                <p className="mb-4 text-base font-bold text-[#1f2937]">
                  ₹{product.price.toLocaleString('en-IN')}
                </p>

                <div className="mt-auto flex items-center gap-2">
                  <button
                    onClick={() => handleMoveToCart(product._id)}
                    className="flex-1 rounded bg-[#2563eb] py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    Move to Cart
                  </button>
                  <button
                    onClick={() => toggleWishlist(product._id)}
                    aria-label="Remove from wishlist"
                    className="rounded border border-[#e5e7eb] p-1.5 text-gray-500 hover:bg-gray-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

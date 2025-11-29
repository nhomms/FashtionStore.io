import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/useStore'

export default function Wishlist(){
  const { wishlist, removeFromWishlist, addToCart } = useStore()

  if (!wishlist || wishlist.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <h2 className="text-xl font-semibold mb-4">Wishlist</h2>
          <div className="text-sm text-gray-500 mb-4">Your wishlist is empty.</div>
          <Link to="/products" className="btn-primary inline-block">Browse Products</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Wishlist</h2>
        <div className="space-y-4">
          {wishlist.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded">
              <div className="flex items-center gap-4">
                <Link
                  to={`/product/${item.id}`}
                  className="w-16 h-16 bg-gray-100 rounded overflow-hidden flex-shrink-0"
                >
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                      No Image
                    </div>
                  )}
                </Link>
                <div>
                  <Link to={`/product/${item.id}`} className="font-medium hover:underline">
                    {item.name}
                  </Link>
                  <div className="text-sm text-gray-500">
                    {item.color && <span>Color: {item.color}</span>}
                    {item.size && <span className="ml-2">Size: {item.size}</span>}
                  </div>
                  <div className="font-semibold mt-1">${item.price}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => addToCart({ ...item, quantity: item.quantity || 1 })}
                  className="px-3 py-1 text-sm border rounded hover:bg-gray-50"
                >
                  Add to Cart
                </button>
                <button
                  onClick={() => removeFromWishlist(index)}
                  className="px-3 py-1 text-sm text-red-600 border border-red-200 rounded hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

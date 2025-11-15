import { Link } from 'react-router-dom'
import { useEffect } from 'react'

export default function ProductCard({ product }) {
  useEffect(() => {
    // Debug: log product data to help diagnose missing images
    console.debug('ProductCard product:', product)
  }, [product])
  // Choose the most appropriate image source available
  const src =
    product?.primary_image ||
    product?.primary_image_url ||
    product?.image_url ||
    product?.image ||
    product?.images?.[0]?.image_url ||
    product?.images?.[0]?.image ||
    null

  return (
    // <Link to={`/product/${product.slug}`} className="group">
      <Link to={`/product/${product.id}`} className="group">
      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
        {src ? (
          <img
            src={src}
            alt={product?.name || 'Product image'}
            onError={(e) => {
              // If image fails to load, log and show a placeholder
              console.error('Product image failed to load:', src)
              e.target.onerror = null
              e.target.src = 'https://placehold.co/600x600/cccccc/666666?text=No+Image'
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No Image
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          {product.is_new && (
            <span className="text-xs bg-black text-white px-2 py-1 rounded">NEW</span>
          )}
          {product.is_featured && (
            <span className="text-xs bg-gray-200 text-black px-2 py-1 rounded">FEATURED</span>
          )}
        </div>

        <h3 className="font-medium text-gray-900 group-hover:underline">
          {product.name}
        </h3>

        <p className="text-sm text-gray-600">{product.category?.name}</p>

        <div className="flex items-center justify-between">
          <p className="text-lg font-bold">${product.price}</p>
          {!product.is_in_stock && (
            <span className="text-xs text-red-600">Out of Stock</span>
          )}
        </div>
      </div>
    </Link>
  )
}
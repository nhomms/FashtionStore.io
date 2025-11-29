import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useStore } from '../store/useStore'
import { ShoppingCart, Heart, Truck, Shield, RefreshCw } from 'lucide-react'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart, addToWishlist, wishlist } = useStore()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [addedToCart, setAddedToCart] = useState(false)
  const [error, setError] = useState(null)
  const [wishlistAdded, setWishlistAdded] = useState(false)
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    if (id) {
      fetchProduct(id)
    }
  }, [id])

  const fetchProduct = async (productId) => {
    try {
      setLoading(true)
      setError(null)

      const response = await api.get(`/products/${productId}/`)
      setProduct(response.data)

      // Set default selections
      if (response.data.colors?.length > 0) {
        setSelectedColor(response.data.colors[0])
      }
      if (response.data.sizes?.length > 0) {
        setSelectedSize(response.data.sizes[0].size)
      }
    } catch (error) {
      console.error('Error fetching product:', error)
      setError('Failed to load product details')
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (!product) return

    if (!selectedSize && product.sizes?.length > 0) {
      setValidationError('Please select a size before adding to cart.')
      return
    }

    // Frontend stock check: prevent adding more than available for this size
    if (product.sizes && product.sizes.length > 0 && selectedSize) {
      const sizeEntry = product.sizes.find((s) => s.size === selectedSize)
      if (sizeEntry && typeof sizeEntry.stock === 'number') {
        if (quantity > sizeEntry.stock) {
          setValidationError(`Only ${sizeEntry.stock} item(s) available for size ${selectedSize}.`)
          return
        }
      }
    }

    addToCart({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.images[0]?.image || product.primary_image,
      size: selectedSize,
      color: selectedColor?.name || '',
      quantity: quantity
    })

    setValidationError('')
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const handleToggleWishlist = () => {
    if (!product) return

    const entry = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.images?.[0]?.image || product.primary_image,
      size: selectedSize,
      color: selectedColor?.name || '',
      quantity: 1,
    }

    addToWishlist(entry)
    setWishlistAdded(true)
    setTimeout(() => setWishlistAdded(false), 1500)
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Error</h2>
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={() => navigate('/products')}
          className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800"
        >
          Back to Products
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="aspect-square bg-gray-200 rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded w-1/4"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Product not found</h2>
        <button
          onClick={() => navigate('/products')}
          className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800"
        >
          Back to Products
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Images Section */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
            {(() => {
              // Select best available src for main image
              const src =
                product?.images?.[selectedImage]?.image_url ||
                product?.images?.[selectedImage]?.image ||
                product?.primary_image_url ||
                product?.primary_image ||
                product?.image_url ||
                product?.image ||
                product?.images?.[0]?.image_url ||
                product?.images?.[0]?.image ||
                null

              if (src) {
                return (
                  <img
                    src={src}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      console.error('Product detail image failed to load:', src)
                      e.target.onerror = null
                      e.target.src = 'https://placehold.co/800x800/eeeeee/666666?text=No+Image+Available'
                    }}
                  />
                )
              }

              return (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No Image Available
                </div>
              )
            })()}
          </div>

          {/* Thumbnail Images */}
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 ${
                    selectedImage === index ? 'border-black' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={image.image_url || image.image}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      console.error('Product thumbnail failed to load:', image.image_url || image.image)
                      e.target.onerror = null
                      e.target.src = 'https://placehold.co/200x200/eeeeee/666666?text=No+Image'
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info Section */}
        <div className="space-y-6">
          {/* Title and Price */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              {product.is_new && (
                <span className="text-xs bg-black text-white px-2 py-1 rounded">NEW</span>
              )}
              {product.is_featured && (
                <span className="text-xs bg-yellow-400 text-black px-2 py-1 rounded">FEATURED</span>
              )}
            </div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <p className="text-gray-600 mb-4">{product.category_name}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">${product.price}</span>
              {!product.is_in_stock && (
                <span className="text-red-600 text-sm">Out of Stock</span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="border-t pt-6">
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-gray-600">{product.description}</p>
          </div>

          {/* Color Selection */}
          {product.colors && product.colors.length > 0 ? (
            <div>
              <h3 className="font-semibold mb-3">
                Color: {selectedColor?.name}
              </h3>
              <div className="flex gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setSelectedColor(color)}
                    className={`w-12 h-12 rounded-full border-2 ${
                      selectedColor?.id === color.id
                        ? 'border-black'
                        : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color.hex_code }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div>
              <h3 className="font-semibold mb-3">Color</h3>
              <p className="text-gray-600">Standard Color</p>
            </div>
          )}

          {/* Size Selection */}
          {product.sizes && product.sizes.length > 0 ? (
            <div>
              <h3 className="font-semibold mb-3">Select Size</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size.id}
                    onClick={() => setSelectedSize(size.size)}
                    className={`flex flex-col items-center justify-center py-2 border rounded text-sm ${
                      selectedSize === size.size
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-black border-gray-300 hover:border-black'
                    }`}
                  >
                    <span className="font-semibold">{size.size}</span>
                    {typeof size.stock === 'number' && (
                      <span className="text-xs md:text-sm text-gray-600">
                        Stock: {size.stock}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {validationError && (
                <p className="mt-2 text-sm text-red-600">{validationError}</p>
              )}
            </div>
          ) : (
            <div>
              <h3 className="font-semibold mb-3">Size</h3>
              <p className="text-gray-600">One Size</p>
            </div>
          )}

          {/* Quantity */}
          <div>
            <h3 className="font-semibold mb-3">Quantity</h3>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 border rounded hover:bg-gray-100"
              >
                -
              </button>
              <span className="text-xl font-semibold w-12 text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 border rounded hover:bg-gray-100"
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleAddToCart}
              disabled={!product.is_in_stock}
              className={`flex-1 flex items-center justify-center gap-2 py-4 rounded ${
                addedToCart
                  ? 'bg-green-600 text-white'
                  : product.is_in_stock
                  ? 'bg-black text-white hover:bg-gray-800'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
            </button>
            <button
              type="button"
              onClick={handleToggleWishlist}
              className={`w-14 h-14 border rounded flex items-center justify-center transition-colors ${
                wishlistAdded ? 'border-red-500 text-red-500' : 'border-gray-300 hover:border-black'
              }`}
            >
              <Heart className="w-5 h-5" />
            </button>
          </div>

          {/* Features */}
          <div className="border-t pt-6 space-y-4">
            <div className="flex items-center gap-3">
              <Truck className="w-5 h-5" />
              <div>
                <p className="font-semibold">Free Shipping</p>
                <p className="text-sm text-gray-600">On orders over $50</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RefreshCw className="w-5 h-5" />
              <div>
                <p className="font-semibold">Easy Returns</p>
                <p className="text-sm text-gray-600">30 day return policy</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5" />
              <div>
                <p className="font-semibold">Secure Payment</p>
                <p className="text-sm text-gray-600">100% secure transactions</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
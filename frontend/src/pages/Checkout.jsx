import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { api } from '../services/api'
import { Lock, Package, CheckCircle } from 'lucide-react'

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, clearCart, user } = useStore()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const [formData, setFormData] = useState({
    email: user?.email || '',
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'United States'
  })

  const [addresses, setAddresses] = useState([])
  const [useSavedAddress, setUseSavedAddress] = useState(true)
  const [selectedAddressId, setSelectedAddressId] = useState('')

  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const shipping = subtotal > 50 ? 0 : 5.99
  const tax = subtotal * 0.1
  const total = subtotal + shipping + tax

  // Redirect if cart is empty
  if (cart.length === 0 && !orderSuccess) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Package className="w-24 h-24 mx-auto text-gray-300 mb-6" />
        <h2 className="text-3xl font-bold mb-4">Your cart is empty</h2>
        <p className="text-gray-600 mb-8">Add items to your cart before checking out</p>
        <Link to="/products" className="btn-primary inline-block">
          Continue Shopping
        </Link>
      </div>
    )
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  useEffect(() => {
    const loadAddresses = async () => {
      try {
        if (!user || !useSavedAddress) return
        const res = await api.get('/api/addresses/')
        const data = res.data
        // Normalize to array: support plain array, paginated {results}, or wrapped {data}
        if (Array.isArray(data)) {
          setAddresses(data)
        } else if (Array.isArray(data?.results)) {
          setAddresses(data.results)
        } else if (Array.isArray(data?.data)) {
          setAddresses(data.data)
        } else {
          setAddresses([])
        }
      } catch (e) {
        // ignore silently in checkout
      }
    }
    loadAddresses()
  }, [user, useSavedAddress])

  const applySelectedAddress = () => {
    const addr = addresses.find(a => String(a.id) === String(selectedAddressId))
    if (!addr) return
    setFormData(s => ({
      ...s,
      first_name: addr.full_name?.split(' ')[0] || s.first_name,
      last_name: addr.full_name?.split(' ').slice(1).join(' ') || s.last_name,
      phone: addr.phone || s.phone,
      address: [addr.line1, addr.line2].filter(Boolean).join(', '),
      city: addr.city,
      state: addr.state_province,
      postal_code: addr.postcode,
      country: addr.country
    }))
  }

  const validateStep1 = () => {
    if (!formData.email || !formData.first_name || !formData.last_name ||
        !formData.phone || !formData.address || !formData.city ||
        !formData.state || !formData.postal_code) {
      setError('Please fill in all required fields')
      return false
    }
    return true
  }

  const validateStep2 = () => {
    // Cash on Delivery doesn't require card details
    return true
  }

  const handleNextStep = () => {
    if (step === 1 && validateStep1()) {
      setStep(2)
      setError('')
    }
  }

  const handleSubmitOrder = async (e) => {
    e.preventDefault()

    if (!validateStep2()) return

    if (!user) {
      setError('Please login to complete your order')
      return
    }

    setLoading(true)
    setError('')

    try {
      const orderData = {
        ...formData,
        items: cart.map(item => ({
          product_id: item.id,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          price: item.price
        }))
      }

      const response = await api.post('/api/orders/', orderData)

      setOrderSuccess(true)
      setOrderId(response.data.id)
      clearCart()

      // Scroll to top
      window.scrollTo(0, 0)
    } catch (err) {
      console.error('Order error:', err)
      setError(
        err.response?.data?.error ||
        'Failed to place order. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Order Success Screen
  if (orderSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <CheckCircle className="w-24 h-24 mx-auto text-green-600 mb-6" />
        <h1 className="text-4xl font-bold mb-4">Order Confirmed!</h1>
        <p className="text-xl text-gray-600 mb-8">
          Thank you for your purchase. Your order #{orderId} has been placed successfully.
        </p>
        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <p className="text-gray-600 mb-4">
            We've sent a confirmation email to <strong>{formData.email}</strong>
          </p>
          <p className="text-gray-600">
            You can track your order status in your account dashboard.
          </p>
        </div>
        <div className="flex gap-4 justify-center">
          <Link to="/" className="btn-primary">
            Continue Shopping
          </Link>
          <Link to="/orders" className="btn-secondary">
            View Orders
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-12">
        <div className="flex items-center">
          <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
            step >= 1 ? 'bg-black text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            1
          </div>
          <span className={`ml-2 font-medium ${step >= 1 ? 'text-black' : 'text-gray-400'}`}>
            Shipping
          </span>
        </div>

        <div className={`w-24 h-1 mx-4 ${step >= 2 ? 'bg-black' : 'bg-gray-200'}`}></div>

        <div className="flex items-center">
          <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
            step >= 2 ? 'bg-black text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            2
          </div>
          <span className={`ml-2 font-medium ${step >= 2 ? 'text-black' : 'text-gray-400'}`}>
            Payment
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-2">
          {error && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {!user && (
            <div className="bg-blue-50 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-6">
              <Link to="/login" className="font-semibold hover:underline">
                Login
              </Link> to complete your order or continue as guest
            </div>
          )}

          {/* Step 1: Shipping Information */}
          {step === 1 && (
            <div className="bg-white border rounded-lg p-6">
              <h2 className="text-xl font-bold mb-6">Shipping Information</h2>

              {user && (
                <div className="mb-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={useSavedAddress} onChange={(e)=>setUseSavedAddress(e.target.checked)} />
                      Use saved address
                    </label>
                    {useSavedAddress && addresses.length > 0 && (
                      <button type="button" onClick={applySelectedAddress} className="text-sm underline">Apply to form</button>
                    )}
                  </div>
                  {useSavedAddress && Array.isArray(addresses) && addresses.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <select className="border rounded px-3 py-2" value={selectedAddressId} onChange={(e)=>setSelectedAddressId(e.target.value)}>
                        <option value="">Select an address</option>
                        {addresses.map(addr => (
                          <option key={addr.id} value={addr.id}>{addr.full_name} — {addr.line1}, {addr.city}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <form className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      name="first_name"
                      required
                      value={formData.first_name}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      name="last_name"
                      required
                      value={formData.last_name}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State *
                    </label>
                    <input
                      type="text"
                      name="state"
                      required
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      name="postal_code"
                      required
                      value={formData.postal_code}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Country *
                    </label>
                    <input
                      type="text"
                      name="country"
                      required
                      value={formData.country}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="w-full btn-primary mt-6"
                >
                  Continue to Payment
                </button>
              </form>
            </div>
          )}

          {/* Step 2: Payment Information (Cash on Delivery) */}
          {step === 2 && (
            <div className="bg-white border rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Payment</h2>
                <button
                  onClick={() => setStep(1)}
                  className="text-sm text-gray-600 hover:text-black"
                >
                  ← Back to Shipping
                </button>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <div className="font-medium">Cash on Delivery</div>
                    <div className="text-sm text-gray-600">Pay with cash upon delivery to your address. No card details required.</div>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmitOrder} className="space-y-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Placing Order...' : `Place Order - $${total.toFixed(2)}`}
                </button>
                <p className="text-xs text-center text-gray-600">
                  By placing your order, you agree to our Terms of Service and Privacy Policy
                </p>
              </form>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-gray-50 rounded-lg p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>

            <div className="space-y-4 mb-6">
              {cart.map((item, index) => (
                <div key={index} className="flex gap-3">
                  <div className="w-16 h-16 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-gray-600">
                      {item.size} {item.color && `• ${item.color}`}
                    </p>
                    <p className="text-sm">
                      Qty: {item.quantity} × ${item.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="font-semibold">
                  {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax</span>
                <span className="font-semibold">${tax.toFixed(2)}</span>
              </div>
              <div className="border-t pt-3 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
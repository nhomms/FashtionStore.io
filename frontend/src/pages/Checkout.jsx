import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { api } from '../services/api'
import { CreditCard, Lock, Package, CheckCircle } from 'lucide-react'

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

  const [paymentData, setPaymentData] = useState({
    card_number: '',
    card_name: '',
    expiry: '',
    cvv: ''
  })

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

  const handlePaymentChange = (e) => {
    let value = e.target.value

    // Format card number
    if (e.target.name === 'card_number') {
      value = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim()
      if (value.length > 19) return
    }

    // Format expiry
    if (e.target.name === 'expiry') {
      value = value.replace(/\D/g, '')
      if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4)
      }
      if (value.length > 5) return
    }

    // Format CVV
    if (e.target.name === 'cvv') {
      value = value.replace(/\D/g, '').slice(0, 3)
    }

    setPaymentData({
      ...paymentData,
      [e.target.name]: value
    })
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
    if (!paymentData.card_number || !paymentData.card_name ||
        !paymentData.expiry || !paymentData.cvv) {
      setError('Please fill in all payment details')
      return false
    }
    if (paymentData.card_number.replace(/\s/g, '').length !== 16) {
      setError('Invalid card number')
      return false
    }
    if (paymentData.cvv.length !== 3) {
      setError('Invalid CVV')
      return false
    }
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

      const response = await api.post('/orders/', orderData)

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

          {/* Step 2: Payment Information */}
          {step === 2 && (
            <div className="bg-white border rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Payment Information</h2>
                <button
                  onClick={() => setStep(1)}
                  className="text-sm text-gray-600 hover:text-black"
                >
                  ← Back to Shipping
                </button>
              </div>

              <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-4 mb-6">
                <Lock className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-600">
                  Your payment information is secure and encrypted
                </span>
              </div>

              <form onSubmit={handleSubmitOrder} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Card Number *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="card_number"
                      required
                      placeholder="1234 5678 9012 3456"
                      value={paymentData.card_number}
                      onChange={handlePaymentChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                    />
                    <CreditCard className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cardholder Name *
                  </label>
                  <input
                    type="text"
                    name="card_name"
                    required
                    placeholder="John Doe"
                    value={paymentData.card_name}
                    onChange={handlePaymentChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Expiry Date *
                    </label>
                    <input
                      type="text"
                      name="expiry"
                      required
                      placeholder="MM/YY"
                      value={paymentData.expiry}
                      onChange={handlePaymentChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CVV *
                    </label>
                    <input
                      type="text"
                      name="cvv"
                      required
                      placeholder="123"
                      value={paymentData.cvv}
                      onChange={handlePaymentChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : `Place Order - $${total.toFixed(2)}`}
                </button>

                <p className="text-xs text-center text-gray-600 mt-4">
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
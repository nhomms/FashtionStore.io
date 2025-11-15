import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useStore } from '../store/useStore'

export default function Login() {
  const navigate = useNavigate()
  const { setUser } = useStore()

  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // 1. Attempt login (Get Access and Refresh Tokens)
      const response = await api.post('/api/auth/token/', formData)

      // Store tokens
      const accessToken = response.data.access;
      const refreshToken = response.data.refresh;

      localStorage.setItem('authToken', accessToken)
      localStorage.setItem('refresh', refreshToken)

      // --- CRITICAL FIX START ---
      // Manually set the Authorization header on the API instance right now.
      // This is crucial for the very next API call (/api/profile/) to succeed
      // before the application has time to fully reload or reinitialize the API service.
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      // --- CRITICAL FIX END ---

      // 2. Get user profile (This request is now successfully authenticated)
      const profileResponse = await api.get('/api/profile/')
      const userProfile = profileResponse.data
      setUser(userProfile)

      // 3. Conditional Redirection for Admins and Regular Users
      if (userProfile.is_staff || userProfile.is_superuser) {
        // If the user is an admin, navigate to the admin dashboard
        navigate('/admin')
      } else {
        // Otherwise, navigate to the standard home page
        navigate('/')
      }

    } catch (err) {
      // Clear tokens and Authorization header on any failure
      localStorage.removeItem('authToken');
      localStorage.removeItem('refresh');
      api.defaults.headers.common['Authorization'] = null;

      const errorDetail = err.response?.data?.detail || 'An unknown error occurred.';

      setError(
        errorDetail ||
        'Invalid username or password. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link
              to="/register"
              className="font-medium text-black hover:underline"
            >
              create a new account
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
                className="appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                placeholder="Enter your username"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-black focus:border-black"
                placeholder="Enter your password"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <a href="#" className="font-medium text-black hover:underline">
                Forgot your password?
              </a>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
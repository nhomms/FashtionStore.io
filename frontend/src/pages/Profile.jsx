import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useStore } from '../store/useStore'

export default function Profile() {
    const navigate = useNavigate()
    const { user, setUser, logout } = useStore()

    const [loading, setLoading] = useState(true)
    const [orders, setOrders] = useState([])
    const [error, setError] = useState(null)

    useEffect(() => {
        let mounted = true

        const fetchData = async () => {
            setLoading(true)
            setError(null)

            try {
                // Profile
                const token = localStorage.getItem('authToken')
                if (!token) {
                    if (mounted) {
                        setError('You are not logged in.')
                        setLoading(false)
                    }
                    return
                }

                api.defaults.headers.common['Authorization'] = `Bearer ${token}`

                const [profileResp, ordersResp] = await Promise.all([
                    api.get('/api/profile/'),
                    api.get('/api/orders/')
                ])

                if (mounted) {
                    setUser(profileResp.data)
                    // Normalize orders response: accept array, or paginated {results: []}
                    const ordersData = ordersResp?.data
                    let list = []
                    if (Array.isArray(ordersData)) list = ordersData
                    else if (ordersData?.results && Array.isArray(ordersData.results)) list = ordersData.results
                    else if (ordersData?.data && Array.isArray(ordersData.data)) list = ordersData.data
                    else list = []

                    setOrders(list)
                }
            } catch (err) {
                console.error('Profile load error', err)
                if (mounted) setError(err.response?.data?.detail || 'Failed to load profile')
            } finally {
                if (mounted) setLoading(false)
            }
        }

        fetchData()

        return () => { mounted = false }
    }, [setUser])

    const handleLogout = () => {
        // Clear tokens and app state
        localStorage.removeItem('authToken')
        localStorage.removeItem('refresh')
        if (api?.defaults?.headers?.common) api.defaults.headers.common['Authorization'] = ''
        logout()
        navigate('/login')
    }

    if (loading) return <div className="text-center p-12">Loading profile...</div>
    if (error || !user) return (
        <div className="text-center p-12 text-red-600">
            {error || 'No user data found.'}
            <div className="mt-4">
                <Link to="/login" className="text-blue-600 hover:underline mr-4">Login</Link>
                <Link to="/register" className="text-blue-600 hover:underline">Create account</Link>
            </div>
        </div>
    )

    // Compute stats from orders
    const totalOrders = orders.length
    const totalSpent = orders.reduce((sum, o) => sum + parseFloat(o.total || 0), 0).toFixed(2)
    const pending = orders.filter(o => o.status === 'pending').length
    const inTransit = orders.filter(o => o.status === 'processing' || o.status === 'shipped').length
    const delivered = orders.filter(o => o.status === 'delivered').length

    const recentOrders = orders.slice(0, 5)

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mr-4">
                            <svg className="w-10 h-10 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                        </div>
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-800">{user.first_name ? `${user.first_name} ${user.last_name}` : user.email}</h2>
                            <p className="text-sm text-gray-500">{user.email}</p>
                            <p className="text-sm text-gray-400 mt-1">{user.phone || '+—'}</p>
                        </div>
                    </div>

                    <div className="text-right">
                        <Link to="/profile/edit" className="inline-block px-4 py-2 border rounded text-sm mr-3">Edit Profile</Link>
                        <button onClick={handleLogout} className="inline-block px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded text-sm">Logout</button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    <div className="text-center py-4 border rounded">
                        <div className="text-sm text-gray-500">Total Orders</div>
                        <div className="text-xl font-bold">{totalOrders}</div>
                    </div>
                    <div className="text-center py-4 border rounded">
                        <div className="text-sm text-gray-500">Total Spent</div>
                        <div className="text-xl font-bold">${totalSpent}</div>
                    </div>
                    <div className="text-center py-4 border rounded">
                        <div className="text-sm text-gray-500">Wishlist Items</div>
                        <div className="text-xl font-bold">0</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <aside className="md:col-span-1">
                    <div className="bg-white rounded-lg shadow p-4">
                        <nav className="space-y-2">
                            <Link to="/profile" className="block px-3 py-2 rounded bg-black text-white">Overview</Link>
                            <Link to="/orders" className="block px-3 py-2 rounded hover:bg-gray-50">My Orders</Link>
                            <Link to="/wishlist" className="block px-3 py-2 rounded hover:bg-gray-50">Wishlist</Link>
                            <Link to="/profile/addresses" className="block px-3 py-2 rounded hover:bg-gray-50">Addresses</Link>
                            <Link to="/profile/payment-methods" className="block px-3 py-2 rounded hover:bg-gray-50">Payment Methods</Link>
                            <Link to="/profile/notifications" className="block px-3 py-2 rounded hover:bg-gray-50">Notifications</Link>
                            <Link to="/profile/settings" className="block px-3 py-2 rounded hover:bg-gray-50">Settings</Link>
                            <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded text-red-600 hover:bg-red-50">Logout</button>
                        </nav>
                    </div>
                </aside>

                <main className="md:col-span-3 space-y-6">
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="grid grid-cols-3 gap-4">
                            <div className="p-4 border rounded text-center">
                                <div className="text-sm text-gray-500">Pending</div>
                                <div className="text-lg font-semibold">{pending}</div>
                            </div>
                            <div className="p-4 border rounded text-center">
                                <div className="text-sm text-gray-500">In Transit</div>
                                <div className="text-lg font-semibold">{inTransit}</div>
                            </div>
                            <div className="p-4 border rounded text-center">
                                <div className="text-sm text-gray-500">Delivered</div>
                                <div className="text-lg font-semibold">{delivered}</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-4">
                        <h3 className="text-lg font-semibold mb-4">Recent Orders</h3>
                        {recentOrders.length === 0 ? (
                            <div className="text-sm text-gray-500">You have no recent orders.</div>
                        ) : (
                            <div className="space-y-3">
                                {recentOrders.map(order => (
                                    <div key={order.id} className="flex items-center justify-between p-3 border rounded">
                                        <div>
                                            <div className="font-medium">ORD-{order.id}</div>
                                            <div className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</div>
                                        </div>
                                        <div className="text-sm text-gray-500">Items {order.items?.length || 0}</div>
                                        <div className="font-semibold">${parseFloat(order.total).toFixed(2)}</div>
                                        <div>
                                            <span className={`px-2 py-1 text-xs rounded ${order.status==='delivered' ? 'bg-green-100 text-green-700' : order.status==='pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {order.status}
                                            </span>
                                        </div>
                                        <div>
                                            <Link to={`/orders/${order.id}`} className="px-3 py-1 border rounded text-sm">View</Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    )
}
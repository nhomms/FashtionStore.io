import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'

export default function Orders(){
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(()=>{
    let mounted = true
    const load = async ()=>{
      setLoading(true)
      try{
        const token = localStorage.getItem('authToken')
        if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        const resp = await api.get('/api/orders/')
        if (!mounted) return
        const data = resp.data
        if (Array.isArray(data)) setOrders(data)
        else if (data?.results) setOrders(data.results)
        else if (data?.data) setOrders(data.data)
        else setOrders([])
      }catch(err){
        setError(err.response?.data || 'Failed to load orders')
      }finally{ if (mounted) setLoading(false) }
    }
    load()
    return ()=>{ mounted = false }
  },[])

  if (loading) return <div className="p-6">Loading orders...</div>
  if (error) return <div className="p-6 text-red-600">{typeof error === 'string' ? error : JSON.stringify(error)}</div>

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">My Orders</h2>
        {orders.length === 0 ? (
          <div className="text-sm text-gray-500">You have no orders yet.</div>
        ) : (
          <div className="space-y-3">
            {orders.map(o=> (
              <div key={o.id} className="flex items-center justify-between p-3 border rounded">
                <div>
                  <div className="font-medium">ORD-{o.id}</div>
                  <div className="text-sm text-gray-500">{new Date(o.created_at).toLocaleDateString()}</div>
                </div>
                <div className="text-sm text-gray-500">Items {o.items?.length || 0}</div>
                <div className="font-semibold">${parseFloat(o.total||0).toFixed(2)}</div>
                <div><Link to={`/orders/${o.id}`} className="px-3 py-1 border rounded text-sm">View</Link></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

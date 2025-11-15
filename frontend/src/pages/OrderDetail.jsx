import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../services/api'

export default function OrderDetail(){
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(()=>{
    let mounted = true
    const load = async ()=>{
      setLoading(true)
      try{
        const token = localStorage.getItem('authToken')
        if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        const resp = await api.get(`/api/orders/${id}/`)
        if (!mounted) return
        setOrder(resp.data)
      }catch(err){
        setError(err.response?.data || 'Failed to load order')
      }finally{ if (mounted) setLoading(false) }
    }
    load()
    return ()=>{ mounted = false }
  },[id])

  if (loading) return <div className="p-6">Loading order...</div>
  if (error) return <div className="p-6 text-red-600">{typeof error === 'string' ? error : JSON.stringify(error)}</div>
  if (!order) return <div className="p-6">Order not found.</div>

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Order ORD-{order.id}</h2>
          <div className="text-sm text-gray-500">{order.status}</div>
        </div>

        <div className="mb-4">
          <div className="text-sm text-gray-500">Placed on</div>
          <div className="font-medium">{new Date(order.created_at).toLocaleString()}</div>
        </div>

        <div className="mb-4">
          <h3 className="font-semibold mb-2">Items</h3>
          <div className="space-y-2">
            {(order.items || []).map((it, idx)=> (
              <div key={idx} className="flex items-center justify-between border p-2 rounded">
                <div>
                  <div className="font-medium">{it.product_name || it.title || it.name}</div>
                  <div className="text-sm text-gray-500">Qty: {it.quantity || it.qty || 1}</div>
                </div>
                <div className="font-semibold">${parseFloat(it.price||0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">Total</div>
          <div className="text-lg font-bold">${parseFloat(order.total||0).toFixed(2)}</div>
        </div>

        <div className="mt-4">
          <button onClick={()=>navigate('/orders')} className="px-4 py-2 border rounded">Back to orders</button>
        </div>
      </div>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function PaymentMethods(){
  const [methods, setMethods] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(()=>{
    let mounted = true
    const load = async ()=>{
      setLoading(true)
      try{
        const token = localStorage.getItem('authToken')
        if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        const resp = await api.get('/api/auth/payment-methods/')
        if (!mounted) return
        const data = resp.data
        if (Array.isArray(data)) setMethods(data)
        else if (data?.results) setMethods(data.results)
        else setMethods([])
      }catch(err){
        setError(err.response?.data || 'No payment methods endpoint available')
      }finally{ if (mounted) setLoading(false) }
    }
    load()
    return ()=>{ mounted = false }
  },[])

  if (loading) return <div className="p-6">Loading payment methods...</div>
  if (error) return <div className="p-6 text-gray-600">{typeof error === 'string' ? error : JSON.stringify(error)}</div>

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Payment Methods</h2>
        {methods.length === 0 ? (
          <div className="text-sm text-gray-500">No saved payment methods.</div>
        ) : (
          <div className="space-y-3">
            {methods.map(m=> (
              <div key={m.id} className="p-3 border rounded flex items-center justify-between">
                <div>
                  <div className="font-medium">{m.card_type || m.brand || 'Card'}</div>
                  <div className="text-sm text-gray-500">**** **** **** {m.last4 || m.last_4}</div>
                </div>
                <div className="text-sm text-gray-500">{m.exp_month}/{m.exp_year}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

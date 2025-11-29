import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function Addresses(){
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(()=>{
    let mounted = true
    const load = async ()=>{
      setLoading(true)
      try{
        const token = localStorage.getItem('authToken')
        if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        const resp = await api.get('/api/addresses/')
        if (!mounted) return
        const data = resp.data
        if (Array.isArray(data)) setAddresses(data)
        else if (Array.isArray(data?.results)) setAddresses(data.results)
        else if (Array.isArray(data?.data)) setAddresses(data.data)
        else setAddresses([])
      }catch(err){
        // If the endpoint doesn't exist, show placeholder
        setError(err.response?.data || 'No addresses endpoint available')
      }finally{ if (mounted) setLoading(false) }
    }
    load()
    return ()=>{ mounted = false }
  },[])

  if (loading) return <div className="p-6">Loading addresses...</div>
  if (error) return <div className="p-6 text-gray-600">{typeof error === 'string' ? error : JSON.stringify(error)}</div>

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Addresses</h2>
        {addresses.length === 0 ? (
          <div className="text-sm text-gray-500">You haven't saved any addresses yet.</div>
        ) : (
          <div className="space-y-3">
            {addresses.map(a=> (
              <div key={a.id} className="p-3 border rounded">
                <div className="font-medium">{a.full_name || a.name || ''}</div>
                <div className="text-sm text-gray-500">{a.line1}{a.line2?`, ${a.line2}`:''}, {a.city} {a.postcode}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

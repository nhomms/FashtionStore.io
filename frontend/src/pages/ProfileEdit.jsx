import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useStore } from '../store/useStore'

export default function ProfileEdit(){
  const navigate = useNavigate()
  const { user, setUser } = useStore()

  const [form, setForm] = useState({ first_name: '', last_name: '', phone: '', email: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(()=>{
    let mounted = true
    const load = async ()=>{
      setLoading(true)
      try{
        const token = localStorage.getItem('authToken')
        if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        const resp = await api.get('/api/profile/')
        if (!mounted) return
        setForm({
          first_name: resp.data.first_name || '',
          last_name: resp.data.last_name || '',
          phone: resp.data.phone || '',
          email: resp.data.email || ''
        })
      }catch(err){
        setError(err.response?.data || 'Failed to load profile')
      }finally{ if (mounted) setLoading(false) }
    }
    load()
    return ()=>{ mounted = false }
  },[])

  const handleChange = (e)=> setForm(s=>({ ...s, [e.target.name]: e.target.value }))

  const handleSubmit = async (e)=>{
    e.preventDefault()
    setSaving(true)
    setError(null)
    try{
      const resp = await api.put('/api/profile/', form)
      setUser(resp.data)
      navigate('/profile')
    }catch(err){
      setError(err.response?.data || 'Save failed')
    }finally{ setSaving(false) }
  }

  if (loading) return <div className="p-6">Loading...</div>

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>
        {error && <div className="text-red-600 mb-3">{typeof error === 'string' ? error : JSON.stringify(error)}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600">First name</label>
            <input name="first_name" value={form.first_name} onChange={handleChange} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm text-gray-600">Last name</label>
            <input name="last_name" value={form.last_name} onChange={handleChange} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm text-gray-600">Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm text-gray-600">Email</label>
            <input name="email" value={form.email} onChange={handleChange} className="w-full border rounded px-3 py-2" />
          </div>

          <div className="flex items-center space-x-3">
            <button type="submit" disabled={saving} className="px-4 py-2 bg-black text-white rounded">{saving ? 'Saving...' : 'Save'}</button>
            <button type="button" onClick={()=>navigate('/profile')} className="px-4 py-2 border rounded">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

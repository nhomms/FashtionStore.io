import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api } from '../../services/api';

const AdminColors = () => {
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ product: '', name: '', hex_code: '#000000' });
  const [error, setError] = useState('');
  const [confirmModal, setConfirmModal] = useState({ open: false, id: null, label: '' });

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/colors/');
      const data = res.data;
      const list = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
      setColors(list);
    } catch (e) {
      console.error('Failed to load colors', e);
      setColors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startNew = () => {
    setEditing(null);
    setForm({ product: '', name: '', hex_code: '#000000' });
  };

  const startEdit = (c) => {
    setEditing(c.id);
    setForm({ product: c.product, name: c.name, hex_code: c.hex_code || '#000000' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const payload = {
        product: parseInt(form.product),
        name: form.name,
        hex_code: form.hex_code,
      };
      if (!payload.product || !payload.name.trim()) return;
      if (editing) {
        await api.put(`/api/colors/${editing}/`, payload);
      } else {
        await api.post('/api/colors/', payload);
      }
      await load();
      startNew();
    } catch (e) {
      console.error('Failed to save color', e);
      setError('Failed to save color. Please check the values and try again.');
    }
  };

  const handleDelete = async (id) => {
    try {
      setError('');
      await api.delete(`/api/colors/${id}/`);
      await load();
    } catch (e) {
      console.error('Failed to delete color', e);
      setError('Failed to delete color. Please try again.');
    }
  };

  const openConfirm = (c) => {
    setConfirmModal({ open: true, id: c.id, label: `color ${c.name} (product ${c.product})` });
  };

  const closeConfirm = () => {
    setConfirmModal({ open: false, id: null, label: '' });
  };

  const handleConfirmDelete = async () => {
    if (!confirmModal.id) return;
    await handleDelete(confirmModal.id);
    closeConfirm();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Colors</h2>
            <p className="text-gray-600 text-sm">Manage product colors</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-4">{editing ? 'Edit Color' : 'Add New Color'}</h3>
          {error && (
            <div className="mb-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product ID</label>
              <input
                type="number"
                name="product"
                value={form.product}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hex Code</label>
              <input
                type="text"
                name="hex_code"
                value={form.hex_code}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black"
                placeholder="#000000"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded border" style={{ backgroundColor: form.hex_code || '#000000' }} />
            </div>
            <div className="md:col-span-4 flex gap-2 mt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-900"
              >
                {editing ? 'Update' : 'Create'}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={startNew}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-200">
          {loading ? (
            <div className="py-10 text-center text-gray-500">Loading colors...</div>
          ) : colors.length === 0 ? (
            <div className="py-10 text-center text-gray-500">No colors yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Color</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {colors.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{c.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{c.product}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{c.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-4 h-4 rounded border" style={{ backgroundColor: c.hex_code || '#000000' }} />
                          <span>{c.hex_code}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          type="button"
                          onClick={() => startEdit(c)}
                          className="text-xs font-medium text-black mr-3 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openConfirm(c)}
                          className="text-xs font-medium text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {confirmModal.open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold mb-2">Delete Color</h3>
            <p className="text-sm text-gray-700 mb-4">
              Are you sure you want to delete <span className="font-semibold">{confirmModal.label}</span>?
            </p>
            <div className="flex items-start gap-3 mb-5 bg-orange-50 border border-orange-200 rounded p-3">
              <span className="text-orange-500 text-lg font-bold">!</span>
              <div>
                <p className="text-sm font-semibold text-orange-700">Warning</p>
                <p className="text-xs text-orange-700">
                  This color entry will be removed from the product and cannot be recovered.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 text-sm">
              <button
                type="button"
                onClick={closeConfirm}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                No, Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-900"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminColors;

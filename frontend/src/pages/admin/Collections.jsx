import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api } from '../../services/api';

const AdminCollections = () => {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [error, setError] = useState('');
  const [confirmModal, setConfirmModal] = useState({ open: false, id: null, name: '' });

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/collections/');
      const data = res.data;
      const list = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
      setCollections(list);
    } catch (e) {
      console.error('Failed to load collections', e);
      setCollections([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startNew = () => {
    setEditing(null);
    setForm({ name: '', slug: '', description: '' });
  };

  const startEdit = (col) => {
    setEditing(col.id);
    setForm({ name: col.name, slug: col.slug, description: col.description || '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (!form.name.trim()) return;
      const payload = {
        name: form.name,
        slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
        description: form.description,
      };
      if (editing) {
        await api.put(`/api/collections/${editing}/`, payload);
      } else {
        await api.post('/api/collections/', payload);
      }
      await load();
      startNew();
    } catch (e) {
      console.error('Failed to save collection', e);
      setError('Failed to save collection. Please check the values and try again.');
    }
  };

  const handleDelete = async (id) => {
    try {
      setError('');
      await api.delete(`/api/collections/${id}/`);
      await load();
    } catch (e) {
      console.error('Failed to delete collection', e);
      setError('Failed to delete collection. Please try again.');
    }
  };

  const openConfirm = (col) => {
    setConfirmModal({ open: true, id: col.id, name: col.name });
  };

  const closeConfirm = () => {
    setConfirmModal({ open: false, id: null, name: '' });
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
            <h2 className="text-2xl font-bold text-gray-900">Collections</h2>
            <p className="text-gray-600 text-sm">Group products into themed collections</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-4">{editing ? 'Edit Collection' : 'Add New Collection'}</h3>
          {error && (
            <div className="mb-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
              <input
                type="text"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black"
                placeholder="auto-generated-from-name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>
            <div className="md:col-span-3 flex gap-2 mt-2">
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
            <div className="py-10 text-center text-gray-500">Loading collections...</div>
          ) : collections.length === 0 ? (
            <div className="py-10 text-center text-gray-500">No collections yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Slug</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {collections.map(col => (
                    <tr key={col.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{col.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{col.slug}</td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          type="button"
                          onClick={() => startEdit(col)}
                          className="text-xs font-medium text-black mr-3 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openConfirm(col)}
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
            <h3 className="text-lg font-semibold mb-2">Delete Collection</h3>
            <p className="text-sm text-gray-700 mb-4">
              Are you sure you want to delete <span className="font-semibold">{confirmModal.name}</span>?
            </p>
            <div className="flex items-start gap-3 mb-5 bg-orange-50 border border-orange-200 rounded p-3">
              <span className="text-orange-500 text-lg font-bold">!</span>
              <div>
                <p className="text-sm font-semibold text-orange-700">Warning</p>
                <p className="text-xs text-orange-700">
                  Products using this collection will lose the collection link.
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

export default AdminCollections;

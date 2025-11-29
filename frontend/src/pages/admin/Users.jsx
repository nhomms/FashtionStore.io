import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { adminAPI } from '../../services/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ username: '', email: '', first_name: '', last_name: '' });
  const [saving, setSaving] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ open: false, id: null, label: '' });

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await adminAPI.users.getAll();
        const list = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
        setUsers(list);
      } catch (e) {
        console.error('Failed to load admin users', e);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const startNew = () => {
    setEditingUser(null);
    setForm({ username: '', email: '', first_name: '', last_name: '' });
  };

  const startEdit = (user) => {
    setEditingUser(user);
    setForm({
      username: user.username || '',
      email: user.email || '',
      first_name: user.first_name || '',
      last_name: user.last_name || '',
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      const payload = {
        username: form.username,
        email: form.email,
        first_name: form.first_name,
        last_name: form.last_name,
      };

      if (editingUser) {
        await adminAPI.users.update(editingUser.id, payload);
      } else {
        await adminAPI.users.create(payload);
      }

      const data = await adminAPI.users.getAll();
      const list = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
      setUsers(list);
      startNew();
    } catch (e) {
      console.error('Failed to save user', e);
      setError('Failed to save user. Please check the values and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (id) => {
    try {
      setError('');
      await adminAPI.users.toggleActive(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !u.is_active } : u));
    } catch (e) {
      console.error('Failed to toggle user', e);
      setError('Failed to update user status. Please try again.');
    }
  };

  const openConfirmDelete = (user) => {
    setConfirmModal({ open: true, id: user.id, label: user.username || user.email || `User #${user.id}` });
  };

  const closeConfirmDelete = () => {
    setConfirmModal({ open: false, id: null, label: '' });
  };

  const handleDelete = async () => {
    if (!confirmModal.id) return;
    try {
      setError('');
      await adminAPI.users.delete(confirmModal.id);
      setUsers(prev => prev.filter(u => u.id !== confirmModal.id));
    } catch (e) {
      console.error('Failed to delete user', e);
      setError('Failed to delete user. Please try again.');
    } finally {
      closeConfirmDelete();
    }
  };

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return (
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Users</h2>
            <p className="text-gray-600 text-sm">Manage customer and staff accounts</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-4 space-y-4">
          {error && (
            <div className="mb-1 text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </div>
          )}

          {/* Search */}
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by username or email..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black"
          />

          {/* Simple create/edit form */}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Username</label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleFormChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleFormChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">First name</label>
              <input
                type="text"
                name="first_name"
                value={form.first_name}
                onChange={handleFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Last name</label>
              <input
                type="text"
                name="last_name"
                value={form.last_name}
                onChange={handleFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>
            <div className="md:col-span-4 flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-black text-white rounded-lg text-xs font-medium hover:bg-gray-900 disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingUser ? 'Update User' : 'Create User'}
              </button>
              {editingUser && (
                <button
                  type="button"
                  onClick={startNew}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium hover:bg-gray-50"
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-200">
          {loading ? (
            <div className="py-10 text-center text-gray-500">Loading users...</div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-gray-500">No users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filtered.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{u.username || '—'}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{u.email || '—'}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {u.is_superuser ? 'Superuser' : u.is_staff ? 'Staff' : 'Customer'}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm space-x-2">
                        <button
                          onClick={() => handleToggleActive(u.id)}
                          className="text-xs font-medium text-black border border-gray-300 rounded px-3 py-1 hover:bg-gray-100"
                        >
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => startEdit(u)}
                          className="text-xs font-medium text-blue-600 border border-blue-100 rounded px-3 py-1 hover:bg-blue-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => openConfirmDelete(u)}
                          className="text-xs font-medium text-red-600 border border-red-100 rounded px-3 py-1 hover:bg-red-50"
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
            <h3 className="text-lg font-semibold mb-2">Delete User</h3>
            <p className="text-sm text-gray-700 mb-4">
              Are you sure you want to delete <span className="font-semibold">{confirmModal.label}</span>?
            </p>
            <div className="flex items-start gap-3 mb-5 bg-orange-50 border border-orange-200 rounded p-3">
              <span className="text-orange-500 text-lg font-bold">!</span>
              <div>
                <p className="text-sm font-semibold text-orange-700">Warning</p>
                <p className="text-xs text-orange-700">
                  This user account will be removed and cannot be recovered.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 text-sm">
              <button
                type="button"
                onClick={closeConfirmDelete}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                No, Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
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

export default AdminUsers;

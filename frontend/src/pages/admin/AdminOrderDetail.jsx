import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { adminAPI } from '../../services/api';

const AdminOrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await adminAPI.orders.getOne(id);
        setOrder(data);
        setError(null);
      } catch (e) {
        console.error('Failed to load admin order detail', e);
        setError('Failed to load order detail');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  const formatTotal = (amount) => `$${Number(amount || 0).toFixed(2)}`;

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return 'N/A';
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 p-4 sm:p-6">
        <button
          type="button"
          onClick={() => navigate('/admin/orders')}
          className="text-sm text-gray-600 hover:text-gray-900 mb-2"
        >
          ← Back to orders
        </button>

        <h2 className="text-2xl font-extrabold text-gray-800">Order #{id}</h2>

        <div className="bg-white rounded-xl shadow p-6 space-y-4">
          {loading && <p className="text-gray-500">Loading order details...</p>}
          {!loading && error && <p className="text-red-500 text-sm">{error}</p>}
          {!loading && !error && order && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Customer</p>
                  <p className="font-medium">{order.user?.email || 'Guest User'}</p>
                </div>
                <div>
                  <p className="text-gray-500">Date</p>
                  <p className="font-medium">{formatDate(order.created_at)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Total</p>
                  <p className="font-bold">{formatTotal(order.total_amount)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 capitalize">
                    {order.status}
                  </span>
                </div>
              </div>

              {Array.isArray(order.items) && order.items.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-sm font-semibold mb-2">Items</h3>
                  <div className="border border-gray-200 rounded-lg overflow-x-auto">
                    <table className="min-w-full text-xs">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium text-gray-500">Product</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-500">Qty</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-500">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((item) => (
                          <tr key={item.id} className="border-t border-gray-100">
                            <td className="px-3 py-2">{item.product_name || item.product}</td>
                            <td className="px-3 py-2">{item.quantity}</td>
                            <td className="px-3 py-2">{formatTotal(item.price)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminOrderDetail;

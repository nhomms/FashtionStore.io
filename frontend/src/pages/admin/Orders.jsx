import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';

import AdminLayout from '../../components/AdminLayout'; // Reverting to standard path
import { adminAPI } from '../../services/api'; // Reverting to standard path

// Icon Imports
const XCircleIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);
const CheckCircleIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

// Mock data to provide a visualization if the backend API is not returning data
const mockOrders = [
  { id: 1001, user: { email: 'alice@example.com' }, created_at: '2025-10-25T10:00:00Z', total_amount: 199.99, status: 'delivered' },
  { id: 1002, user: { email: 'bob@example.com' }, created_at: '2025-10-25T11:30:00Z', total_amount: 55.50, status: 'processing' },
  { id: 1003, user: { email: 'charlie@example.com' }, created_at: '2025-10-26T09:15:00Z', total_amount: 340.00, status: 'pending' },
  { id: 1004, user: { email: 'david@example.com' }, created_at: '2025-10-26T14:45:00Z', total_amount: 15.75, status: 'shipped' },
  { id: 1005, user: { email: 'eve@example.com' }, created_at: '2025-10-27T08:00:00Z', total_amount: 88.00, status: 'cancelled' },
];

const Orders = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [orderDetail, setOrderDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalOrder, setModalOrder] = useState(null);
  const [modalStatus, setModalStatus] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', success: true });

  useEffect(() => {
    if (id) {
      fetchOrderDetail(id);
    } else {
      fetchOrders();
    }
  }, [id]);

  const showToast = (message, success = true) => {
    setToast({ show: true, message, success });
    setTimeout(() => setToast({ show: false, message: '', success: true }), 3000);
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.orders.getAll();

      // Use mock data if API returns no results or data is empty
      setOrders((data.results || data.length === 0) ? data.results || data : mockOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setOrders(mockOrders); // Fallback to mock data on API error
      showToast('Error loading orders from API. Showing mock data.', false);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderDetail = async (orderId) => {
    try {
      setLoading(true);
      const data = await adminAPI.orders.getOne(orderId);
      setOrderDetail(data);
    } catch (error) {
      console.error('Error fetching order detail:', error);
      setOrderDetail(null);
      setToast({ show: true, message: 'Failed to load order details', success: false });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChangeClick = (order, newStatus) => {
    setModalOrder(order);
    setModalStatus(newStatus);
    setIsModalOpen(true);
  };

  const handleStatusChangeConfirm = async () => {
    if (!modalOrder || !modalStatus) return;

    setIsModalOpen(false); // Close modal immediately

    try {
      // Simulate API call to update status
      // Note: This relies on the actual adminAPI implementation in src/services/api.js
      await adminAPI.orders.updateStatus(modalOrder.id, modalStatus);

      // Optimistically update the local state for a faster UI response
      setOrders(prevOrders => prevOrders.map(o =>
        o.id === modalOrder.id ? { ...o, status: modalStatus } : o
      ));

      showToast(`Order #${modalOrder.id} status updated to ${modalStatus}.`, true);
      // Re-fetch to ensure data is consistent, especially if filtering is active
      // fetchOrders();

    } catch (error) {
      console.error('Error updating order status:', error);
      showToast('Failed to update order status. Please try again.', false);
      // Re-fetch to revert the optimistic update on failure
      fetchOrders();
    }
    setModalOrder(null);
    setModalStatus('');
  };

  const getStatusColor = (status) => {
    const statusMap = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    const normalizedStatus = (status || '').toLowerCase();
    return statusMap[normalizedStatus] || 'bg-gray-100 text-gray-800';
  };

  const formatTotal = (amount) => {
    // Ensure amount is treated as a number and format to 2 decimal places
    return `$${Number(amount || 0).toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'N/A';
    }
  }

  const renderList = () => (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">Order</h2>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow overflow-x-auto border border-gray-100">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg font-semibold">No orders found for the selected status.</p>
            <p className="text-sm mt-2">Try selecting "All Orders" or check your backend API.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-indigo-50 transition duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">
                    #{order.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {order.user?.email || 'Guest User'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(order.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-800">
                    {formatTotal(order.total_amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={order.status || 'pending'}
                      onChange={(e) => handleStatusChangeClick(order, e.target.value)}
                      className={`px-3 py-1 text-xs font-bold rounded-full border-2 focus:ring-2 focus:ring-opacity-50 cursor-pointer capitalize ${getStatusColor(order.status)}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className="text-indigo-600 hover:text-indigo-900 transition duration-150"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );

  const renderDetail = () => (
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
        {loading ? (
          <p className="text-gray-500">Loading order details...</p>
        ) : !orderDetail ? (
          <p className="text-red-500 text-sm">Order not found.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Customer</p>
                <p className="font-medium">{orderDetail.user?.email || 'Guest User'}</p>
              </div>
              <div>
                <p className="text-gray-500">Date</p>
                <p className="font-medium">{formatDate(orderDetail.created_at)}</p>
              </div>
              <div>
                <p className="text-gray-500">Total</p>
                <p className="font-bold">{formatTotal(orderDetail.total_amount)}</p>
              </div>
              <div>
                <p className="text-gray-500">Status</p>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(orderDetail.status)}`}>
                  {orderDetail.status}
                </span>
              </div>
            </div>

            {orderDetail.items && orderDetail.items.length > 0 && (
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
                      {orderDetail.items.map((item) => (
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
  );

  return (
    <AdminLayout>
      {id ? renderDetail() : renderList()}

      {/* Confirmation Modal for Status Change */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 space-y-4 transform transition-all scale-100">
            <h3 className="text-xl font-bold text-gray-900">Confirm Status Change</h3>
            <p className="text-gray-700">
              Are you sure you want to change the status of Order #{modalOrder.id} to
              <span className={`font-semibold ml-1 capitalize ${getStatusColor(modalStatus)} p-1 rounded-md`}>
                {modalStatus}
              </span>?
            </p>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusChangeConfirm}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition shadow-md"
              >
                Confirm Change
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 p-4 rounded-xl shadow-lg flex items-center space-x-3 transition-opacity duration-300 ${toast.success ? 'bg-green-500' : 'bg-red-500'} text-white`}>
          {toast.success ? (
            <CheckCircleIcon className="w-6 h-6" />
          ) : (
            <XCircleIcon className="w-6 h-6" />
          )}
          <span className="font-medium text-sm">{toast.message}</span>
        </div>
      )}
    </AdminLayout>
  );
};

export default Orders;
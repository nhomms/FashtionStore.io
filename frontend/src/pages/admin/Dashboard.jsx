import React, { useState, useEffect, useCallback } from 'react';
// Assuming the path to AdminLayout is correct
import AdminLayout from '../../components/AdminLayout';
import { adminAPI } from '../../services/api'; // Assuming this import is correct

const Dashboard = () => {
  const [stats, setStats] = useState({
    products: {},
    orders: {},
    users: {},
  });
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  // Wrap the fetch function to ensure it's stable and doesn't trigger re-renders
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      // NOTE: This assumes adminAPI is correctly configured in src/services/api.js
      const [productStats, orderStats, userStats, dashData] = await Promise.all([
        adminAPI.products.getStatistics(),
        adminAPI.orders.getStatistics(),
        adminAPI.users.getStatistics(),
        adminAPI.orders.getDashboardData(),
      ]);

      setStats({
        products: productStats.data, // assuming data property holds the stats
        orders: orderStats.data,     // assuming data property holds the stats
        users: userStats.data,       // assuming data property holds the stats
      });

      setDashboardData(dashData.data); // assuming data property holds the dashboard data
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array means this function is created once

  useEffect(() => {
    // Run fetchDashboardData only once on mount
    fetchDashboardData();
  }, [fetchDashboardData]); // Dependency ensures fetchDashboardData is called when it's ready

  const statCards = [
    {
      title: 'Total Products',
      value: stats.products?.total_products || 0,
      subtitle: `${stats.products?.active_products || 0} active`,
    },
    {
      title: 'Total Orders',
      value: stats.orders?.total_orders || 0,
      subtitle: `${stats.orders?.pending_orders || 0} pending`,
    },
    {
      title: 'Total Revenue',
      value: `$${(stats.orders?.total_revenue || 0).toFixed(2)}`,
      subtitle: `$${(stats.orders?.today_revenue || 0).toFixed(2)} today`,
    },
    {
      title: 'Total Customers',
      value: stats.users?.total_users || 0,
      subtitle: `${stats.users?.customers_with_orders || 0} active buyers`,
    },
  ];

  if (loading) {
    return (
      // Using a simple loading indicator outside of AdminLayout for immediate feedback
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Dashboard</h2>
            <p className="text-xs text-gray-500">Overview of your store performance</p>
          </div>
        </div>

        {/* Simple stat cards row */}
        <div className="bg-white rounded-xl shadow p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card, index) => (
              <div
                key={index}
                className="border border-gray-100 rounded-lg px-4 py-3 flex flex-col justify-between"
              >
                <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">{card.title}</p>
                <p className="mt-2 text-xl font-bold text-gray-900">{card.value}</p>
                <p className="mt-1 text-xs text-gray-500">{card.subtitle}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders table */}
        <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-200">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Recent Orders</h3>
              <p className="text-xs text-gray-500">Latest orders in your store</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase">Order ID</th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dashboardData?.recent_orders?.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900">#{order.id}</td>
                    <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-700">{order.user?.email || 'N/A'}</td>
                    <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-900">${order.total_amount}</td>
                    <td className="px-6 py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          order.status === 'delivered'
                            ? 'bg-green-100 text-green-800'
                            : order.status === 'processing'
                            ? 'bg-blue-100 text-blue-800'
                            : order.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!dashboardData?.recent_orders?.length && (
              <div className="p-6 text-center text-gray-500 text-sm">No recent orders to display.</div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
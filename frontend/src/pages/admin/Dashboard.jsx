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
    icon: '📦',
    color: 'bg-blue-500',
    subtitle: `${stats.products?.active_products || 0} active`,
  },
  {
    title: 'Total Orders',
    value: stats.orders?.total_orders || 0,
    icon: '🛒',
    color: 'bg-green-500',
    subtitle: `${stats.orders?.pending_orders || 0} pending`,
  },
  {
    title: 'Total Revenue',
    value: `$${(stats.orders?.total_revenue || 0).toFixed(2)}`,
    icon: '💰',
    color: 'bg-purple-500',
    subtitle: `$${(stats.orders?.today_revenue || 0).toFixed(2)} today`,
  },
  {
    title: 'Total Customers',
    value: stats.users?.total_users || 0,
    icon: '👥',
    color: 'bg-orange-500',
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
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`${card.color} w-12 h-12 rounded-lg flex items-center justify-center text-white text-2xl`}>
                  {card.icon}
                </div>
                <p className="text-sm text-gray-600">{card.title}</p>
              </div>
              <p className="text-3xl font-bold mt-2 text-gray-900">{card.value}</p>
              <p className="text-sm text-gray-500 mt-2">{card.subtitle}</p>
            </div>
          ))}
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Recent Orders</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dashboardData?.recent_orders?.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      #{order.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {order.user?.email || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      ${order.total_amount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Display message if no orders exist */}
            {!dashboardData?.recent_orders?.length && (
                <div className="p-6 text-center text-gray-500">
                    No recent orders to display.
                </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
import React from 'react';
import { FaBox, FaChartPie, FaFolder, FaUsers } from 'react-icons/fa';

const Dashboard = ({
  user,
  dashboardStats,
  products,
  customers,
  loading,
  isAuthenticated,
  setActiveSection,
  navigate,
  fetchAllData
}) => {
  const cards = [
    {
      id: 'products',
      title: 'Products',
      description: 'Add, update and manage motorcycle spare parts',
      icon: <FaBox className="text-3xl text-purple-600" />,
      count: products?.all?.length || 0,
      color: 'purple'
    },
    {
      id: 'categories',
      title: 'Categories',
      description: 'Manage product categories and brands',
      icon: <FaFolder className="text-3xl text-orange-500" />,
      count: dashboardStats?.totalCategories || 0,
      color: 'orange'
    },
    {
      id: 'inquiries',
      title: 'Enquiry Management',
      description: 'Review and respond to customer enquiries',
      icon: <FaUsers className="text-3xl text-indigo-600" />,
      count: customers?.length || dashboardStats?.totalCustomers || 0,
      color: 'indigo'
    }
  ];

  const cardColors = {
    purple: 'border-purple-500 bg-purple-100 text-purple-800',
    orange: 'border-orange-500 bg-orange-100 text-orange-800',
    indigo: 'border-indigo-500 bg-indigo-100 text-indigo-800'
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">
            Welcome back, <span className="font-semibold text-blue-600">{user?.name}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={fetchAllData}
          disabled={loading?.products || loading?.categories}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          <FaChartPie className={loading?.products || loading?.categories ? 'animate-spin' : ''} />
          Refresh Data
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => {
              if (!isAuthenticated()) {
                navigate('/admin/login');
                return;
              }
              setActiveSection(card.id);
            }}
            className={`rounded-xl border-l-4 ${cardColors[card.color].split(' ')[0]} bg-white p-6 text-left shadow-md transition-transform hover:-translate-y-1 hover:shadow-lg`}
          >
            <div className="mb-4 flex items-center justify-between">
              {card.icon}
              <span className={`rounded-full px-3 py-1 text-sm font-medium ${cardColors[card.color].split(' ').slice(1).join(' ')}`}>
                {card.count}
              </span>
            </div>
            <h2 className="mb-2 text-xl font-bold text-gray-800">{card.title}</h2>
            <p className="text-sm text-gray-600">{card.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;

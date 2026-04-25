import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [activeTab, setActiveTab] = useState('overview');
  const [returns, setReturns] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [analytics, setAnalytics] = useState({ totalUsers: 0, totalReturns: 0, totalProducts: 0, totalOrders: 0 });
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [priceForm, setPriceForm] = useState({ estimatedPrice: '', status: 'approved', adminNotes: '' });

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [rRes, pRes, oRes] = await Promise.all([
        API.get('/returns/admin/all'),
        API.get('/products'),
        API.get('/orders')
      ]);
      setReturns(rRes.data);
      setProducts(pRes.data);
      setOrders(oRes.data);

      // Calculate analytics
      setAnalytics({
        totalReturns: rRes.data.length,
        totalProducts: pRes.data.length,
        totalOrders: oRes.data.length,
        totalUsers: 0
      });
    } catch (err) {
      console.log(err);
    }
  };

  const handleUpdateReturn = async (returnId) => {
    try {
      await API.put(`/returns/${returnId}`, {
        ...priceForm,
        estimatedPrice: parseFloat(priceForm.estimatedPrice)
      });
      alert('Return request updated successfully');
      setPriceForm({ estimatedPrice: '', status: 'approved', adminNotes: '' });
      setSelectedReturn(null);
      fetchAllData();
    } catch (err) {
      alert('Failed to update return request');
    }
  };

  const calculateProfitShare = (price) => {
    return {
      producer: Number((price * 0.7).toFixed(2)),
      company: Number((price * 0.2).toFixed(2)),
      discount: Number((price * 0.1).toFixed(2))
    };
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-red-600 text-white p-4 shadow">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <div className="space-x-4">
            <span className="text-sm">Welcome, {user?.name}</span>
            <button onClick={handleLogout} className="bg-red-800 px-4 py-2 rounded hover:bg-red-900">Logout</button>
          </div>
        </div>
      </nav>

      <div className="p-6">
        {/* Tabs */}
        <div className="mb-6 flex gap-4 border-b border-gray-300 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'overview' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-600'}`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('returns')}
            className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'returns' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-600'}`}
          >
            📦 Return Requests
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'pricing' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-600'}`}
          >
            💰 Price Estimation
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'products' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-600'}`}
          >
            🛍️ Listed Products
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'orders' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-600'}`}
          >
            👥 Orders
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-500 text-white p-6 rounded shadow">
                <p className="text-sm opacity-90">Total Users</p>
                <p className="text-4xl font-bold">{analytics.totalUsers}</p>
              </div>
              <div className="bg-yellow-500 text-white p-6 rounded shadow">
                <p className="text-sm opacity-90">Return Requests</p>
                <p className="text-4xl font-bold">{analytics.totalReturns}</p>
              </div>
              <div className="bg-green-500 text-white p-6 rounded shadow">
                <p className="text-sm opacity-90">Listed Products</p>
                <p className="text-4xl font-bold">{analytics.totalProducts}</p>
              </div>
              <div className="bg-purple-500 text-white p-6 rounded shadow">
                <p className="text-sm opacity-90">Total Orders</p>
                <p className="text-4xl font-bold">{analytics.totalOrders}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded shadow">
                <h3 className="text-lg font-bold mb-4">Recent Return Requests</h3>
                {returns.slice(0, 5).map(ret => (
                  <div key={ret._id} className="border-b py-2 text-sm">
                    <p className="font-semibold">{ret.productName}</p>
                    <p className="text-gray-600">Status: {ret.status}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white p-6 rounded shadow">
                <h3 className="text-lg font-bold mb-4">Recent Orders</h3>
                {orders.slice(0, 5).map(order => (
                  <div key={order._id} className="border-b py-2 text-sm">
                    <p className="font-semibold">{order.product?.name || 'Unknown'}</p>
                    <p className="text-gray-600">Status: {order.status}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Return Requests Tab */}
        {activeTab === 'returns' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Return Requests Management</h2>
            {returns.length > 0 ? (
              <div className="space-y-4">
                {returns.map(ret => (
                  <div key={ret._id} className="bg-white p-6 rounded shadow hover:shadow-lg transition">
                    <div className="grid grid-cols-4 gap-4">
                      {ret.image && (
                        <div>
                          <img src={`http://localhost:5000/${ret.image}`} alt={ret.productName} className="w-full h-40 object-cover rounded" />
                        </div>
                      )}
                      <div className="col-span-3">
                        <h3 className="text-lg font-bold">{ret.productName}</h3>
                        <div className="grid grid-cols-3 gap-4 text-sm mt-2">
                          <div>
                            <p><strong>Category:</strong> {ret.category}</p>
                            <p><strong>Condition:</strong> {ret.condition}</p>
                            <p><strong>Location:</strong> {ret.pincode}</p>
                          </div>
                          <div>
                            <p><strong>Customer:</strong> {ret.customer?.name}</p>
                            <p><strong>Email:</strong> {ret.customer?.email}</p>
                          </div>
                          <div>
                            <p><strong>Status:</strong> <span className={`px-2 py-1 rounded text-white text-xs font-semibold ${ret.status === 'pending' ? 'bg-yellow-500' : ret.status === 'approved' ? 'bg-blue-500' : ret.status === 'listed' ? 'bg-green-500' : 'bg-red-500'}`}>{ret.status}</span></p>
                            {ret.estimatedPrice && <p><strong>Est. Price:</strong> ${ret.estimatedPrice}</p>}
                          </div>
                        </div>
                        {ret.description && <p className="text-sm text-gray-700 mt-2">{ret.description}</p>}
                        <button
                          onClick={() => {
                            setSelectedReturn(ret);
                            setPriceForm({ estimatedPrice: ret.estimatedPrice || '', status: ret.status, adminNotes: ret.adminNotes || '' });
                            setActiveTab('pricing');
                          }}
                          className="mt-3 bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600"
                        >
                          Review & Estimate Price
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-6 rounded shadow text-center text-gray-600">
                <p>No return requests at the moment.</p>
              </div>
            )}
          </div>
        )}

        {/* Price Estimation Tab */}
        {activeTab === 'pricing' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Price Estimation & Approval</h2>
            {selectedReturn ? (
              <div className="grid grid-cols-3 gap-6">
                <div className="col-span-2 bg-white p-6 rounded shadow">
                  <h3 className="text-lg font-bold mb-4">{selectedReturn.productName}</h3>
                  {selectedReturn.image && (
                    <img src={`http://localhost:5000/${selectedReturn.image}`} alt={selectedReturn.productName} className="w-full max-w-md h-64 object-cover rounded mb-4" />
                  )}
                  <div className="space-y-3 text-sm mb-6">
                    <p><strong>Category:</strong> {selectedReturn.category}</p>
                    <p><strong>Condition:</strong> {selectedReturn.condition}</p>
                    <p><strong>Description:</strong> {selectedReturn.description || 'N/A'}</p>
                    <p><strong>Customer:</strong> {selectedReturn.customer?.name} ({selectedReturn.customer?.email})</p>
                    <p><strong>Location:</strong> {selectedReturn.pincode}</p>
                  </div>

                  <form onSubmit={(e) => { e.preventDefault(); handleUpdateReturn(selectedReturn._id); }} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2">Estimated Resale Price ($)</label>
                      <input
                        type="number"
                        value={priceForm.estimatedPrice}
                        onChange={(e) => setPriceForm({ ...priceForm, estimatedPrice: e.target.value })}
                        className="w-full p-3 border rounded"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Status</label>
                      <select
                        value={priceForm.status}
                        onChange={(e) => setPriceForm({ ...priceForm, status: e.target.value })}
                        className="w-full p-3 border rounded"
                      >
                        <option value="pending">Pending Review</option>
                        <option value="approved">Approve</option>
                        <option value="listed">List for Resale</option>
                        <option value="rejected">Reject</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Admin Notes</label>
                      <textarea
                        value={priceForm.adminNotes}
                        onChange={(e) => setPriceForm({ ...priceForm, adminNotes: e.target.value })}
                        className="w-full p-3 border rounded"
                        rows="3"
                      />
                    </div>
                    <button type="submit" className="w-full bg-green-500 text-white py-3 rounded font-semibold hover:bg-green-600">Save & Update</button>
                  </form>
                </div>

                <div className="bg-gray-50 p-6 rounded shadow">
                  <h4 className="text-lg font-bold mb-4">Profit Breakdown</h4>
                  {priceForm.estimatedPrice && (
                    <>
                      <div className="bg-white p-4 rounded mb-4">
                        <p className="text-2xl font-bold text-gray-800">${priceForm.estimatedPrice}</p>
                        <p className="text-xs text-gray-500">Estimated Price</p>
                      </div>

                      {(() => {
                        const shares = calculateProfitShare(parseFloat(priceForm.estimatedPrice) || 0);
                        return (
                          <>
                            <div className="space-y-3">
                              <div className="bg-green-50 p-4 rounded border-l-4 border-green-500">
                                <p className="text-sm text-gray-600">Producer (70%)</p>
                                <p className="text-xl font-bold text-green-700">${shares.producer.toFixed(2)}</p>
                              </div>
                              <div className="bg-blue-50 p-4 rounded border-l-4 border-blue-500">
                                <p className="text-sm text-gray-600">Company (20%)</p>
                                <p className="text-xl font-bold text-blue-700">${shares.company.toFixed(2)}</p>
                              </div>
                              <div className="bg-orange-50 p-4 rounded border-l-4 border-orange-500">
                                <p className="text-sm text-gray-600">Customer Discount (10%)</p>
                                <p className="text-xl font-bold text-orange-700">${shares.discount.toFixed(2)}</p>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white p-6 rounded shadow text-center text-gray-600">
                <p>Select a return request from the "Return Requests" tab to estimate the price.</p>
              </div>
            )}
          </div>
        )}

        {/* Listed Products Tab */}
        {activeTab === 'products' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Listed Products for Resale</h2>
            {products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {products.map(p => (
                  <div key={p._id} className="bg-white p-4 rounded shadow">
                    {p.image && <img src={`http://localhost:5000/${p.image}`} alt={p.name} className="w-full h-40 object-cover rounded mb-2" />}
                    <h3 className="font-bold">{p.name}</h3>
                    <p className="text-sm text-gray-600">Category: {p.category}</p>
                    <p className="text-sm text-gray-600">Condition: {p.condition}</p>
                    <p className="font-bold text-green-600 my-2">${p.currentPrice}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-6 rounded shadow text-center text-gray-600">
                <p>No products listed for resale yet.</p>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Customer Orders</h2>
            {orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order._id} className="bg-white p-4 rounded shadow">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="font-bold">{order.product?.name || 'Unknown'}</p>
                        <p className="text-sm text-gray-600">Customer: {order.user?.name}</p>
                      </div>
                      <div>
                        <p className="text-sm"><strong>Status:</strong> {order.status}</p>
                        <p className="text-sm text-gray-600">{new Date(order.orderDate).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <select
                          defaultValue={order.status}
                          onChange={(e) => {
                            // Update status logic here
                          }}
                          className="p-2 border rounded text-sm"
                        >
                          <option value="pending">Pending</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-6 rounded shadow text-center text-gray-600">
                <p>No orders yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

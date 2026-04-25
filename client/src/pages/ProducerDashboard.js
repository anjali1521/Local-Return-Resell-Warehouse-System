import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const ProducerDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [returnRequests, setReturnRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('returns');
  const [analytics, setAnalytics] = useState({ totalReturns: 0, approvedCount: 0, conditionA: 0, conditionB: 0, conditionC: 0 });

  useEffect(() => {
    if (user?.role !== 'producer') {
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    fetchReturnRequests();
  }, []);

  const fetchReturnRequests = async () => {
    try {
      const { data } = await API.get('/returns/producer/approved');
      setReturnRequests(data);
      console.log("Producer Returns:", data); // 👈 ADD THIS
      // Calculate analytics
      const stats = {
        totalReturns: data.length,
        approvedCount: data.filter(r => r.status === 'approved').length,
        conditionA: data.filter(r => r.condition === 'A').length,
        conditionB: data.filter(r => r.condition === 'B').length,
        conditionC: data.filter(r => r.condition === 'C').length
      };
      setAnalytics(stats);
    } catch (err) {
      console.log(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-purple-600 text-white p-4 shadow">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Producer Dashboard</h1>
          <div className="space-x-4">
            <span className="text-sm">Welcome, {user?.name}</span>
            <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600">Logout</button>
          </div>
        </div>
      </nav>

      <div className="p-6">
        {/* Tabs */}
        <div className="mb-6 flex gap-4 border-b border-gray-300">
          <button
            onClick={() => setActiveTab('returns')}
            className={`px-6 py-3 font-semibold ${activeTab === 'returns' ? 'border-b-2 border-purple-600 text-purple-600' : 'text-gray-600'}`}
          >
            📥 Incoming Returns
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-6 py-3 font-semibold ${activeTab === 'analytics' ? 'border-b-2 border-purple-600 text-purple-600' : 'text-gray-600'}`}
          >
            📊 Analytics
          </button>
        </div>

        {/* Incoming Returns Tab */}
        {activeTab === 'returns' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Approved Customer Returns</h2>
            <p className="text-gray-600 mb-6">View customer returns that have been approved by admin for your quality assessment</p>
            
            {returnRequests.length > 0 ? (
              <div className="space-y-4">
                {returnRequests.map((ret, idx) => (
                  <div key={ret._id} className="bg-white p-6 rounded shadow hover:shadow-lg transition">
                    <div className="grid grid-cols-3 gap-6">
                      {ret.image && (
                        <div>
                          <img src={`http://localhost:5000/${ret.image}`} alt={ret.productName} className="w-full h-48 object-cover rounded" />
                        </div>
                      )}
                      <div className="col-span-2">
                        <h3 className="text-lg font-bold">{ret.productName}</h3>
                        <div className="grid grid-cols-2 gap-4 mt-2 text-sm">
                          <div>
                            <p className="text-gray-600"><strong>Category:</strong> {ret.category}</p>
                            <p className="text-gray-600"><strong>Condition:</strong> {ret.condition}</p>
                            <p className="text-gray-600"><strong>Estimated Price:</strong> ${ret.estimatedPrice || 'Pending'}</p>
                          </div>
                          <div>
                            <p className="text-gray-600"><strong>Customer:</strong> {ret.customer?.name}</p>
                            <p className="text-gray-600"><strong>Email:</strong> {ret.customer?.email}</p>
                            <p className="text-gray-600"><strong>Location:</strong> {ret.pincode}</p>
                          </div>
                        </div>
                        {ret.description && <p className="text-sm text-gray-700 mt-3"><strong>Description:</strong> {ret.description}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-6 rounded shadow text-center text-gray-600">
                <p>No approved returns at the moment.</p>
              </div>
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Return Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
              <div className="bg-white p-6 rounded shadow">
                <p className="text-gray-600 text-sm">Total Returns</p>
                <p className="text-3xl font-bold">{analytics.totalReturns}</p>
              </div>
              <div className="bg-white p-6 rounded shadow">
                <p className="text-gray-600 text-sm">Approved</p>
                <p className="text-3xl font-bold text-green-600">{analytics.approvedCount}</p>
              </div>
              <div className="bg-white p-6 rounded shadow">
                <p className="text-gray-600 text-sm">Condition A</p>
                <p className="text-3xl font-bold text-blue-600">{analytics.conditionA}</p>
              </div>
              <div className="bg-white p-6 rounded shadow">
                <p className="text-gray-600 text-sm">Condition B</p>
                <p className="text-3xl font-bold text-yellow-600">{analytics.conditionB}</p>
              </div>
              <div className="bg-white p-6 rounded shadow">
                <p className="text-gray-600 text-sm">Condition C</p>
                <p className="text-3xl font-bold text-red-600">{analytics.conditionC}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded shadow">
              <h3 className="text-lg font-bold mb-4">Return Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>Condition A (Like New)</span>
                  <div className="w-64 bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${analytics.totalReturns ? (analytics.conditionA / analytics.totalReturns) * 100 : 0}%` }}></div>
                  </div>
                  <span className="font-bold">{analytics.conditionA}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Condition B (Good)</span>
                  <div className="w-64 bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${analytics.totalReturns ? (analytics.conditionB / analytics.totalReturns) * 100 : 0}%` }}></div>
                  </div>
                  <span className="font-bold">{analytics.conditionB}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Condition C (Fair)</span>
                  <div className="w-64 bg-gray-200 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: `${analytics.totalReturns ? (analytics.conditionC / analytics.totalReturns) * 100 : 0}%` }}></div>
                  </div>
                  <span className="font-bold">{analytics.conditionC}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProducerDashboard;

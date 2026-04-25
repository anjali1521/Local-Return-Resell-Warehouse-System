import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [products, setProducts] = useState([]);
  const [returnHistory, setReturnHistory] = useState([]);
  const [location, setLocation] = useState({ latitude: null, longitude: null });
  const [activeTab, setActiveTab] = useState('browse');
  const [returnForm, setReturnForm] = useState({
    productName: '',
    category: '',
    condition: 'A',
    description: '',
    pincode: user?.pincode || '',
    latitude: user?.latitude || '',
    longitude: user?.longitude || ''
  });
  const [returnImage, setReturnImage] = useState(null);
  const [filters, setFilters] = useState({ category: '', condition: '', maxPrice: '' });

  useEffect(() => {
    if (user?.role !== 'customer') {
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    });
    fetchProducts();
    fetchReturnHistory();
  }, []);

  const fetchProducts = async () => {
    try {
      const params = { ...filters };
      if (location.latitude) params.latitude = location.latitude;
      if (location.longitude) params.longitude = location.longitude;
      const { data } = await API.get('/products', { params });
      setProducts(data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchReturnHistory = async () => {
    try {
    const res = await API.get("/returns/customer/my");

    console.log("RETURN DATA:", res.data);

    const data = Array.isArray(res.data)
      ? res.data
      : res.data.returns || res.data.data || [];

    setReturnHistory(data);

     } catch (err) {
    console.error(err);
    }
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(returnForm).forEach(key => formData.append(key, returnForm[key]));
    if (returnImage) formData.append('image', returnImage);
    try {
      await API.post('/returns', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      alert('Return request submitted successfully');
      setReturnForm({ productName: '', category: '', condition: 'A', description: '', pincode: user?.pincode || '', latitude: user?.latitude || '', longitude: user?.longitude || '' });
      setReturnImage(null);
      fetchReturnHistory();
    } catch (err) {
      alert('Failed to submit return request');
    }
  };

  const handleOrder = async (productId) => {
    try {
      await API.post('/orders', { productId });
      alert('Order placed successfully');
    } catch (err) {
      alert('Failed to place order');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white p-4 shadow">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Customer Dashboard</h1>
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
            onClick={() => setActiveTab('browse')}
            className={`px-6 py-3 font-semibold ${activeTab === 'browse' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
          >
            🛒 Browse Products
          </button>
          <button
            onClick={() => setActiveTab('return')}
            className={`px-6 py-3 font-semibold ${activeTab === 'return' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
          >
            🔄 Return/Sell Product
          </button>
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-6 py-3 font-semibold ${activeTab === 'tracking' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
          >
            📦 Track Requests
          </button>
        </div>

        {/* Browse Products Tab */}
        {activeTab === 'browse' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Available Products</h2>
            <div className="bg-white p-4 rounded shadow mb-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <input
                  placeholder="Category"
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="p-2 border rounded"
                />
                <select value={filters.condition} onChange={(e) => setFilters({ ...filters, condition: e.target.value })} className="p-2 border rounded">
                  <option value="">All Conditions</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                </select>
                <input
                  type="number"
                  placeholder="Max Price"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="p-2 border rounded"
                />
                <button onClick={fetchProducts} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Filter</button>
              </div>
            </div>

            {location.latitude && (
              <div className="mb-6 bg-white p-4 rounded shadow" style={{ height: '400px' }}>
                <MapContainer center={[location.latitude, location.longitude]} zoom={13} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  {products.map(p => p.latitude && p.longitude && (
                    <Marker key={p._id} position={[p.latitude, p.longitude]}>
                      <Popup>{p.name} - ${p.currentPrice}</Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            )}

            {products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {products.map(p => (
                  <div key={p._id} className="bg-white p-4 rounded shadow hover:shadow-lg transition">
                    {p.image && <img src={`http://localhost:5000/${p.image}`} alt={p.name} className="w-full h-48 object-cover rounded mb-2" />}
                    <h3 className="text-lg font-bold">{p.name}</h3>
                    <p className="text-sm text-gray-600">Category: {p.category}</p>
                    <p className="text-sm text-gray-600">Condition: {p.condition}</p>
                    <p className="text-xl font-bold text-green-600 my-2">${p.currentPrice}</p>
                    <div className="space-y-2">
                      <Link to={`/product/${p._id}`} className="block text-center bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300">View Details</Link>
                      <button onClick={() => handleOrder(p._id)} className="w-full bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">Buy Now</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-6 rounded shadow text-center text-gray-600">
                <p>No products available for your location and filters.</p>
              </div>
            )}
          </div>
        )}

        {/* Return/Sell Product Tab */}
        {activeTab === 'return' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Submit Return Request</h2>
            <div className="bg-white p-6 rounded shadow max-w-2xl">
              <form onSubmit={handleSubmitReturn} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Product Name"
                    value={returnForm.productName}
                    onChange={(e) => setReturnForm({ ...returnForm, productName: e.target.value })}
                    className="p-2 border rounded"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={returnForm.category}
                    onChange={(e) => setReturnForm({ ...returnForm, category: e.target.value })}
                    className="p-2 border rounded"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <select
                    value={returnForm.condition}
                    onChange={(e) => setReturnForm({ ...returnForm, condition: e.target.value })}
                    className="p-2 border rounded"
                    required
                  >
                    <option value="A">Condition A (Like New)</option>
                    <option value="B">Condition B (Good)</option>
                    <option value="C">Condition C (Fair)</option>
                  </select>
                  <input
                    type="file"
                    onChange={(e) => setReturnImage(e.target.files[0])}
                    className="p-2 border rounded"
                    accept="image/*"
                  />
                </div>
                <textarea
                  placeholder="Description (Optional)"
                  value={returnForm.description}
                  onChange={(e) => setReturnForm({ ...returnForm, description: e.target.value })}
                  className="w-full p-2 border rounded"
                  rows="3"
                />
                <div className="grid grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Pincode"
                    value={returnForm.pincode}
                    onChange={(e) => setReturnForm({ ...returnForm, pincode: e.target.value })}
                    className="p-2 border rounded"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Latitude"
                    value={returnForm.latitude}
                    onChange={(e) => setReturnForm({ ...returnForm, latitude: e.target.value })}
                    className="p-2 border rounded"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Longitude"
                    value={returnForm.longitude}
                    onChange={(e) => setReturnForm({ ...returnForm, longitude: e.target.value })}
                    className="p-2 border rounded"
                    required
                  />
                </div>
                <button type="submit" className="w-full bg-blue-500 text-white px-4 py-3 rounded font-semibold hover:bg-blue-600">Submit Return Request</button>
              </form>
            </div>
          </div>
        )}

        {/* Track Requests Tab */}
        {activeTab === 'tracking' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Your Return Requests</h2>
            {Array.isArray(returnHistory) && returnHistory.length > 0 ? (
              <div className="space-y-4">
                {Array.isArray(returnHistory) && returnHistory.map(ret => (
                  <div key={ret._id} className="bg-white p-4 rounded shadow">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="font-bold">{ret.productName}</p>
                        <p className="text-sm text-gray-600">Category: {ret.category}</p>
                        <p className="text-sm text-gray-600">Condition: {ret.condition}</p>
                      </div>
                      <div>
                        <p className="text-sm"><strong>Status:</strong> <span className={`px-2 py-1 rounded text-white text-xs font-semibold ${ret.status === 'pending' ? 'bg-yellow-500' : ret.status === 'approved' ? 'bg-blue-500' : ret.status === 'listed' ? 'bg-green-500' : 'bg-red-500'}`}>{ret.status.toUpperCase()}</span></p>
                        {ret.estimatedPrice && <p className="text-sm font-bold">Estimated Price: ${ret.estimatedPrice}</p>}
                        <p className="text-xs text-gray-500">{new Date(ret.submittedDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    {ret.adminNotes && <p className="text-sm text-gray-600 mt-2"><strong>Admin Notes:</strong> {ret.adminNotes}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-6 rounded shadow text-center text-gray-600">
                <p>You haven't submitted any return requests yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;

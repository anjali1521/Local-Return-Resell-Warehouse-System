import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [location, setLocation] = useState({ latitude: null, longitude: null });
  const [filters, setFilters] = useState({ category: '', condition: '', maxPrice: '' });

  useEffect(() => {
    if (user?.role === 'admin') {
      navigate('/admin');
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    });
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [location, filters]);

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

  const handleOrder = async (productId) => {
    try {
      await API.post('/orders', { productId });
      alert('Order placed');
    } catch (err) {
      alert('Order failed');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl mb-4">Dashboard</h1>
      {user?.role === 'admin' && <Link to="/admin" className="bg-red-500 text-white px-4 py-2 rounded">Admin Panel</Link>}
      <div className="mb-4">
        <input placeholder="Category" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="p-2 border mr-2" />
        <select value={filters.condition} onChange={(e) => setFilters({ ...filters, condition: e.target.value })} className="p-2 border mr-2">
          <option value="">All Conditions</option>
          <option value="A">A</option>
          <option value="B">B</option>
          <option value="C">C</option>
        </select>
        <input type="number" placeholder="Max Price" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} className="p-2 border" />
      </div>
      {location.latitude && (
        <MapContainer center={[location.latitude, location.longitude]} zoom={13} style={{ height: '400px', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {products.map(p => (
            <Marker key={p._id} position={[p.latitude, p.longitude]}>
              <Popup>
                  {p.name} <br/>
                 ₹{p.finalPrice} <br/>
                 {p.distance?.toFixed(2)} km away
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      )}
      {products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {products.map(p => (
            <div key={p._id} className="bg-white p-4 rounded shadow">
              {p.image && <img src={`http://localhost:5000/${p.image}`} alt={p.name} className="w-full h-32 object-cover mb-2" />}
              <h3 className="text-lg font-bold">{p.name}</h3>
              <p>Category: {p.category}</p>
              <p>Condition: {p.condition}</p>
              <p>Warehouse: {p.warehouse?.name}</p>
              <p>Distance: {p.distance?.toFixed(2)} km</p>
              <p>Shipping: ₹{Math.round(p.shippingCost || 0)}</p>
              <p className="font-bold text-green-600">
              Total Price: ₹{p.finalPrice}
              </p>
              console.log(products);
              <Link to={`/product/${p._id}`} className="text-blue-500">View Details</Link>
              <button onClick={() => handleOrder(p._id)} className="bg-blue-500 text-white px-4 py-2 rounded ml-2">Buy</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-6 rounded shadow mt-4 text-center text-gray-600">No products are available yet. Please check back later or ask an admin to add products.</div>
      )}
    </div>
  );
};

export default Dashboard;
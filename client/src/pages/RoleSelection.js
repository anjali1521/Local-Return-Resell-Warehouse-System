import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

const RoleSelection = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer', pincode: '', latitude: '', longitude: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      let data;
      if (isLogin) {
        const res = await API.post('/auth/login', { email: form.email, password: form.password });
        data = res.data;
      } else {
        const res = await API.post('/auth/register', form);
        data = res.data;
      }
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Navigate based on role
      if (data.user.role === 'admin') {
        navigate('/admin-dashboard');
      } else if (data.user.role === 'producer') {
        navigate('/producer-dashboard');
      } else {
        navigate('/customer-dashboard');
      }
    } catch (err) {
      setError(isLogin ? 'Login failed' : 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-500 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-8">
        <h1 className="text-3xl font-bold text-center mb-2">ReLocal</h1>
        <p className="text-center text-gray-600 mb-6">Local Return Resell Warehouse System</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <input 
                type="text" 
                placeholder="Full Name" 
                value={form.name} 
                onChange={(e) => setForm({ ...form, name: e.target.value })} 
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500" 
                required={!isLogin}
              />
              <select 
                value={form.role} 
                onChange={(e) => setForm({ ...form, role: e.target.value })} 
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              >
                <option value="customer">Customer (Buy/Return Products)</option>
                <option value="producer">Producer (View Returns)</option>
              </select>
              <input 
                type="text" 
                placeholder="Pincode" 
                value={form.pincode} 
                onChange={(e) => setForm({ ...form, pincode: e.target.value })} 
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              />
              <input 
                type="number" 
                placeholder="Latitude" 
                value={form.latitude} 
                onChange={(e) => setForm({ ...form, latitude: e.target.value })} 
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              />
              <input 
                type="number" 
                placeholder="Longitude" 
                value={form.longitude} 
                onChange={(e) => setForm({ ...form, longitude: e.target.value })} 
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              />
            </>
          )}
          
          <input 
            type="email" 
            placeholder="Email" 
            value={form.email} 
            onChange={(e) => setForm({ ...form, email: e.target.value })} 
            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500" 
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={form.password} 
            onChange={(e) => setForm({ ...form, password: e.target.value })} 
            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500" 
            required
          />
          
          {error && <p className="text-red-500 text-sm">{error}</p>}
          
          <button type="submit" className="w-full bg-blue-500 text-white p-3 rounded font-semibold hover:bg-blue-600">
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>
        
        <div className="text-center mt-6">
          <p className="text-gray-600">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button 
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setForm({ name: '', email: '', password: '', role: 'customer', pincode: '', latitude: '', longitude: '' });
              }}
              className="text-blue-500 font-semibold hover:underline"
            >
              {isLogin ? 'Sign up' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;

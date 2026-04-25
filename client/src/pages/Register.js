import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import API from '../services/api';

const Register = () => {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role') || 'user';
  const [form, setForm] = useState({ name: '', email: '', password: '', pincode: '', latitude: '', longitude: '', role: roleParam });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/register', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      alert('Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-md">
        <h2 className="text-2xl mb-4">Register</h2>
        <p className="text-sm text-gray-600 mb-4">Signing up as: <strong>{roleParam === 'admin' ? 'Admin' : 'Consumer'}</strong></p>
        <input type="text" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full p-2 mb-4 border" required />
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-2 mb-4 border" required />
        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full p-2 mb-4 border" required />
        <input type="text" placeholder="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="w-full p-2 mb-4 border" />
        <input type="number" placeholder="Latitude" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="w-full p-2 mb-4 border" />
        <input type="number" placeholder="Longitude" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="w-full p-2 mb-4 border" />
        <button type="submit" className="w-full bg-green-500 text-white p-2">Register</button>
        <p className="text-sm text-gray-600 mt-4">Already registered? <Link to={`/login?role=${roleParam}`} className="text-blue-500">Login instead</Link></p>
      </form>
    </div>
  );
};

export default Register;
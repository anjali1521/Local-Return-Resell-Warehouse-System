import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import API from '../services/api';

const Login = () => {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role') || 'user';
  const [form, setForm] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const { data } = await API.post('/auth/login', form);

    console.log("LOGIN DATA:", data);

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    const role = data.user?.role || data.role;

    if (role === 'admin') {
      navigate('/admin-dashboard');
    } else if (role === 'user') {
      navigate('/customer-dashboard');
    } else if (role === 'producer') {
      navigate('/producer-dashboard');
    } else {
      alert("Unknown role");
    }

  } catch (err) {
    console.error(err);
    alert('Login failed');
  }
};
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-md">
        <h2 className="text-2xl mb-4">Login</h2>
        <p className="text-sm text-gray-600 mb-4">Signing in as: <strong>{roleParam === 'admin' ? 'Admin' : 'Consumer'}</strong></p>
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-2 mb-4 border" required />
        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full p-2 mb-4 border" required />
        <button type="submit" className="w-full bg-blue-500 text-white p-2">Login</button>
        <p className="text-sm text-gray-600 mt-4">Need to register? <Link to={`/register?role=${roleParam}`} className="text-green-500">Sign up here</Link></p>
      </form>
    </div>
  );
};

export default Login;
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Welcome to ReLocal</h1>
        <p className="text-gray-600 mb-8">Local Return Resell Warehouse System</p>
        <div className="space-x-4">
          <Link to="/login" className="bg-blue-500 text-white px-4 py-2 rounded">Login</Link>
          <Link to="/register" className="bg-green-500 text-white px-4 py-2 rounded">Register</Link>
        </div>
      </div>
    </div>
  );
};

export default Landing;
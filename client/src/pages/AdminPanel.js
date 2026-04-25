import { useState, useEffect } from 'react';
import API from '../services/api';

const AdminPanel = () => {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]); // ✅ NEW

  const [newProduct, setNewProduct] = useState({
    name: '',
    category: '',
    originalPrice: '',
    condition: '',
    pincode: '',
    latitude: '',
    longitude: ''
  });

  const [newWarehouse, setNewWarehouse] = useState({
    name: '',
    pincode: '',
    latitude: '',
    longitude: '',
    capacity: ''
  });

  const [image, setImage] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pRes, wRes, oRes, rRes] = await Promise.all([
        API.get('/products'),
        API.get('/warehouses'),
        API.get('/orders'),
        API.get('/returns') // ✅ NEW
      ]);

      setProducts(pRes.data);
      setWarehouses(wRes.data);
      setOrders(oRes.data);
      setReturns(rRes.data); // ✅ NEW

    } catch (err) {
      console.log(err);
    }
  };

  // ✅ ADD PRODUCT
  const handleAddProduct = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    Object.keys(newProduct).forEach(key => formData.append(key, newProduct[key]));
    if (image) formData.append('image', image);

    try {
      await API.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      fetchData();
      setNewProduct({
        name: '',
        category: '',
        originalPrice: '',
        condition: '',
        pincode: '',
        latitude: '',
        longitude: ''
      });
      setImage(null);

    } catch (err) {
      alert('Add product failed');
    }
  };

  // ✅ ADD WAREHOUSE
  const handleAddWarehouse = async (e) => {
    e.preventDefault();
    try {
      await API.post('/warehouses', newWarehouse);
      fetchData();

      setNewWarehouse({
        name: '',
        pincode: '',
        latitude: '',
        longitude: '',
        capacity: ''
      });

    } catch (err) {
      alert('Add warehouse failed');
    }
  };

  // ✅ UPDATE ORDER
  const updateOrderStatus = async (id, status) => {
    try {
      await API.put(`/orders/${id}/status`, { status });
      fetchData();
    } catch (err) {
      alert('Update failed');
    }
  };

  // ✅ APPROVE / REJECT RETURNS
  const handleReturnUpdate = async (id, status) => {
    try {
      await API.put(`/returns/${id}`, {
        status,
        estimatedPrice: 100, // you can improve later
        adminNotes: "Checked by admin"
      });

      fetchData();
    } catch (err) {
      alert("Update failed");
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl mb-4">Admin Panel</h1>

      {/* ---------------- ADD PRODUCT ---------------- */}
      <div className="mb-8">
        <h2 className="text-xl mb-2">Add Product</h2>

        <form onSubmit={handleAddProduct} className="bg-white p-4 rounded shadow">
          <input type="text" placeholder="Name" value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            className="p-2 border mr-2" required />

          <input type="text" placeholder="Category" value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            className="p-2 border mr-2" required />

          <input type="number" placeholder="Original Price" value={newProduct.originalPrice}
            onChange={(e) => setNewProduct({ ...newProduct, originalPrice: e.target.value })}
            className="p-2 border mr-2" required />

          <select value={newProduct.condition}
            onChange={(e) => setNewProduct({ ...newProduct, condition: e.target.value })}
            className="p-2 border mr-2" required>
            <option value="">Condition</option>
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
          </select>

          <input type="text" placeholder="Pincode" value={newProduct.pincode}
            onChange={(e) => setNewProduct({ ...newProduct, pincode: e.target.value })}
            className="p-2 border mr-2" />

          <input type="number" placeholder="Latitude" value={newProduct.latitude}
            onChange={(e) => setNewProduct({ ...newProduct, latitude: e.target.value })}
            className="p-2 border mr-2" />

          <input type="number" placeholder="Longitude" value={newProduct.longitude}
            onChange={(e) => setNewProduct({ ...newProduct, longitude: e.target.value })}
            className="p-2 border mr-2" />

          <input type="file" onChange={(e) => setImage(e.target.files[0])} className="p-2 mr-2" />

          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
            Add Product
          </button>
        </form>
      </div>

      {/* ---------------- RETURNS SECTION ---------------- */}
      <div className="mb-8">
        <h2 className="text-xl mb-2">Return Requests</h2>

        {returns.map(r => (
          <div key={r._id} className="bg-white p-4 rounded shadow mb-3">

            <p><strong>Product:</strong> {r.productName}</p>
            <p><strong>Category:</strong> {r.category}</p>
            <p><strong>Condition:</strong> {r.condition}</p>
            <p><strong>Status:</strong> {r.status}</p>

            {r.image && (
              <img
                src={`http://localhost:5000/${r.image}`}
                alt="product"
                className="w-32 h-32 object-cover mt-2"
              />
            )}

            <div className="mt-3">
              <button
                onClick={() => handleReturnUpdate(r._id, "approved")}
                className="bg-green-500 text-white px-3 py-1 mr-2 rounded"
              >
                Approve
              </button>

              <button
                onClick={() => handleReturnUpdate(r._id, "rejected")}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Reject
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* ---------------- PRODUCTS ---------------- */}
      <div className="mb-8">
        <h2 className="text-xl mb-2">Products</h2>
        <ul>
          {products.map(p => (
            <li key={p._id}>
              {p.name} - {p.condition} - ${p.currentPrice}
            </li>
          ))}
        </ul>
      </div>

      {/* ---------------- WAREHOUSES ---------------- */}
      <div className="mb-8">
        <h2 className="text-xl mb-2">Warehouses</h2>
        <ul>
          {warehouses.map(w => (
            <li key={w._id}>
              {w.name} - {w.currentStock}/{w.capacity}
            </li>
          ))}
        </ul>
      </div>

      {/* ---------------- ORDERS ---------------- */}
      <div>
        <h2 className="text-xl mb-2">Orders</h2>
        <ul>
          {orders.map(o => (
            <li key={o._id}>
              {o.product.name} - {o.status}
              <select
                value={o.status}
                onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                className="ml-2 p-1 border"
              >
                <option value="pending">Pending</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
              </select>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminPanel;
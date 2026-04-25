import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../services/api';

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await API.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchProduct();
  }, [id]);

  const handleOrder = async () => {
    try {
      await API.post('/orders', { productId: id });
      alert('Order placed');
    } catch (err) {
      alert('Order failed');
    }
  };

  if (!product) return <div>Loading...</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl mb-4">{product.name}</h1>
      {product.image && <img src={`http://localhost:5000/${product.image}`} alt={product.name} className="w-full h-64 object-cover mb-4" />}
      <p>Category: {product.category}</p>
      <p>Condition: {product.condition}</p>
      <p>Original Price: ${product.originalPrice}</p>
      <p>Current Price: ${product.currentPrice}</p>
      <p>Warehouse: {product.warehouse.name}</p>
      <button onClick={handleOrder} className="bg-blue-500 text-white px-4 py-2 rounded">Buy Now</button>
    </div>
  );
};

export default ProductDetails;
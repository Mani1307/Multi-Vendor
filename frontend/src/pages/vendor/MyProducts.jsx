import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Package } from 'lucide-react';

const MyProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/product/my', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setProducts(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [user.token]);

  if (loading) return <div className="text-center py-10">Loading products...</div>;

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="flex items-center justify-between mb-6 px-1">
        <h1 className="text-2xl font-bold text-gray-900">My Products</h1>
      </div>
      
      {products.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 mx-1">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-base text-gray-500 font-medium">You haven't added any products yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 px-1">
          {products.map(product => (
            <div key={product._id} className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex items-center gap-4">
              <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 relative">
                <img src={`http://localhost:5000${product.image}`} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-gray-900 truncate">{product.name}</h3>
                <p className="text-xs text-gray-500 mb-1">{product.category}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-lg font-extrabold text-gray-900">₹{product.price}</span>
                  <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded-md">{product.quantity} in stock</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyProducts;

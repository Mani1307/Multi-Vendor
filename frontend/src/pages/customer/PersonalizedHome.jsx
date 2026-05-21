import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Sparkles, MapPin } from 'lucide-react';

const PersonalizedHome = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/ai/recommendations');
        setRecommendations(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching recommendations:', err);
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
          <Sparkles size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Personalized for You</h1>
          <p className="text-gray-500">AI-driven recommendations based on your activity</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10">Loading AI Feed...</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {recommendations.map(product => (
            <Link key={product._id} to={`/shop/${product.shop._id}`} className="block group">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                <div className="h-48 bg-gray-200 overflow-hidden">
                  {product.image ? (
                    <img src={`http://localhost:5000${product.image}`} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-500 mb-2 flex items-center gap-1">
                    <MapPin size={12} /> {product.shop?.shopName}
                  </p>
                  <p className="font-bold text-indigo-600">₹{product.price}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default PersonalizedHome;

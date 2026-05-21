import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Store, MapPin, Search } from 'lucide-react';

const AllShops = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchShops = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/shop');
        setShops(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchShops();
  }, []);

  const filteredShops = shops.filter(shop => 
    shop.shopName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    shop.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="text-center py-10">Loading shops...</div>;

  return (
    <div className="max-w-md mx-auto pb-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 px-1">All Shops</h1>
      
      <div className="mb-6 relative px-1">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          className="block w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
          placeholder="Search shops..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {filteredShops.length === 0 ? (
        <p className="text-gray-500 text-center mt-10">No shops available right now.</p>
      ) : (
        <div className="flex flex-col gap-4 px-1">
          {filteredShops.map(shop => (
            <Link to={`/shop/${shop._id}`} key={shop._id} className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex items-center gap-4">
              <div className="bg-gray-100 min-w-[70px] h-[70px] rounded-xl flex items-center justify-center text-indigo-400 overflow-hidden relative">
                <Store className="w-8 h-8" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-gray-900 truncate">{shop.shopName}</h3>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1 truncate"><MapPin className="w-3 h-3 flex-shrink-0" /> {shop.address}</p>
                <p className="text-xs text-gray-600 line-clamp-1 mt-1.5">{shop.description || 'All daily needs available'}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default AllShops;

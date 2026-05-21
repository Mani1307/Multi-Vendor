import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Mic, Search, Store, Package } from 'lucide-react';
import { Link } from 'react-router-dom';

const VoiceSearch = () => {
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [results, setResults] = useState({ shops: [], products: [] });
  const [loading, setLoading] = useState(false);
  const { user } = useContext(AuthContext);

  let recognition = null;
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
  }

  const startListening = () => {
    if (!recognition) return alert('Voice search not supported in this browser.');
    setIsListening(true);
    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      handleSearch(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
  };

  const handleSearch = async (searchQuery = query) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const [shopsRes, productsRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/search/shops?q=${searchQuery}`, { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get(`http://localhost:5000/api/search/products?q=${searchQuery}`, { headers: { Authorization: `Bearer ${user.token}` } })
      ]);
      setResults({ shops: shopsRes.data, products: productsRes.data });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="text-center py-8">
        <button 
          onClick={isListening ? () => recognition?.stop() : startListening}
          className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 transition-all duration-300 shadow-lg ${isListening ? 'bg-red-500 scale-110 shadow-red-200' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'}`}
        >
          <Mic className="w-10 h-10 text-white" />
        </button>
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          {isListening ? 'Listening...' : 'Tap to search with voice'}
        </h2>
        <p className="text-gray-500 text-sm">Or type your query below</p>
      </div>

      <div className="relative px-2 mb-8">
        <input 
          type="text" 
          placeholder="Search for products or shops..." 
          className="w-full pl-12 pr-4 py-4 rounded-2xl border-none shadow-sm text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 text-base font-medium"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <Search className="absolute left-6 top-4 w-6 h-6 text-gray-400" />
      </div>

      <div className="px-1 space-y-6">
        {loading && <p className="text-center text-gray-500 font-medium animate-pulse">Searching...</p>}
        
        {!loading && query && results.shops.length === 0 && results.products.length === 0 && (
          <p className="text-center text-gray-500 font-medium">No results found for "{query}"</p>
        )}

        {/* Shop Results */}
        {!loading && results.shops.length > 0 && (
          <div>
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><Store className="w-4 h-4 text-indigo-500"/> Shops ({results.shops.length})</h3>
            <div className="space-y-3">
              {results.shops.map(shop => (
                <Link key={shop._id} to={`/shop/${shop._id}`} className="block bg-white p-4 rounded-2xl shadow-sm border border-gray-100 hover:border-indigo-200 transition-colors">
                  <h4 className="font-bold text-gray-900">{shop.shopName}</h4>
                  <p className="text-sm text-gray-500 mt-1 truncate">{shop.description || shop.address}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Product Results */}
        {!loading && results.products.length > 0 && (
          <div>
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><Package className="w-4 h-4 text-indigo-500"/> Products ({results.products.length})</h3>
            <div className="space-y-3">
              {results.products.map(product => (
                <Link key={product._id} to={`/shop/${product.shop?._id}`} className="flex items-center gap-4 bg-white p-3 rounded-2xl shadow-sm border border-gray-100 hover:border-indigo-200 transition-colors">
                  <div className="w-14 h-14 bg-gray-100 rounded-xl flex-shrink-0 overflow-hidden">
                    {product.image ? <img src={`http://localhost:5000${product.image}`} alt={product.name} className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 truncate">{product.name}</h4>
                    <p className="text-xs text-gray-500">at {product.shop?.shopName}</p>
                  </div>
                  <p className="font-bold text-indigo-600 shrink-0">₹{product.price}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceSearch;

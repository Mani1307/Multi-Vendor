import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, ArrowLeft, Star, MessageSquare, ShoppingCart, X, Plus, Minus, CheckCircle, Megaphone, Info } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';

const ShopDetails = () => {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [addedToast, setAddedToast] = useState(false);
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const openProduct = (product) => {
    setSelectedProduct(product);
    setQty(1);
  };

  const closeProduct = () => {
    setSelectedProduct(null);
  };

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) {
      addToCart(selectedProduct, shop._id);
    }
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 1500);
    closeProduct();
  };

  useEffect(() => {
    fetchShopData();
  }, [id]);

  const fetchShopData = async () => {
    try {
      const [shopRes, productsRes, reviewsRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/shop/${id}`),
        axios.get(`http://localhost:5000/api/shop/${id}/products`),
        axios.get(`http://localhost:5000/api/reviews/shop/${id}`)
      ]);
      setShop(shopRes.data);
      setProducts(productsRes.data);
      setReviews(reviewsRes.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return alert('Please login to review');
    try {
      await axios.post('http://localhost:5000/api/reviews/add', {
        shopId: id,
        rating,
        comment
      }, { headers: { Authorization: `Bearer ${user.token}` } });
      setComment('');
      fetchShopData(); // Refresh reviews and shop rating
    } catch (err) {
      alert(err.response?.data?.msg || 'Error adding review');
    }
  };

  if (loading) return <div className="text-center py-10">Loading...</div>;
  if (!shop) return <div className="text-center py-10">Shop not found.</div>;

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="mb-6 px-1 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50 text-gray-700">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 truncate max-w-[200px]">{shop.shopName}</h1>
        </div>
        <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
          <Star className="w-4 h-4 text-yellow-500 fill-current" />
          <span className="font-bold text-yellow-700 text-sm">{shop.rating?.toFixed(1) || '0.0'} ({shop.totalReviews || 0})</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6 mx-1 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-10"></div>
        <div className="flex flex-col gap-2 text-gray-600 mb-4">
          <p className="flex items-center gap-2 text-sm font-medium"><MapPin className="w-4 h-4 text-indigo-500" /> {shop.address}</p>
          <p className="flex items-center gap-2 text-sm font-medium"><Phone className="w-4 h-4 text-indigo-500" /> {shop.contactNumber}</p>
          {shop.gstNo && <p className="flex items-center gap-2 text-xs font-bold text-gray-500 mt-1"><Info className="w-3 h-3 text-gray-400" /> GSTIN: {shop.gstNo}</p>}
        </div>
        <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
          <p className="text-sm text-gray-700 italic">"{shop.description || 'All daily needs available at best prices'}"</p>
        </div>
      </div>

      {/* Broadcast Announcement Banner */}
      {shop.announcement && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-4 mb-8 mx-1 text-white shadow-lg shadow-blue-200 relative overflow-hidden animate-fade-in">
          <div className="absolute right-0 top-0 w-24 h-24 bg-white/10 rounded-bl-[80px] blur-sm"></div>
          <div className="absolute -left-4 -bottom-4 w-16 h-16 bg-white/10 rounded-full blur-md"></div>
          <div className="flex items-start gap-3 relative z-10">
            <div className="bg-white/20 p-2 rounded-full">
              <Megaphone className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <p className="font-extrabold text-sm mb-0.5">Store Update</p>
              <p className="text-sm text-blue-50 leading-snug">{shop.announcement}</p>
            </div>
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold text-gray-900 mb-4 px-1">Products ({products.length})</h2>
      {products.length === 0 ? (
        <p className="text-gray-500 text-center mt-6 mb-8 bg-gray-50 py-10 rounded-2xl border border-gray-100">This shop hasn't added any products yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-1 mb-10">
          {products.map(product => (
            <div
              key={product._id}
              onClick={() => openProduct(product)}
              className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex flex-col cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all active:scale-[0.98] group relative"
            >
              <div className="w-full aspect-square bg-gray-50 rounded-xl overflow-hidden mb-3 relative">
                {product.image ? <img src={`http://localhost:5000${product.image}`} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center text-gray-300">No Image</div>}
                {product.quantity <= 0 && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center">
                    <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm">SOLD OUT</span>
                  </div>
                )}
              </div>
              <div className="flex-1 flex flex-col">
                <p className="text-[10px] font-bold text-indigo-500 mb-0.5 uppercase tracking-wider">{product.category}</p>
                <h3 className="text-sm font-bold text-gray-900 line-clamp-2 leading-tight mb-1">{product.name}</h3>
                <p className="text-xs text-gray-400 mb-2">{product.quantity} in stock</p>
                
                <div className="mt-auto flex items-center justify-between">
                  <span className="text-sm font-extrabold text-gray-900">₹{product.price}</span>
                  <button className="bg-indigo-50 text-indigo-700 p-1.5 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reviews Section */}
      <h2 className="text-xl font-bold text-gray-900 mb-4 px-1 flex items-center gap-2"><MessageSquare className="w-5 h-5 text-indigo-600" /> Reviews</h2>
      
      {/* Add Review Form */}
      {user && user.role === 'customer' && (
        <form onSubmit={submitReview} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mx-1 mb-6">
          <h3 className="font-bold text-sm text-gray-900 mb-3">Write a review</h3>
          <div className="flex items-center gap-2 mb-3">
            {[1, 2, 3, 4, 5].map(star => (
              <Star 
                key={star} 
                onClick={() => setRating(star)}
                className={`w-6 h-6 cursor-pointer ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
              />
            ))}
          </div>
          <textarea 
            required 
            value={comment} 
            onChange={e => setComment(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-xl text-sm mb-3 focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Share your experience..."
            rows="3"
          />
          <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-2 rounded-xl text-sm hover:bg-indigo-700">Submit Review</button>
        </form>
      )}

      {/* Review List */}
      <div className="px-1 space-y-4">
        {reviews.length === 0 ? (
          <p className="text-gray-500 text-center text-sm py-4">No reviews yet.</p>
        ) : (
          reviews.map(review => (
            <div key={review._id} className="bg-white p-4 rounded-2xl border border-gray-50 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <p className="font-bold text-gray-900 text-sm">{review.user?.name || 'Customer'}</p>
                <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded text-xs text-yellow-700 font-bold border border-yellow-100">
                  <Star className="w-3 h-3 fill-current" /> {review.rating}
                </div>
              </div>
              <p className="text-sm text-gray-600">{review.comment}</p>
            </div>
          ))
        )}
      </div>
      {/* Added-to-cart toast */}
      {addedToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 z-50 animate-bounce">
          <CheckCircle className="w-5 h-5" /> Added to cart!
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={closeProduct}>
          <div
            className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Product Image */}
            <div className="relative h-56 bg-gray-100">
              {selectedProduct.image ? (
                <img src={`http://localhost:5000${selectedProduct.image}`} alt={selectedProduct.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-lg">No image</div>
              )}
              <button
                onClick={closeProduct}
                className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur rounded-full shadow hover:bg-white transition-colors"
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            {/* Product Info */}
            <div className="p-5">
              <div className="flex items-start justify-between mb-1">
                <h2 className="text-xl font-bold text-gray-900">{selectedProduct.name}</h2>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium">{selectedProduct.category}</span>
              </div>
              <p className="text-sm text-gray-500 mb-4">{selectedProduct.description || 'Fresh quality product from this shop.'}</p>

              <div className="flex items-center justify-between mb-6">
                <span className="text-2xl font-extrabold text-gray-900">₹{selectedProduct.price}</span>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${selectedProduct.quantity > 0 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                  {selectedProduct.quantity > 0 ? `${selectedProduct.quantity} in stock` : 'Out of stock'}
                </span>
              </div>

              {/* Quantity Selector */}
              {user?.role === 'customer' && selectedProduct.quantity > 0 && (
                <>
                  <div className="flex items-center justify-between mb-5 bg-gray-50 p-3 rounded-xl border border-gray-200">
                    <span className="text-sm font-semibold text-gray-700">Quantity</span>
                    <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200">
                      <button
                        onClick={() => setQty(q => Math.max(1, q - 1))}
                        className="p-2 text-gray-600 hover:text-indigo-600 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center font-bold text-sm">{qty}</span>
                      <button
                        onClick={() => setQty(q => Math.min(selectedProduct.quantity, q + 1))}
                        className="p-2 text-gray-600 hover:text-indigo-600 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl text-base hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 active:scale-[0.98]"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Add to Cart — ₹{(selectedProduct.price * qty).toFixed(2)}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopDetails;

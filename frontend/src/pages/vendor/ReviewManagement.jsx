import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { MessageSquare, Star } from 'lucide-react';

const ReviewManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const shopRes = await axios.get('http://localhost:5000/api/shop/my', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (shopRes.data) {
          const reviewsRes = await axios.get(`http://localhost:5000/api/reviews/shop/${shopRes.data._id}`);
          setReviews(reviewsRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [user.token]);

  if (loading) return <div className="text-center py-10">Loading...</div>;

  const averageRating = reviews.length ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : '0.0';

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6 px-1">
        <MessageSquare className="w-6 h-6 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-900">Reviews & Ratings</h1>
      </div>

      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-6 text-white shadow-lg mb-8 mx-1 text-center relative overflow-hidden">
         <div className="absolute top-0 left-0 w-32 h-32 bg-white opacity-5 rounded-full -ml-10 -mt-10 blur-xl"></div>
         <p className="text-indigo-100 font-medium mb-1 relative z-10">Average Rating</p>
         <div className="flex items-center justify-center gap-2 mb-2 relative z-10">
           <h2 className="text-5xl font-extrabold">{averageRating}</h2>
           <Star className="w-8 h-8 text-yellow-400 fill-current" />
         </div>
         <p className="text-indigo-100 text-sm relative z-10">Based on {reviews.length} reviews</p>
      </div>

      <div className="px-1 space-y-4">
        {reviews.length === 0 ? (
          <p className="text-center text-gray-500 py-6 bg-white rounded-2xl border border-gray-100 shadow-sm">No reviews yet.</p>
        ) : (
          reviews.map(review => (
            <div key={review._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <p className="font-bold text-gray-900">{review.user?.name || 'Customer'}</p>
                <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded text-xs text-yellow-700 font-bold border border-yellow-100">
                  <Star className="w-3 h-3 fill-current" /> {review.rating}
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-xl">{review.comment}</p>
              <p className="text-xs text-gray-400 mt-3 text-right">{new Date(review.createdAt).toLocaleDateString()}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewManagement;

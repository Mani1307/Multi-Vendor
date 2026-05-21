import React, { useState, useEffect, useContext } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { MapPin, Navigation, Star } from 'lucide-react';

// Fix Leaflet's default icon path issues with Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to dynamically set map view to user's location
function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

const NearbyShops = () => {
  const [shops, setShops] = useState([]);
  const [userLoc, setUserLoc] = useState([20.5937, 78.9629]); // Default to India roughly
  const [locating, setLocating] = useState(true);
  const [radius, setRadius] = useState(10); // 10 km default
  const { user } = useContext(AuthContext);

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLoc([latitude, longitude]);
          fetchNearbyShops(latitude, longitude, radius);
          setLocating(false);
        },
        (err) => {
          console.warn("Could not get location", err);
          setLocating(false);
        }
      );
    } else {
      setLocating(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchNearbyShops = async (lat, lng, r) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/shop/nearby?lat=${lat}&lng=${lng}&radius=${r}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setShops(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRadiusChange = (e) => {
    const newRadius = e.target.value;
    setRadius(newRadius);
    fetchNearbyShops(userLoc[0], userLoc[1], newRadius);
  };

  return (
    <div className="max-w-md mx-auto h-[calc(100vh-140px)] flex flex-col pb-4">
      <div className="flex items-center justify-between mb-4 px-1">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <MapPin className="text-indigo-600" /> Nearby Shops
        </h1>
        <select className="bg-white border border-gray-200 text-sm rounded-lg p-2 font-medium" value={radius} onChange={handleRadiusChange}>
          <option value="5">Within 5 km</option>
          <option value="10">Within 10 km</option>
          <option value="20">Within 20 km</option>
          <option value="50">Within 50 km</option>
        </select>
      </div>

      <div className="flex-grow rounded-2xl overflow-hidden shadow-sm border border-gray-200 relative">
        {locating ? (
          <div className="absolute inset-0 bg-gray-50 flex flex-col items-center justify-center z-10">
            <Navigation className="w-8 h-8 text-indigo-500 animate-bounce mb-2" />
            <p className="text-gray-500 font-medium">Finding your location...</p>
          </div>
        ) : null}
        
        <MapContainer center={userLoc} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapRecenter center={userLoc} />

          {/* User Location Marker */}
          <Marker position={userLoc}>
            <Popup>You are here</Popup>
          </Marker>

          {/* Shop Markers */}
          {shops.map((shop) => (
            shop.location && shop.location.coordinates ? (
              <Marker key={shop._id} position={[shop.location.coordinates[1], shop.location.coordinates[0]]}>
                <Popup>
                  <div className="text-center pb-1">
                    <h3 className="font-bold text-gray-900 text-base">{shop.shopName}</h3>
                    <div className="flex items-center justify-center gap-1 text-yellow-500 text-xs mb-2">
                      <Star className="w-3 h-3 fill-current" /> {shop.rating.toFixed(1)} ({shop.totalReviews})
                    </div>
                    <Link to={`/shop/${shop._id}`} className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-700 block">
                      Visit Shop
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ) : null
          ))}
        </MapContainer>
      </div>
      
      {/* List view briefly below map */}
      {shops.length > 0 && (
        <div className="mt-4 px-1">
          <p className="text-sm font-bold text-gray-600 mb-2">{shops.length} shops found</p>
          <div className="flex overflow-x-auto gap-3 pb-2 snap-x">
            {shops.map(shop => (
              <Link key={shop._id} to={`/shop/${shop._id}`} className="snap-start flex-shrink-0 w-64 bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-gray-900 truncate">{shop.shopName}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                    <Star className="w-3 h-3 text-yellow-500 fill-current" /> {shop.rating.toFixed(1)}
                    <span className="mx-1">•</span>
                    <span>~{(shop.deliveryRadius)}km radius</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NearbyShops;

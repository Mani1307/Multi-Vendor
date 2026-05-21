import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const ManageVendors = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/admin/vendors', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setVendors(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, [user.token]);

  if (loading) return <div className="text-center py-10">Loading vendors...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-6 h-6 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-900">Manage Vendors</h1>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-gray-50 border-b border-gray-200 font-medium text-gray-900">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Joined</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {vendors.map(v => (
              <tr key={v._id} className="hover:bg-gray-50">
                <td className="p-4 font-bold text-gray-900">{v.name}</td>
                <td className="p-4">{v.email}</td>
                <td className="p-4">{new Date(v.createdAt).toLocaleDateString()}</td>
                <td className="p-4"><span className="bg-green-100 text-green-700 font-bold px-2 py-1 rounded text-xs">Active</span></td>
              </tr>
            ))}
            {vendors.length === 0 && (
              <tr><td colSpan="4" className="p-4 text-center text-gray-500">No vendors found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageVendors;

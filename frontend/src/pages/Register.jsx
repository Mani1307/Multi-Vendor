import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { User, Lock, Mail, Store, Key } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!otpStep) {
        const res = await axios.post('http://localhost:5000/api/auth/register', formData);
        setRegisteredEmail(res.data.email);
        setOtpStep(true);
        
        if (res.data.devMode) {
          if (res.data.otp) {
            setOtp(res.data.otp);
            setError(`Email service unavailable. OTP auto-filled for testing: ${res.data.otp}`);
          } else if (res.data.previewUrl) {
            setError(
              <span>
                Email failed via Gmail. Check terminal or 
                <a href={res.data.previewUrl} target="_blank" rel="noopener noreferrer" className="underline ml-1">click here to see the OTP</a>
              </span>
            );
          } else {
            setError('Email failed. Please check the backend terminal for the OTP.');
          }
        } else {
          setError('');
        }
      } else {
        const res = await axios.post('http://localhost:5000/api/auth/verify-otp', { email: registeredEmail, otp });
        login(res.data);
        navigate(res.data.role === 'vendor' ? '/vendor' : '/');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.msg || 'An error occurred');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          {otpStep ? 'Verify Email' : 'Create Account'}
        </h2>
        <p className="text-gray-500 mt-2">
          {otpStep ? 'Enter the OTP sent to your email' : 'Join LocalMart today'}
        </p>
      </div>
      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm border border-red-100 font-medium">{error}</div>}
      
      <form onSubmit={handleSubmit} className="space-y-5">
        {!otpStep ? (
          <>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-5 h-5 absolute left-3.5 top-3 text-gray-400" />
                <input type="text" required className="pl-11 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" placeholder="John Doe" onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-3.5 top-3 text-gray-400" />
                <input type="email" required className="pl-11 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow" placeholder="john@example.com" onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3.5 top-3 text-gray-400" />
                <input type="password" required className="pl-11 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow" placeholder="••••••••" onChange={(e) => setFormData({...formData, password: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">I want to...</label>
              <div className="grid grid-cols-2 gap-4">
                <button type="button" onClick={() => setFormData({...formData, role: 'customer'})} className={`p-3 border-2 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${formData.role === 'customer' ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                  <User className="w-5 h-5" /> Buy
                </button>
                <button type="button" onClick={() => setFormData({...formData, role: 'vendor'})} className={`p-3 border-2 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${formData.role === 'vendor' ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                  <Store className="w-5 h-5" /> Sell
                </button>
              </div>
            </div>
          </>
        ) : (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Enter 6-digit OTP</label>
            <div className="relative">
              <Key className="w-5 h-5 absolute left-3.5 top-3 text-gray-400" />
              <input 
                type="text" 
                maxLength="6"
                required 
                className="pl-11 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow text-center text-2xl tracking-widest font-mono" 
                placeholder="000000" 
                value={otp} 
                onChange={(e) => setOtp(e.target.value)} 
              />
            </div>
            <div className="mt-4 text-center">
              <button 
                type="button"
                onClick={async () => {
                  try {
                    await axios.post('http://localhost:5000/api/auth/resend-otp', { email: registeredEmail });
                    alert('A new OTP has been sent to your email.');
                  } catch (err) {
                    setError(err.response?.data?.msg || 'Failed to resend OTP');
                  }
                }}
                className="text-sm text-indigo-600 font-medium hover:underline focus:outline-none"
              >
                Didn't receive code? Resend OTP
              </button>
            </div>
          </div>
        )}

        <button type="submit" className="w-full bg-indigo-600 text-white p-3.5 rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-lg hover:shadow-xl transition-all mt-8">
          {otpStep ? 'Verify & Complete' : 'Sign Up'}
        </button>
      </form>
      
      {!otpStep && (
        <p className="mt-8 text-center text-gray-500 text-sm">
          Already have an account? <Link to="/login" className="text-indigo-600 font-semibold hover:underline">Log in</Link>
        </p>
      )}
    </div>
  );
};

export default Register;

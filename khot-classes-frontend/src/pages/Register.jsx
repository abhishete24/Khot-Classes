import { API_BASE_URL } from '../config/api';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Eye, EyeOff } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ 
    name: '', 
    standard: '8th Standard',
    email: '', 
    password: '' 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!formData.email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: formData.name.trim(),
          standard: formData.standard,
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          role: 'STUDENT' 
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed. Please try again.');
      }
      
      // Navigate to login with success notice
      navigate('/login', { state: { message: '✅ Registration successful! Please log in with your email and password.' } });
    } catch (err) {
      if (err.name === 'TypeError' || err.message?.includes('Failed to fetch')) {
        setError('Cannot reach backend server. If using cloud deployment (Render free tier), the server may be waking up—please wait ~30 seconds and try again, or make sure VITE_API_URL is configured on Vercel.');
      } else {
        setError(err.message || 'Registration error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-primary py-8 px-6 text-center">
          <img src="/logo.jpg" alt="Logo" className="h-16 w-16 rounded-full mx-auto mb-4 shadow-md object-cover" />
          <h2 className="text-3xl font-extrabold text-white">Create Account</h2>
          <p className="text-gray-300 mt-2">Join Khot Classes</p>
        </div>
        
        <div className="py-8 px-6 sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="bg-red-50 text-red-500 p-3 rounded-md text-sm text-center">{error}</div>}
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input 
                type="text" 
                required 
                placeholder="Student Full Name"
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary text-sm" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Class / Standard *</label>
              <select
                value={formData.standard}
                onChange={e => setFormData({...formData, standard: e.target.value})}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary bg-white text-sm font-medium text-gray-900"
              >
                <option value="8th Standard">8th Standard (Foundations • ₹9,000/yr)</option>
                <option value="9th Standard">9th Standard (Prep Bridge • ₹14,000/yr)</option>
                <option value="10th Standard">10th Standard (Board Mastery • ₹14,000/yr)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email Address</label>
              <input 
                type="email" 
                required 
                placeholder="student@example.com"
                value={formData.email} 
                onChange={e => setFormData({...formData, email: e.target.value})} 
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary text-sm" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  required 
                  minLength={6}
                  placeholder="Min. 6 characters"
                  value={formData.password} 
                  onChange={e => setFormData({...formData, password: e.target.value})} 
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary text-sm" 
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 pt-1 flex items-center text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-lg text-white bg-primary hover:bg-primary-dark font-medium transition-colors shadow-xs">
              <UserPlus className="h-5 w-5" />
              {loading ? 'Creating Account...' : 'Sign Up as Student'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

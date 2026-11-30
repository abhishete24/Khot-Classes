import { API_BASE_URL } from '../config/api';
import { useState } from 'react';
import { Lock, User, Eye, EyeOff, AlertCircle, CheckCircle, KeyRound, ArrowLeft } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot Password View State
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed. Please check your credentials.');
      }

      if (data.role !== 'ADMIN') {
        throw new Error('Access denied. Admin privileges required. Students should use the Student Portal.');
      }

      login(data, data.token);
      navigate('/admin-dashboard');
    } catch (err) {
      if (err.name === 'TypeError' || err.message?.includes('Failed to fetch')) {
        setError('Cannot reach backend server. If using cloud deployment (Render free tier), the server may be waking up—please wait ~30 seconds and try again, or check your VITE_API_URL settings on Vercel.');
      } else {
        setError(err.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReset = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setResetError('');
    setResetEmail(email || 'admin@khotclasses.com');
    setNewPassword('');
    setConfirmPassword('');
    setIsResetOpen(true);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');

    if (!resetEmail.trim()) {
      setResetError('Please enter the administrator email.');
      return;
    }

    if (newPassword.length < 6) {
      setResetError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match. Please re-enter.');
      return;
    }

    setResetLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetEmail.trim().toLowerCase(),
          newPassword
        })
      });

      let data = {};
      try {
        const text = await res.text();
        if (text) data = JSON.parse(text);
      } catch (parseErr) {
        // Fallback if response body is not JSON
      }

      if (!res.ok) {
        throw new Error(data.message || (res.status === 404 ? `No admin account registered with email "${resetEmail}".` : 'Failed to reset password.'));
      }

      setEmail(resetEmail.trim().toLowerCase());
      setPassword(newPassword);
      setIsResetOpen(false);
      setSuccessMessage('Admin password reset successfully! You can now log in below.');
    } catch (err) {
      if (err.name === 'TypeError' && err.message.toLowerCase().includes('fetch')) {
        setResetError('Unable to connect to backend server. Please verify the server is running on port 8080.');
      } else {
        setResetError(err.message || 'Something went wrong. Please check your email and try again.');
      }
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-[#FAF7F2] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-sm border border-[#E8E2D5] overflow-hidden">
        <div className="bg-[#182620] py-8 px-6 text-center text-white">
          <img src="/logo.jpg" alt="Logo" className="h-16 w-16 rounded-full mx-auto mb-3 shadow-md border-2 border-white/20 object-cover" />
          <h2 className="text-2xl font-bold tracking-tight !text-white text-white">
            {isResetOpen ? 'Reset Admin Password' : 'Faculty & Admin Portal'}
          </h2>
          <p className="text-emerald-100/90 text-sm mt-1 font-medium">
            {isResetOpen ? 'Enter email & new password to update admin credentials' : 'Management Console for Mrs. Gouri Sachin Khot'}
          </p>
        </div>
        
        <div className="p-8">
          {error && !isResetOpen && (
            <div className="mb-5 bg-pastel-rose border-l-4 border-red-500 p-4 text-xs font-medium text-red-800 rounded-r-xl flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && !isResetOpen && (
            <div className="mb-5 bg-pastel-sage border-l-4 border-primary p-4 text-xs font-medium text-[#1B4332] rounded-r-xl flex items-center gap-2">
              <CheckCircle className="h-4 w-4 shrink-0 text-primary" />
              <span>{successMessage}</span>
            </div>
          )}

          {!isResetOpen ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">Admin Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-[#8C9C93]" />
                  </div>
                  <input
                    type="email"
                    required
                    className="block w-full pl-10 pr-3.5 py-3 border border-[#E0D9CC] rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm bg-[#FAF8F5] transition-all"
                    placeholder="admin@khotclasses.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-[#8C9C93]" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="block w-full pl-10 pr-10 py-3 border border-[#E0D9CC] rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm bg-[#FAF8F5] transition-all"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#8C9C93] hover:text-[#4A5D54] focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-[#5C6E65]">
                  <input
                    type="checkbox"
                    className="h-3.5 w-3.5 text-primary focus:ring-primary rounded border-[#D8D0C3]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={handleOpenReset}
                  className="font-medium text-secondary hover:text-secondary-dark hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3.5 px-4 rounded-xl text-sm font-semibold text-white bg-[#182620] hover:bg-black transition-all shadow-xs disabled:opacity-50"
                >
                  {loading ? 'Authenticating...' : 'Secure Admin Login'}
                </button>
              </div>

              <div className="pt-4 border-t border-[#E8E2D5] mt-4 flex items-center justify-between text-xs text-[#5C6E65]">
                <span>Default admin account:</span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@khotclasses.com');
                    setPassword('admin123');
                  }}
                  className="text-primary font-bold hover:underline bg-pastel-sage px-2.5 py-1 rounded-lg border border-primary/20"
                >
                  Use Admin Credentials
                </button>
              </div>

              <p className="text-center text-xs text-[#6C7E74] mt-4">
                Are you a student?{' '}
                <Link to="/login" className="text-primary font-semibold hover:underline">
                  Go to Student Portal
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              {resetError && (
                <div className="bg-pastel-rose border-l-4 border-red-500 p-3.5 text-xs font-medium text-red-800 rounded-r-xl flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{resetError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <div className="inset-y-0 left-0 pl-3.5 absolute flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-[#8C9C93]" />
                  </div>
                  <input
                    type="email"
                    required
                    className="block w-full pl-10 pr-3.5 py-2.5 border border-[#E0D9CC] rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm bg-[#FAF8F5]"
                    placeholder="admin@khotclasses.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                  New Password (min 6 characters)
                </label>
                <div className="relative">
                  <div className="inset-y-0 left-0 pl-3.5 absolute flex items-center pointer-events-none">
                    <KeyRound className="h-4 w-4 text-[#8C9C93]" />
                  </div>
                  <input
                    type={showResetPassword ? "text" : "password"}
                    required
                    minLength={6}
                    className="block w-full pl-10 pr-10 py-2.5 border border-[#E0D9CC] rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm bg-[#FAF8F5]"
                    placeholder="Enter new admin password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="inset-y-0 right-0 pr-3.5 absolute flex items-center text-[#8C9C93] hover:text-[#4A5D54]"
                  >
                    {showResetPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <div className="inset-y-0 left-0 pl-3.5 absolute flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-[#8C9C93]" />
                  </div>
                  <input
                    type={showResetPassword ? "text" : "password"}
                    required
                    minLength={6}
                    className="block w-full pl-10 pr-3.5 py-2.5 border border-[#E0D9CC] rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm bg-[#FAF8F5]"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full flex justify-center py-3 px-4 rounded-xl text-sm font-semibold text-white bg-[#182620] hover:bg-black transition-all shadow-xs disabled:opacity-50"
                >
                  {resetLoading ? 'Resetting Password...' : 'Save New Admin Password'}
                </button>

                <button
                  type="button"
                  onClick={() => setIsResetOpen(false)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-medium text-[#5A6C63] hover:text-[#18221E] hover:bg-[#FAF7F2] transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Admin Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

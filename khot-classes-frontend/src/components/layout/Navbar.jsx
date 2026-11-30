import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, BookOpen, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isStudent = Boolean(user && (user.role === 'STUDENT' || user.role === 'student'));

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Courses', href: '/courses' },
    { name: 'Subjects', href: '/subjects' },
    { name: 'Faculty', href: '/faculty' },
    { name: 'Features', href: '/features' },
    { name: 'Contact', href: '/contact' },
    ...(isStudent ? [{ name: 'Marks', href: '/marks' }] : []),
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E8E2D5] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-3">
              <img src="/logo.jpg" alt="Khot Classes Logo" className="h-10 w-10 rounded-full shadow-xs border border-white" />
              <span className="font-bold text-2xl text-[#18221E] tracking-tight">
                Khot <span className="text-primary font-bold">Classes</span>
              </span>
            </Link>
          </div>

          {/* Desktop menu */}
          <div className="hidden md:flex md:items-center md:space-x-2 lg:space-x-3">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive(item.href)
                    ? 'text-primary bg-pastel-sage font-semibold'
                    : 'text-[#4A5D54] hover:text-primary hover:bg-[#F2ECE1]/60'
                }`}
              >
                {item.name}
              </Link>
            ))}
            
            <div className="flex items-center space-x-3 ml-3 pl-3 border-l border-[#E2DAD0]">
              {user ? (
                <div className="flex items-center gap-3">
                  <Link
                    to={user.role === 'ADMIN' ? '/admin-dashboard' : '/dashboard'}
                    className="flex items-center gap-2 text-primary hover:text-primary-dark font-medium bg-pastel-sage px-3.5 py-1.5 rounded-xl text-sm"
                  >
                    <User className="h-4 w-4" />
                    <span>{user.name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 bg-pastel-rose text-red-700 px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-red-100 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/admin-login"
                    className="bg-white text-[#4A5D54] hover:text-primary px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-[#F2ECE1] transition-all border border-[#E3DCCE] shadow-2xs"
                  >
                    Admin Portal
                  </Link>
                  <Link
                    to="/login"
                    className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-primary-dark transition-all shadow-xs"
                  >
                    Student Portal
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-xl text-[#4A5D54] hover:text-primary hover:bg-pastel-sage focus:outline-none"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t border-[#E8E2D5] bg-[#FAF7F2]">
          <div className="px-3 pt-3 pb-4 space-y-1 sm:px-3">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-base font-medium ${
                  isActive(item.href)
                    ? 'text-primary bg-pastel-sage font-semibold'
                    : 'text-[#4A5D54] hover:text-primary hover:bg-[#F2ECE1]'
                }`}
              >
                {item.name}
              </Link>
            ))}
            
            {user ? (
              <div className="pt-2 border-t border-[#E8E2D5] space-y-2">
                <Link
                  to={user.role === 'ADMIN' ? '/admin-dashboard' : '/dashboard'}
                  onClick={() => setIsOpen(false)}
                  className="block px-3.5 py-2 rounded-xl text-base font-medium text-primary hover:bg-pastel-sage"
                >
                  My Dashboard
                </Link>
                {isStudent && (
                  <Link
                    to="/marks"
                    onClick={() => setIsOpen(false)}
                    className="block px-3.5 py-2 rounded-xl text-base font-medium text-primary hover:bg-pastel-sage"
                  >
                    My Marks & Results
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="block w-full text-left px-3.5 py-2 rounded-xl text-base font-medium text-red-700 hover:bg-pastel-rose"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-2 pt-3 border-t border-[#E8E2D5]">
                <Link
                  to="/admin-login"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center bg-white border border-[#E3DCCE] text-[#4A5D54] px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-pastel-sand"
                >
                  Admin Portal
                </Link>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center bg-primary text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-dark"
                >
                  Student Portal
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

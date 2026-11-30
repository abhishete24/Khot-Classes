import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Share2, MessageCircle, Navigation } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#18241F] text-[#D3DDD7] pt-16 pb-10 border-t border-[#23352C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img src="/logo.jpg" alt="Khot Classes Logo" className="h-10 w-10 rounded-full border border-white/20 shadow-xs" />
              <span className="font-bold text-2xl text-white tracking-tight">
                Khot <span className="text-secondary font-bold">Classes</span>
              </span>
            </Link>
            <p className="text-[#96A89F] text-sm leading-relaxed">
              Empowering students with conceptual clarity in Mathematics and Science for 8th, 9th, and 10th standards.
            </p>
            <div className="flex space-x-3 pt-2">
              <a href="#" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-secondary transition-colors">
                <Share2 className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-secondary transition-colors">
                <MessageCircle className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-secondary transition-colors">
                <Navigation className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold mb-4 text-white uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[#96A89F]">
              <li><Link to="/about" className="hover:text-white transition-colors">About Institute</Link></li>
              <li><Link to="/courses" className="hover:text-white transition-colors">Academic Classes</Link></li>
              <li><Link to="/faculty" className="hover:text-white transition-colors">Faculty Profile</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">Why Choose Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact & Location</Link></li>
            </ul>
          </div>

          {/* Standards */}
          <div>
            <h3 className="text-sm font-semibold mb-4 text-white uppercase tracking-wider">Courses Taught</h3>
            <ul className="space-y-2.5 text-sm text-[#96A89F]">
              <li><Link to="/courses" className="hover:text-white transition-colors">8th Standard (Foundations)</Link></li>
              <li><Link to="/courses" className="hover:text-white transition-colors">9th Standard (Prep Bridge)</Link></li>
              <li><Link to="/courses" className="hover:text-white transition-colors">10th Standard (Board Mastery)</Link></li>
              <li><Link to="/subjects" className="hover:text-white transition-colors">Maths & Science Details</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-semibold mb-4 text-white uppercase tracking-wider">Institute Address</h3>
            <ul className="space-y-3.5 text-sm text-[#96A89F]">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                <span className="leading-snug">Shree tej niwas behind S.T colony lane No. 4 Dattanagar vishrambag sangli - 416415</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-secondary shrink-0" />
                <a href="tel:7798539796" className="hover:text-white transition-colors">+91 77985 39796</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-secondary shrink-0" />
                <a href="mailto:khotclasses0112@gmail.com" className="hover:text-white transition-colors">khotclasses0112@gmail.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#23352C] pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-[#7F9288]">
          <p>&copy; {new Date().getFullYear()} Khot Classes. Dedicated coaching excellence.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <Link to="/admin-login" className="hover:text-white transition-colors">Admin Portal</Link>
            <span>•</span>
            <Link to="/login" className="hover:text-white transition-colors">Student Portal</Link>
            <span>•</span>
            <Link to="/courses/enroll" className="hover:text-white transition-colors">Enroll Online</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

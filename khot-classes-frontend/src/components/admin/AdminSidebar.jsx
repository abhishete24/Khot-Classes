import { LayoutDashboard, Users, CreditCard, Settings, Mail, ClipboardList, Award } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';

const AdminSidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: 'Overview', path: '/admin-dashboard', icon: LayoutDashboard },
    { name: 'Messages', path: '/admin-dashboard/messages', icon: Mail },
    { name: 'Enrollments', path: '/admin-dashboard/enrollments', icon: ClipboardList },
    { name: 'Students', path: '/admin-dashboard/students', icon: Users },
    { name: 'Fees & Payments', path: '/admin-dashboard/fees', icon: CreditCard },
    { name: 'Student Marks', icon: Award, path: '/admin-dashboard/marks' },
    { name: 'Settings', path: '/admin-dashboard/settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-white h-[calc(100vh-80px)] p-4 flex flex-col sticky top-20 border-r border-[#E8E2D5]">
      <div className="space-y-1.5 mt-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                isActive 
                  ? 'bg-pastel-sage text-primary font-semibold shadow-xs' 
                  : 'text-[#4A5D54] hover:bg-[#FAF7F2] hover:text-[#18221E]'
              }`}
            >
              <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-primary' : 'text-[#7D9185]'}`} />
              {item.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default AdminSidebar;

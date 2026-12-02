import { Routes, Route, Link, useLocation } from 'react-router-dom';
import AdminSidebar, { adminMenuItems } from '../components/admin/AdminSidebar';
import Overview from './admin/Overview';
import Messages from './admin/Messages';
import StudentManagement from './admin/StudentManagement';
import FeeManagement from './admin/FeeManagement';
import AdminReceipts from './admin/AdminReceipts';
import Settings from './admin/Settings';
import AdminEnrollments from './admin/AdminEnrollments';
import AdminMarks from './admin/AdminMarks';

const AdminDashboard = () => {
  const location = useLocation();

  return (
    <div className="flex flex-col md:flex-row bg-[#FAF7F2] min-h-screen">
      <div className="hidden md:block">
        <AdminSidebar />
      </div>
      <div className="md:hidden bg-white border-b border-[#E8E2D5] px-4 py-2.5 overflow-x-auto flex items-center gap-2 sticky top-20 z-40">
        {adminMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-pastel-sage text-primary'
                  : 'text-[#4A5D54] hover:bg-[#FAF7F2]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>
      <div className="flex-1 min-w-0">
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/students" element={<StudentManagement />} />
          <Route path="/enrollments" element={<AdminEnrollments />} />
          <Route path="/fees" element={<FeeManagement />} />
          <Route path="/receipts" element={<AdminReceipts />} />
          <Route path="/marks" element={<AdminMarks />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;

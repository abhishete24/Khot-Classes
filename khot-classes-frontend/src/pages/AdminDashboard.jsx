import { Routes, Route } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import Overview from './admin/Overview';
import Messages from './admin/Messages';
import StudentManagement from './admin/StudentManagement';
import FeeManagement from './admin/FeeManagement';
import Settings from './admin/Settings';
import AdminEnrollments from './admin/AdminEnrollments';
import AdminMarks from './admin/AdminMarks';

const AdminDashboard = () => {
  return (
    <div className="flex bg-[#FAF7F2] min-h-screen">
      <div className="hidden md:block">
        <AdminSidebar />
      </div>
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/students" element={<StudentManagement />} />
          <Route path="/enrollments" element={<AdminEnrollments />} />
          <Route path="/fees" element={<FeeManagement />} />
          <Route path="/marks" element={<AdminMarks />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;

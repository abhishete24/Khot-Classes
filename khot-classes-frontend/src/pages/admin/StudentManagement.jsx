import { API_BASE_URL } from '../../config/api';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Users, UserPlus, Search, Trash2, Eye, EyeOff } from 'lucide-react';

const StudentManagement = () => {
  const { token } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', standard: '10th Standard', division: 'A',
    mobileNumber: '', parentName: '', parentContact: ''
  });
  const [status, setStatus] = useState('');

  const fetchStudents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/students`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setStudents(await res.json());
      }
    } catch (err) {
      console.error("Failed to load students", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [token]);

  const handleDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this student and all their academic and fee records?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/students/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchStudents();
      } else {
        const errorText = await res.text().catch(() => 'Failed to delete student.');
        alert(errorText || "Failed to delete student.");
      }
    } catch (err) {
      alert("Network error deleting student: " + err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Adding...');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/students`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setStatus('Student added successfully!');
        setFormData({ name: '', email: '', password: '', standard: '10th Standard', division: 'A', mobileNumber: '', parentName: '', parentContact: '' });
        setTimeout(() => {
          setIsFormOpen(false);
          setStatus('');
        }, 1500);
        fetchStudents();
      } else {
        const errText = await res.text();
        setStatus(errText || 'Failed to add student.');
      }
    } catch (err) {
      setStatus('Network error.');
    }
  };

  const filteredStudents = students.filter(p => 
    p.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.student?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-8 animate-pulse text-gray-500">Loading student records...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Student Management</h1>
          <p className="text-gray-500 mt-1">Manage enrolled students and admissions</p>
        </div>
        <button 
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-800 flex items-center gap-2"
        >
          <UserPlus className="h-5 w-5" /> Add Student
        </button>
      </div>

      {isFormOpen && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4 mb-6">
          <h2 className="text-lg font-bold text-gray-900 border-b pb-2">New Student Admission</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email Address (Login ID)</label>
              <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Temporary Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 pr-10 py-2" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 pt-1 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
              <input type="text" required value={formData.mobileNumber} onChange={e => setFormData({...formData, mobileNumber: e.target.value})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Standard</label>
              <select value={formData.standard} onChange={e => setFormData({...formData, standard: e.target.value})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2">
                <option value="8th Standard">8th Standard</option>
                <option value="9th Standard">9th Standard</option>
                <option value="10th Standard">10th Standard</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Division</label>
              <select value={formData.division} onChange={e => setFormData({...formData, division: e.target.value})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2">
                <option value="A">Division A</option>
                <option value="B">Division B</option>
                <option value="C">Division C</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Parent Name</label>
              <input type="text" required value={formData.parentName} onChange={e => setFormData({...formData, parentName: e.target.value})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Parent Contact</label>
              <input type="text" required value={formData.parentContact} onChange={e => setFormData({...formData, parentContact: e.target.value})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" />
            </div>
          </div>
          
          <div className="flex justify-between items-center pt-4">
            <span className={`text-sm font-bold ${status.includes('success') ? 'text-green-600' : 'text-red-600'}`}>{status}</span>
            <div className="flex gap-3">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">Cancel</button>
              <button type="submit" className="bg-primary text-white px-6 py-2 rounded-md font-medium hover:bg-blue-800">Save Student</button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 className="font-bold text-gray-700">Enrolled Directory</h2>
          <div className="relative w-64">
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Info</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID & Standard</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parent Details</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    <Users className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                    No students found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((profile) => (
                  <tr key={profile.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">{profile.user?.name}</div>
                      <div className="text-sm text-gray-500">{profile.user?.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{profile.studentId}</div>
                      <div className="text-sm text-gray-500">{profile.standard} (Div {profile.division})</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {profile.mobileNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{profile.parentName}</div>
                      <div className="text-sm text-gray-500">{profile.parentContact}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => handleDelete(profile.user.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete Student"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentManagement;

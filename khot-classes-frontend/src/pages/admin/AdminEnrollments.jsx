import { API_BASE_URL } from '../../config/api';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ClipboardList, CheckCircle, XCircle } from 'lucide-react';

const AdminEnrollments = () => {
  const { token } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEnrollments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/enrollments`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch enrollments');
      const data = await response.json();
      setEnrollments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, [token]);

  const handleUpdateStatus = async (id, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/enrollments/${id}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error('Failed to update status');
      fetchEnrollments();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="p-8">Loading enrollments...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Enrollment Requests</h1>
          <p className="text-gray-500 mt-1">Review and manage self-enrolled students</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact Info</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parent Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {enrollments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    <ClipboardList className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                    <p>No enrollment requests found.</p>
                  </td>
                </tr>
              ) : (
                enrollments.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{req.studentName}</div>
                      <div className="text-sm text-gray-500">Submitted: {new Date(req.submittedAt).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{req.standard}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{req.subjects}</div>
                      {(() => {
                        let full = 16000;
                        if (req.standard?.includes('8')) full = 9000;
                        else if (req.standard?.includes('9')) full = 16000;
                        else if (req.standard?.includes('10')) full = 16000;
                        
                        const subLower = (req.subjects || '').toLowerCase();
                        const hasMath = subLower.includes('math');
                        const hasSci = subLower.includes('sci');
                        const isBoth = hasMath && hasSci;
                        const isSingle = (hasMath || hasSci) && !isBoth;
                        const fee = isSingle ? full / 2 : full;

                        return (
                          <div className="mt-1">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                              isSingle ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              ₹{fee.toLocaleString('en-IN')} {isSingle ? '(Single Subject - 50%)' : '(Both Subjects)'}
                            </span>
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{req.mobileNumber}</div>
                      <div className="text-xs text-gray-500">{req.address}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{req.parentName}</div>
                      <div className="text-sm text-gray-500">{req.parentContact}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        req.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                        req.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {req.status === 'PENDING' && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleUpdateStatus(req.id, 'APPROVED')} className="text-green-600 hover:text-green-900 flex items-center gap-1">
                            <CheckCircle className="h-4 w-4" /> Approve
                          </button>
                          <button onClick={() => handleUpdateStatus(req.id, 'REJECTED')} className="text-red-600 hover:text-red-900 flex items-center gap-1">
                            <XCircle className="h-4 w-4" /> Reject
                          </button>
                        </div>
                      )}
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

export default AdminEnrollments;

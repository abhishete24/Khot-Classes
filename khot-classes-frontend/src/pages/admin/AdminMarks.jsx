import { API_BASE_URL } from '../../config/api';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Award, Users, User, CheckCircle, AlertCircle, Save, Trash2, Search, Calendar, BookOpen, Layers } from 'lucide-react';

const AdminMarks = () => {
  const { token } = useAuth();
  const [students, setStudents] = useState([]);
  const [allMarks, setAllMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bulk'); // 'bulk' | 'single' | 'records'
  const [status, setStatus] = useState({ type: '', message: '' });

  // Bulk Upload Form State
  const [bulkStandard, setBulkStandard] = useState('ALL');
  const [bulkSubject, setBulkSubject] = useState('Mathematics');
  const [bulkExamName, setBulkExamName] = useState('');
  const [bulkTotalMarks, setBulkTotalMarks] = useState('50');
  const [bulkExamDate, setBulkExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [studentMarks, setStudentMarks] = useState({});
  const [isSubmittingBulk, setIsSubmittingBulk] = useState(false);

  // Single Student Form State
  const [singleStudentId, setSingleStudentId] = useState('');
  const [singleSubject, setSingleSubject] = useState('Mathematics');
  const [singleExamName, setSingleExamName] = useState('');
  const [singleTotalMarks, setSingleTotalMarks] = useState('50');
  const [singleMarksObtained, setSingleMarksObtained] = useState('');
  const [singleExamDate, setSingleExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmittingSingle, setIsSubmittingSingle] = useState(false);

  // Records Search/Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('ALL');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentsRes, marksRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/students`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/api/admin/marks`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (studentsRes.ok) {
        const studentList = await studentsRes.json();
        setStudents(studentList);
        if (studentList.length > 0 && !singleStudentId) {
          setSingleStudentId(studentList[0].user?.id || '');
        }
      }

      if (marksRes.ok) {
        setAllMarks(await marksRes.json());
      }
    } catch (err) {
      console.error('Error fetching marks data:', err);
      setStatus({ type: 'error', message: 'Failed to load students or marks data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // Standard normalization helper (handles "10th", "10th Standard", "Class 10", etc.)
  const matchesStandard = (studentStd, selectedStd) => {
    if (!selectedStd || selectedStd === 'ALL') return true;
    if (!studentStd) return false;
    const stdLower = studentStd.toLowerCase();
    const selLower = selectedStd.toLowerCase();
    if (selLower.includes('8') && stdLower.includes('8')) return true;
    if (selLower.includes('9') && stdLower.includes('9')) return true;
    if (selLower.includes('10') && stdLower.includes('10')) return true;
    return stdLower === selLower;
  };

  const filteredStudentsForBulk = students.filter(s => matchesStandard(s.standard, bulkStandard));

  const handleBulkMarkChange = (userId, value) => {
    setStudentMarks(prev => ({
      ...prev,
      [userId]: value
    }));
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!bulkExamName.trim() || !bulkTotalMarks || !bulkExamDate) {
      setStatus({ type: 'error', message: 'Please enter Exam Name, Total Marks, and Exam Date.' });
      return;
    }

    const marksToUpload = Object.keys(studentMarks)
      .filter(id => studentMarks[id] !== '' && studentMarks[id] !== undefined && studentMarks[id] !== null)
      .map(id => ({
        studentId: parseInt(id),
        marksObtained: parseFloat(studentMarks[id])
      }));

    if (marksToUpload.length === 0) {
      setStatus({ type: 'error', message: 'Please enter marks for at least one student before uploading.' });
      return;
    }

    // Validate marks obtained <= total marks
    const total = parseFloat(bulkTotalMarks);
    const hasInvalidMark = marksToUpload.some(m => m.marksObtained < 0 || m.marksObtained > total);
    if (hasInvalidMark) {
      setStatus({ type: 'error', message: `Obtained marks cannot be less than 0 or exceed Total Marks (${total}).` });
      return;
    }

    setIsSubmittingBulk(true);
    setStatus({ type: '', message: '' });

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/marks/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          examName: bulkExamName.trim(),
          subject: bulkSubject,
          totalMarks: total,
          examDate: bulkExamDate,
          marks: marksToUpload
        })
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || 'Failed to upload marks');
      }

      const msg = await res.text();
      setStatus({ type: 'success', message: msg || 'Marks uploaded successfully for all students!' });
      setStudentMarks({});
      setBulkExamName('');
      await fetchData();
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setIsSubmittingBulk(false);
    }
  };

  const handleSingleStudentSubmit = async (e) => {
    e.preventDefault();
    if (!singleStudentId) {
      setStatus({ type: 'error', message: 'Please select a student.' });
      return;
    }
    if (!singleExamName.trim() || !singleTotalMarks || !singleExamDate || singleMarksObtained === '') {
      setStatus({ type: 'error', message: 'Please fill in all single student exam fields and marks.' });
      return;
    }

    const total = parseFloat(singleTotalMarks);
    const obtained = parseFloat(singleMarksObtained);

    if (obtained < 0 || obtained > total) {
      setStatus({ type: 'error', message: `Marks obtained (${obtained}) cannot exceed total marks (${total}).` });
      return;
    }

    setIsSubmittingSingle(true);
    setStatus({ type: '', message: '' });

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/marks/single`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          studentId: parseInt(singleStudentId),
          examName: singleExamName.trim(),
          subject: singleSubject,
          totalMarks: total,
          marksObtained: obtained,
          examDate: singleExamDate
        })
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || 'Failed to save student mark');
      }

      const msg = await res.text();
      setStatus({ type: 'success', message: msg || 'Student mark saved successfully!' });
      setSingleMarksObtained('');
      setSingleExamName('');
      await fetchData();
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setIsSubmittingSingle(false);
    }
  };

  const handleDeleteMark = async (markId) => {
    if (!window.confirm('Are you sure you want to delete this mark record?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/marks/${markId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setStatus({ type: 'success', message: 'Mark record deleted successfully.' });
        fetchData();
      } else {
        setStatus({ type: 'error', message: 'Failed to delete mark record.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  };

  const selectedStudentObj = students.find(s => s.user?.id === parseInt(singleStudentId));

  const filteredMarksRecords = allMarks.filter(m => {
    const matchesSearch = 
      (m.student?.name && m.student.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.examName && m.examName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.student?.email && m.student.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSub = filterSubject === 'ALL' || m.subject === filterSubject;
    return matchesSearch && matchesSub;
  });

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm font-medium text-[#4A5D54]">Loading student marks portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-pastel-sage text-primary">
              <Award className="h-6 w-6" />
            </span>
            <h1 className="text-2xl font-bold text-[#18221E] tracking-tight">Student Marks Management</h1>
          </div>
          <p className="text-[#5A6C63] text-sm mt-1">
            Fill marks for entire batches in one go, or grade individual students with instant feedback.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="inline-flex p-1 bg-[#EBE5DA] rounded-2xl border border-[#DFD7CA]">
          <button
            type="button"
            onClick={() => { setActiveTab('bulk'); setStatus({ type: '', message: '' }); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'bulk'
                ? 'bg-primary text-white shadow-xs'
                : 'text-[#4A5D54] hover:text-[#18221E]'
            }`}
          >
            <Users className="h-4 w-4" />
            Bulk Upload (All Students)
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('single'); setStatus({ type: '', message: '' }); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'single'
                ? 'bg-primary text-white shadow-xs'
                : 'text-[#4A5D54] hover:text-[#18221E]'
            }`}
          >
            <User className="h-4 w-4" />
            Single Student Entry
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('records'); setStatus({ type: '', message: '' }); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'records'
                ? 'bg-primary text-white shadow-xs'
                : 'text-[#4A5D54] hover:text-[#18221E]'
            }`}
          >
            <Layers className="h-4 w-4" />
            All Records ({allMarks.length})
          </button>
        </div>
      </div>

      {/* Status Alert Banner */}
      {status.message && (
        <div className={`p-4 rounded-2xl flex items-center gap-3 border ${
          status.type === 'success' 
            ? 'bg-pastel-sage border-primary/20 text-[#1B4332]' 
            : 'bg-pastel-rose border-red-200 text-red-800'
        }`}>
          {status.type === 'success' ? <CheckCircle className="h-5 w-5 shrink-0 text-primary" /> : <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />}
          <p className="text-sm font-medium">{status.message}</p>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 1: BULK UPLOAD (FILL MARKS OF EVERY STUDENT AT ONCE) */}
      {/* ========================================================= */}
      {activeTab === 'bulk' && (
        <div className="space-y-6">
          <form onSubmit={handleBulkUpload} className="space-y-6">
            {/* Exam Config Card */}
            <div className="bg-white p-6 rounded-3xl border border-[#E8E2D5] shadow-xs">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#F0ECE1]">
                <BookOpen className="h-5 w-5 text-primary" />
                <h2 className="text-base font-bold text-[#18221E]">Batch Exam Configuration</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Standard Filter */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                    Standard (Class)
                  </label>
                  <select
                    value={bulkStandard}
                    onChange={(e) => setBulkStandard(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="ALL">All Standards</option>
                    <option value="8th Standard">8th Standard</option>
                    <option value="9th Standard">9th Standard</option>
                    <option value="10th Standard">10th Standard</option>
                  </select>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                    Subject
                  </label>
                  <select
                    value={bulkSubject}
                    onChange={(e) => setBulkSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Science">Science</option>
                  </select>
                </div>

                {/* Exam Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                    Exam Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Unit Test 1"
                    value={bulkExamName}
                    onChange={(e) => setBulkExamName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                  </input>
                </div>

                {/* Total Marks */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                    Total Marks
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="50"
                    value={bulkTotalMarks}
                    onChange={(e) => setBulkTotalMarks(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                {/* Exam Date */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                    Exam Date
                  </label>
                  <input
                    type="date"
                    required
                    value={bulkExamDate}
                    onChange={(e) => setBulkExamDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>
            </div>

            {/* Students Marks Sheet Card */}
            <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-[#F0ECE1] bg-[#FAF8F5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="font-bold text-base text-[#18221E]">
                    Enter Marks Sheet ({filteredStudentsForBulk.length} Students)
                  </h3>
                  <p className="text-xs text-[#5A6C63] mt-0.5">
                    Enter the marks obtained for each student below. You can leave absent students blank.
                  </p>
                </div>

                {filteredStudentsForBulk.length > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#6B7D74] font-medium">
                      Marks entered: {Object.values(studentMarks).filter(v => v !== '').length} / {filteredStudentsForBulk.length}
                    </span>
                  </div>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-[#EFE9DF]">
                  <thead className="bg-[#FAF7F2]">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Roll ID</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Student Name</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Standard & Div</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Marks Obtained (Out of {bulkTotalMarks || 50})</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-[#F2ECE1]">
                    {filteredStudentsForBulk.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center text-[#6B7D74]">
                          <Users className="h-8 w-8 mx-auto text-[#B0A798] mb-2 opacity-50" />
                          <p className="font-semibold text-sm">No students found matching "{bulkStandard}".</p>
                          <p className="text-xs text-[#8A9C93] mt-1">Register new students in the Students tab or select "All Standards".</p>
                        </td>
                      </tr>
                    ) : (
                      filteredStudentsForBulk.map((profile) => {
                        const val = studentMarks[profile.user?.id];
                        const total = parseFloat(bulkTotalMarks) || 50;
                        const pct = (val !== '' && val !== undefined && !isNaN(val)) 
                          ? ((parseFloat(val) / total) * 100).toFixed(1) 
                          : null;
                        const isOver = val && parseFloat(val) > total;

                        return (
                          <tr key={profile.id} className="hover:bg-[#FAF8F5] transition-colors">
                            <td className="px-6 py-3.5 whitespace-nowrap text-xs font-mono text-[#5A6C63]">
                              {profile.studentId || `KC-${profile.id}`}
                            </td>
                            <td className="px-6 py-3.5 whitespace-nowrap">
                              <div className="text-sm font-bold text-[#18221E]">{profile.user?.name}</div>
                              <div className="text-xs text-[#7A8C82]">{profile.user?.email}</div>
                            </td>
                            <td className="px-6 py-3.5 whitespace-nowrap">
                              <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-pastel-sand text-[#3D4F46] border border-[#E2DAD0]">
                                {profile.standard || 'N/A'} {profile.division ? `(${profile.division})` : ''}
                              </span>
                            </td>
                            <td className="px-6 py-3.5 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min="0"
                                  max={total}
                                  step="0.5"
                                  placeholder="0"
                                  value={val || ''}
                                  onChange={(e) => handleBulkMarkChange(profile.user?.id, e.target.value)}
                                  className={`w-28 px-3 py-1.5 border rounded-xl text-sm font-bold text-center focus:ring-2 focus:ring-primary/20 ${
                                    isOver 
                                      ? 'border-red-500 bg-red-50 text-red-700' 
                                      : 'border-[#E0D9CC] bg-[#FAF8F5] text-primary focus:border-primary'
                                  }`}
                                />
                                <span className="text-xs font-medium text-[#7A8C82]">/ {total}</span>
                              </div>
                            </td>
                            <td className="px-6 py-3.5 whitespace-nowrap">
                              {pct !== null ? (
                                <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                                  parseFloat(pct) >= 75 
                                    ? 'bg-pastel-sage text-primary border border-primary/20' 
                                    : parseFloat(pct) >= 40 
                                      ? 'bg-pastel-butter text-amber-900 border border-amber-300' 
                                      : 'bg-pastel-rose text-red-800 border border-red-200'
                                }`}>
                                  {pct}%
                                </span>
                              ) : (
                                <span className="text-xs text-[#A0B0A8] italic">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {filteredStudentsForBulk.length > 0 && (
                <div className="p-4 sm:p-6 border-t border-[#F0ECE1] bg-[#FAF8F5] flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-xs text-[#5A6C63]">
                    Clicking upload will record marks for all students who have a score entered above.
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmittingBulk}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold text-sm transition-all shadow-sm disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {isSubmittingBulk ? 'Uploading Marks...' : 'Upload All Marks in One Go'}
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: SINGLE STUDENT ENTRY (GRADE ONE STUDENT PRECISELY) */}
      {/* ========================================================= */}
      {activeTab === 'single' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Entry Form */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E2D5] shadow-xs">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#F0ECE1]">
              <User className="h-5 w-5 text-primary" />
              <div>
                <h2 className="text-base font-bold text-[#18221E]">Single Student Mark Entry</h2>
                <p className="text-xs text-[#5A6C63]">Select any student and record their specific test or exam score.</p>
              </div>
            </div>

            <form onSubmit={handleSingleStudentSubmit} className="space-y-5">
              {/* Select Student */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                  Select Student
                </label>
                <select
                  required
                  value={singleStudentId}
                  onChange={(e) => setSingleStudentId(e.target.value)}
                  className="w-full px-3.5 py-3 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.user?.id}>
                      {s.user?.name} — {s.standard || 'Student'} ({s.studentId || `KC-${s.id}`})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Subject */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                    Subject
                  </label>
                  <select
                    value={singleSubject}
                    onChange={(e) => setSingleSubject(e.target.value)}
                    className="w-full px-3.5 py-3 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Science">Science</option>
                  </select>
                </div>

                {/* Exam Date */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                    Exam Date
                  </label>
                  <input
                    type="date"
                    required
                    value={singleExamDate}
                    onChange={(e) => setSingleExamDate(e.target.value)}
                    className="w-full px-3.5 py-3 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              {/* Exam Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                  Exam Title / Test Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Unit Test 2 / Midterm Assessment"
                  value={singleExamName}
                  onChange={(e) => setSingleExamName(e.target.value)}
                  className="w-full px-3.5 py-3 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Total Marks */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                    Total Marks
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="50"
                    value={singleTotalMarks}
                    onChange={(e) => setSingleTotalMarks(e.target.value)}
                    className="w-full px-3.5 py-3 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                {/* Marks Obtained */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-1.5">
                    Marks Obtained
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max={singleTotalMarks || undefined}
                    step="0.5"
                    placeholder="42"
                    value={singleMarksObtained}
                    onChange={(e) => setSingleMarksObtained(e.target.value)}
                    className="w-full px-3.5 py-3 bg-[#FAF8F5] border border-[#E0D9CC] rounded-xl text-sm font-bold text-primary focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingSingle}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold text-sm transition-all shadow-sm disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {isSubmittingSingle ? 'Saving...' : 'Save Student Mark'}
                </button>
              </div>
            </form>
          </div>

          {/* Live Preview Card */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E2D5] shadow-xs">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4A5D54] mb-4">
              Live Grade Preview
            </h3>

            {selectedStudentObj ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-pastel-sand border border-[#E5DDD0]">
                  <p className="text-xs font-medium text-[#6B7D74]">Selected Student</p>
                  <p className="text-base font-bold text-[#18221E] mt-0.5">{selectedStudentObj.user?.name}</p>
                  <p className="text-xs text-[#5A6C63]">{selectedStudentObj.standard} • ID: {selectedStudentObj.studentId || `KC-${selectedStudentObj.id}`}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5]">
                    <p className="text-xs text-[#7A8C82] font-medium">Subject</p>
                    <p className="font-bold text-sm text-[#18221E] mt-0.5">{singleSubject}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5]">
                    <p className="text-xs text-[#7A8C82] font-medium">Exam Date</p>
                    <p className="font-bold text-sm text-[#18221E] mt-0.5">{singleExamDate || 'N/A'}</p>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-pastel-sage border border-primary/20 text-center">
                  <p className="text-xs font-medium text-primary uppercase tracking-wider mb-1">
                    {singleExamName || 'Assessment'}
                  </p>
                  <div className="text-3xl font-black text-[#18221E]">
                    {singleMarksObtained !== '' ? singleMarksObtained : '0'}{' '}
                    <span className="text-lg text-[#5A6C63] font-normal">/ {singleTotalMarks || '50'}</span>
                  </div>
                  {singleMarksObtained !== '' && singleTotalMarks && (
                    <div className="mt-2">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-white text-primary shadow-2xs">
                        {((parseFloat(singleMarksObtained) / parseFloat(singleTotalMarks)) * 100).toFixed(1)}% Score
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#7A8C82]">No student selected.</p>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: ALL RECORDS (VIEW AND MANAGE UPLOADED MARKS) */}
      {/* ========================================================= */}
      {activeTab === 'records' && (
        <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs overflow-hidden">
          {/* Search & Filter Header */}
          <div className="p-4 sm:p-6 border-b border-[#F0ECE1] bg-[#FAF8F5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#18221E]">All Recorded Marks ({filteredMarksRecords.length})</h2>
              <p className="text-xs text-[#5A6C63] mt-0.5">Filter, review, or delete previously submitted exam marks.</p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#8C9C93]" />
                <input
                  type="text"
                  placeholder="Search student or exam..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3.5 py-2 bg-white border border-[#E0D9CC] rounded-xl text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary w-full sm:w-56"
                />
              </div>

              {/* Subject filter */}
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="px-3 py-2 bg-white border border-[#E0D9CC] rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="ALL">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#EFE9DF]">
              <thead className="bg-[#FAF7F2]">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Student</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Exam Title</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Score</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold text-[#4A5D54] uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-[#F2ECE1]">
                {filteredMarksRecords.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-[#6B7D74]">
                      <Award className="h-8 w-8 mx-auto text-[#B0A798] mb-2 opacity-50" />
                      <p className="font-semibold text-sm">No marks records found.</p>
                      <p className="text-xs text-[#8A9C93] mt-1">Use the Bulk Upload or Single Student tab to enter student marks.</p>
                    </td>
                  </tr>
                ) : (
                  filteredMarksRecords.map((m) => {
                    const pct = ((m.marksObtained / m.totalMarks) * 100).toFixed(1);
                    return (
                      <tr key={m.id} className="hover:bg-[#FAF8F5] transition-colors">
                        <td className="px-6 py-3.5 whitespace-nowrap">
                          <div className="text-sm font-bold text-[#18221E]">{m.student?.name}</div>
                          <div className="text-xs text-[#7A8C82]">{m.student?.email}</div>
                        </td>
                        <td className="px-6 py-3.5 whitespace-nowrap text-sm font-medium text-[#2E3B35]">
                          {m.examName}
                        </td>
                        <td className="px-6 py-3.5 whitespace-nowrap">
                          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                            m.subject === 'Mathematics' 
                              ? 'bg-pastel-sage text-primary' 
                              : 'bg-pastel-peach text-secondary'
                          }`}>
                            {m.subject}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 whitespace-nowrap">
                          <span className="text-sm font-bold text-[#18221E]">{m.marksObtained}</span>
                          <span className="text-xs text-[#7A8C82] font-medium"> / {m.totalMarks}</span>
                          <span className="ml-2 text-xs font-bold text-primary">({pct}%)</span>
                        </td>
                        <td className="px-6 py-3.5 whitespace-nowrap text-xs text-[#5A6C63]">
                          {m.examDate}
                        </td>
                        <td className="px-6 py-3.5 whitespace-nowrap text-right text-sm">
                          <button
                            type="button"
                            onClick={() => handleDeleteMark(m.id)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-pastel-rose transition-colors"
                            title="Delete this mark"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMarks;

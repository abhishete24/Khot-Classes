import { API_BASE_URL } from '../config/api';
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, CheckCircle, AlertCircle, Sparkles, CreditCard } from 'lucide-react';

const EnrollmentForm = () => {
  const { token, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    standard: '10th Standard',
    subjects: ['Mathematics', 'Science'],
    studentName: user?.name || '',
    mobileNumber: '',
    parentName: '',
    parentContact: '',
    previousSchool: '',
    address: ''
  });
  
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubjectToggle = (subject) => {
    setFormData(prev => {
      const subjects = prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject];
      return { ...prev, subjects };
    });
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const course = params.get('course');
    if (course) {
      setFormData(prev => ({ ...prev, standard: course }));
    }
  }, [location]);

  // Dynamic fee calculation:
  // 8th Std: Full ₹9,000 | Single ₹4,500
  // 9th Std: Full ₹16,000 | Single ₹8,000
  // 10th Std: Full ₹16,000 | Single ₹8,000
  const getDynamicFee = () => {
    let full = 16000;
    if (formData.standard.includes('8')) full = 9000;
    else if (formData.standard.includes('9')) full = 16000;
    else if (formData.standard.includes('10')) full = 16000;

    const count = formData.subjects.length;
    if (count === 2) {
      return {
        amount: full,
        fullPrice: full,
        isHalf: false,
        badge: 'Both Subjects (Maths & Science)',
        sublabel: 'Full academic year course fee'
      };
    } else if (count === 1) {
      return {
        amount: full / 2,
        fullPrice: full,
        isHalf: true,
        badge: `Single Subject (${formData.subjects[0]})`,
        sublabel: '50% half fee applied'
      };
    } else {
      return {
        amount: 0,
        fullPrice: full,
        isHalf: false,
        badge: 'No subject selected',
        sublabel: 'Please select at least 1 subject'
      };
    }
  };

  const dynamicFee = getDynamicFee();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    if (formData.subjects.length === 0) {
      setStatus({ type: 'error', message: 'Please select at least one subject to enroll.' });
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/enrollments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({...formData, subjects: formData.subjects.join(', ')})
      });

      if (!response.ok) throw new Error('Failed to submit enrollment application');
      
      setStatus({ 
        type: 'success', 
        message: `Enrollment submitted! Fee calculated: ₹${dynamicFee.amount.toLocaleString('en-IN')} (${dynamicFee.badge}). Redirecting to payment...` 
      });
      setTimeout(() => navigate('/dashboard?pay=true'), 2000);
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl shadow-sm border border-[#E8E2D5] overflow-hidden">
        <div className="bg-primary p-8 text-center text-white">
          <BookOpen className="h-12 w-12 text-white/90 mx-auto mb-4" />
          <h2 className="text-3xl font-bold">Course Enrollment</h2>
          <p className="text-white/80 mt-2">Complete this form to apply for admission & review your tuition fees</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {status.message && (
            <div className={`p-4 rounded-xl flex items-center gap-3 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
              {status.type === 'success' ? <CheckCircle className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
              <span>{status.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-[#18221E] mb-1">Course / Standard</label>
              <select 
                required 
                value={formData.standard} 
                onChange={e => setFormData({...formData, standard: e.target.value})} 
                className="mt-1 block w-full px-4 py-2.5 bg-[#FAF7F2] border border-[#E8E2D5] rounded-xl focus:ring-primary focus:border-primary text-sm font-medium text-[#18221E]"
              >
                <option value="8th Standard">8th Standard (Full: ₹9,000 / Single: ₹4,500)</option>
                <option value="9th Standard">9th Standard (Full: ₹16,000 / Single: ₹8,000)</option>
                <option value="10th Standard">10th Standard (Full: ₹16,000 / Single: ₹8,000)</option>
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#18221E] mb-2">Select Subjects</label>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  formData.subjects.includes('Mathematics') 
                    ? 'border-primary bg-pastel-sage/30 ring-1 ring-primary' 
                    : 'border-[#E8E2D5] bg-[#FAF7F2] hover:bg-white'
                }`}>
                  <input 
                    type="checkbox" 
                    className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary" 
                    checked={formData.subjects.includes('Mathematics')} 
                    onChange={() => handleSubjectToggle('Mathematics')} 
                  />
                  <div>
                    <span className="font-semibold text-sm text-[#18221E] block">Mathematics</span>
                    <span className="text-xs text-[#5A6C63]">Algebra, Geometry & Problem Solving</span>
                  </div>
                </label>

                <label className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  formData.subjects.includes('Science') 
                    ? 'border-primary bg-pastel-sage/30 ring-1 ring-primary' 
                    : 'border-[#E8E2D5] bg-[#FAF7F2] hover:bg-white'
                }`}>
                  <input 
                    type="checkbox" 
                    className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary" 
                    checked={formData.subjects.includes('Science')} 
                    onChange={() => handleSubjectToggle('Science')} 
                  />
                  <div>
                    <span className="font-semibold text-sm text-[#18221E] block">Science</span>
                    <span className="text-xs text-[#5A6C63]">Physics, Chemistry & Biology</span>
                  </div>
                </label>
              </div>
              {formData.subjects.length === 0 && (
                <p className="text-xs text-rose-600 font-medium mt-2">Please select at least one subject to proceed.</p>
              )}
            </div>

            {/* Dynamic Real-time Fee Summary Card */}
            <div className="md:col-span-2 p-5 rounded-2xl bg-gradient-to-r from-emerald-50/70 to-teal-50/70 border border-emerald-200/80 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">Dynamic Fee Calculation</span>
                  </div>
                  <div className="text-base font-bold text-[#18221E]">{formData.standard} • {dynamicFee.badge}</div>
                  <p className="text-xs text-[#5A6C63]">{dynamicFee.sublabel}</p>
                </div>

                <div className="sm:text-right">
                  <div className="text-3xl font-black text-primary">
                    ₹{dynamicFee.amount.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] font-medium text-emerald-800">
                    {dynamicFee.isHalf ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-secondary-dark">
                        ⚡ Single Subject: 50% of ₹{dynamicFee.fullPrice.toLocaleString('en-IN')}
                      </span>
                    ) : (
                      <span>Full Academic Year (Both Subjects)</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#18221E] mb-1">Student Full Name</label>
              <input 
                type="text" 
                required 
                value={formData.studentName} 
                onChange={e => setFormData({...formData, studentName: e.target.value})} 
                className="mt-1 block w-full px-4 py-2.5 bg-[#FAF7F2] border border-[#E8E2D5] rounded-xl focus:ring-primary focus:border-primary text-sm font-medium" 
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#18221E] mb-1">Student Mobile Number</label>
              <input 
                type="text" 
                required 
                value={formData.mobileNumber} 
                onChange={e => setFormData({...formData, mobileNumber: e.target.value})} 
                className="mt-1 block w-full px-4 py-2.5 bg-[#FAF7F2] border border-[#E8E2D5] rounded-xl focus:ring-primary focus:border-primary text-sm font-medium" 
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#18221E] mb-1">Previous School Name</label>
              <input 
                type="text" 
                required 
                value={formData.previousSchool} 
                onChange={e => setFormData({...formData, previousSchool: e.target.value})} 
                className="mt-1 block w-full px-4 py-2.5 bg-[#FAF7F2] border border-[#E8E2D5] rounded-xl focus:ring-primary focus:border-primary text-sm font-medium" 
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#18221E] mb-1">Parent / Guardian Name</label>
              <input 
                type="text" 
                required 
                value={formData.parentName} 
                onChange={e => setFormData({...formData, parentName: e.target.value})} 
                className="mt-1 block w-full px-4 py-2.5 bg-[#FAF7F2] border border-[#E8E2D5] rounded-xl focus:ring-primary focus:border-primary text-sm font-medium" 
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#18221E] mb-1">Parent Contact Number</label>
              <input 
                type="text" 
                required 
                value={formData.parentContact} 
                onChange={e => setFormData({...formData, parentContact: e.target.value})} 
                className="mt-1 block w-full px-4 py-2.5 bg-[#FAF7F2] border border-[#E8E2D5] rounded-xl focus:ring-primary focus:border-primary text-sm font-medium" 
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#18221E] mb-1">Residential Address</label>
              <textarea 
                required 
                rows="3" 
                value={formData.address} 
                onChange={e => setFormData({...formData, address: e.target.value})} 
                className="mt-1 block w-full px-4 py-2.5 bg-[#FAF7F2] border border-[#E8E2D5] rounded-xl focus:ring-primary focus:border-primary text-sm font-medium"
              ></textarea>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E8E2D5] flex flex-col sm:flex-row justify-end items-center gap-4">
            <button 
              type="button" 
              onClick={() => navigate('/courses')} 
              className="w-full sm:w-auto px-6 py-3 border border-[#E8E2D5] text-[#5A6C63] font-semibold text-sm rounded-xl hover:bg-[#FAF7F2] transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading || formData.subjects.length === 0} 
              className="w-full sm:w-auto px-8 py-3 bg-primary hover:bg-primary-dark text-white font-semibold text-sm rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CreditCard className="h-4 w-4" />
              {loading ? 'Submitting Application...' : `Enroll & Proceed to Fee Payment (₹${dynamicFee.amount.toLocaleString('en-IN')})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnrollmentForm;

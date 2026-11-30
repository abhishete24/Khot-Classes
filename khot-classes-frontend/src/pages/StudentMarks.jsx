import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Award, ArrowLeft, BookOpen, Calendar, TrendingUp, CheckCircle, AlertCircle, BarChart3, Clock, ChevronRight } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

const StudentMarks = () => {
  const { user, token } = useAuth();
  const [marks, setMarks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('ALL');

  useEffect(() => {
    const fetchMarks = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/student/dashboard`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to load marks and performance records');
        }

        const data = await response.json();
        setMarks(data.marks || []);
        setProfile(data.profile || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMarks();
  }, [token]);

  // Performance calculations
  const totalExams = marks.length;
  const totalMarksObtained = marks.reduce((sum, m) => sum + (m.marksObtained || 0), 0);
  const totalMaxMarks = marks.reduce((sum, m) => sum + (m.totalMarks || 0), 0);
  const averagePercentage = totalMaxMarks > 0 ? ((totalMarksObtained / totalMaxMarks) * 100).toFixed(1) : 0;
  
  const highestScoreObj = marks.reduce((max, m) => {
    const pct = m.totalMarks > 0 ? (m.marksObtained / m.totalMarks) * 100 : 0;
    return pct > max.pct ? { mark: m, pct } : max;
  }, { mark: null, pct: -1 });

  // Filter marks by selected subject
  const subjects = ['ALL', ...Array.from(new Set(marks.map(m => m.subject).filter(Boolean)))];
  const filteredMarks = selectedSubject === 'ALL' 
    ? marks 
    : marks.filter(m => m.subject === selectedSubject);

  const getGradeInfo = (percentage) => {
    if (percentage >= 85) return { label: 'Outstanding (A+)', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    if (percentage >= 70) return { label: 'Distinction (A)', bg: 'bg-teal-100 text-teal-800 border-teal-300' };
    if (percentage >= 55) return { label: 'First Class (B+)', bg: 'bg-blue-100 text-blue-800 border-blue-300' };
    if (percentage >= 40) return { label: 'Pass (C)', bg: 'bg-amber-100 text-amber-800 border-amber-300' };
    return { label: 'Needs Improvement', bg: 'bg-rose-100 text-rose-800 border-rose-300' };
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FAF7F2]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-sm font-semibold text-[#5A6C63]">Loading your test marks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] min-h-screen pb-16">
      
      {/* Top Header Banner */}
      <div className="bg-primary text-white py-10 shadow-sm border-b border-[#213F35]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2 text-pastel-butter text-xs font-bold uppercase tracking-wider">
                <Award className="h-4 w-4" />
                <span>Academic Assessment & Scorecard</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Exam & Test Results
              </h1>
              <p className="text-sm text-white/80 mt-1">
                Official marks verified by Prof. Anil Khot & Faculty
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white text-white hover:text-primary rounded-xl text-xs sm:text-sm font-bold border border-white/20 transition-all shadow-xs"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Student Dashboard</span>
              </Link>
            </div>
          </div>

          {/* Student Profile Identity Tag */}
          <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center gap-3 sm:gap-6 text-xs text-white/90">
            <div>
              <span className="text-white/60">Student: </span>
              <span className="font-bold text-white">{user?.name}</span>
            </div>
            <span className="hidden sm:inline text-white/30">•</span>
            <div>
              <span className="text-white/60">Roll ID: </span>
              <span className="font-bold text-pastel-butter">{profile?.studentId || ('KC-2026-' + String(user?.id || 1).padStart(3, '0'))}</span>
            </div>
            <span className="hidden sm:inline text-white/30">•</span>
            <div>
              <span className="text-white/60">Standard: </span>
              <span className="font-bold text-white">{profile?.standard || '10th Standard'}</span>
            </div>
            <span className="hidden sm:inline text-white/30">•</span>
            <div>
              <span className="text-white/60">Batch: </span>
              <span className="font-bold text-white">{profile?.division || 'Batch A'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        
        {/* ========================================================================= */}
        {/* 1. ACADEMIC PERFORMANCE KPI CARDS                                         */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          
          {/* Card 1: Total Tests */}
          <div className="bg-white rounded-3xl p-5 shadow-xs border border-[#E8E2D5] flex items-center gap-4">
            <div className="p-3.5 bg-emerald-50 text-emerald-700 rounded-2xl">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs text-[#5A6C63] font-semibold uppercase tracking-wider">Tests Taken</div>
              <div className="text-2xl font-black text-gray-900 mt-0.5">{totalExams}</div>
            </div>
          </div>

          {/* Card 2: Overall Average */}
          <div className="bg-white rounded-3xl p-5 shadow-xs border border-[#E8E2D5] flex items-center gap-4">
            <div className="p-3.5 bg-blue-50 text-blue-700 rounded-2xl">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs text-[#5A6C63] font-semibold uppercase tracking-wider">Overall Average</div>
              <div className="text-2xl font-black text-primary mt-0.5">
                {totalExams > 0 ? `${averagePercentage}%` : '—'}
              </div>
            </div>
          </div>

          {/* Card 3: Highest Score */}
          <div className="bg-white rounded-3xl p-5 shadow-xs border border-[#E8E2D5] flex items-center gap-4">
            <div className="p-3.5 bg-amber-50 text-amber-700 rounded-2xl">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs text-[#5A6C63] font-semibold uppercase tracking-wider">Highest Score</div>
              <div className="text-2xl font-black text-amber-600 mt-0.5">
                {highestScoreObj.pct >= 0 ? `${highestScoreObj.pct.toFixed(1)}%` : '—'}
              </div>
            </div>
          </div>

          {/* Card 4: Evaluation Grade */}
          <div className="bg-white rounded-3xl p-5 shadow-xs border border-[#E8E2D5] flex items-center gap-4">
            <div className="p-3.5 bg-purple-50 text-purple-700 rounded-2xl">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs text-[#5A6C63] font-semibold uppercase tracking-wider">Grade Standing</div>
              <div className="text-sm font-bold text-gray-900 mt-1">
                {totalExams > 0 ? getGradeInfo(Number(averagePercentage)).label : 'Pending Exam'}
              </div>
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* 2. SUBJECT FILTER TABS (IF MULTIPLE SUBJECTS EXIST)                       */}
        {/* ========================================================================= */}
        {subjects.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-bold text-gray-500 uppercase mr-1">Filter Subject:</span>
            {subjects.map(sub => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedSubject === sub
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-white text-gray-700 hover:bg-[#F2ECE1] border border-[#E8E2D5]'
                }`}
              >
                {sub === 'ALL' ? 'All Subjects' : sub}
              </button>
            ))}
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. TEST & EXAM RESULTS LIST                                              */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-3xl shadow-sm border border-[#E8E2D5] overflow-hidden">
          
          <div className="p-6 border-b border-[#ECE6DB] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-pastel-sage text-primary rounded-xl">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#18221E]">Official Test Marks Record</h2>
                <p className="text-xs text-gray-500">Every periodic exam, unit test, and board preparatory score</p>
              </div>
            </div>
            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              {filteredMarks.length} {filteredMarks.length === 1 ? 'Exam' : 'Exams'} Recorded
            </span>
          </div>

          {filteredMarks.length > 0 ? (
            <div className="divide-y divide-[#ECE6DB]">
              {filteredMarks.map((mark) => {
                const percentage = mark.totalMarks > 0 
                  ? ((mark.marksObtained / mark.totalMarks) * 100).toFixed(1) 
                  : 0;
                const grade = getGradeInfo(Number(percentage));
                const isPass = Number(percentage) >= 40;

                return (
                  <div 
                    key={mark.id} 
                    className="p-6 hover:bg-[#FAF7F2]/60 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    {/* Left: Exam details */}
                    <div className="space-y-2 max-w-md">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                          {mark.subject || 'General'}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${grade.bg}`}>
                          {grade.label}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-gray-900 capitalize">
                        {mark.examName || 'Assessment Test'}
                      </h3>

                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          {mark.examDate ? new Date(mark.examDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          }) : 'Recent'}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle className={`h-3.5 w-3.5 ${isPass ? 'text-emerald-600' : 'text-rose-500'}`} />
                          {isPass ? 'Passed' : 'Needs Retest'}
                        </span>
                      </div>
                    </div>

                    {/* Right: Scores & Visual Meter */}
                    <div className="flex items-center gap-6 self-start md:self-auto">
                      
                      {/* Score breakdown */}
                      <div className="text-right">
                        <div className="text-3xl font-black text-primary tracking-tight">
                          {mark.marksObtained}
                          <span className="text-base text-gray-400 font-semibold ml-1.5">
                            / {mark.totalMarks}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-end gap-1.5 mt-1">
                          <span className="text-xs text-gray-500 font-medium">Scored:</span>
                          <span className="text-sm font-bold text-emerald-700">
                            {percentage}%
                          </span>
                        </div>
                      </div>

                      {/* Mini progress bar */}
                      <div className="w-24 hidden sm:block">
                        <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              Number(percentage) >= 75 ? 'bg-emerald-500' :
                              Number(percentage) >= 50 ? 'bg-primary' :
                              Number(percentage) >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${Math.min(100, Math.max(0, Number(percentage)))}%` }}
                          />
                        </div>
                        <div className="text-[10px] text-gray-400 text-right mt-1 font-semibold">
                          out of 100%
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-pastel-sage rounded-full flex items-center justify-center text-primary">
                <Award className="h-8 w-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-base font-bold text-gray-900">No Exam Marks Published Yet</h3>
                <p className="text-xs text-gray-500">
                  When Prof. Anil Khot or faculty uploads test evaluations for your batch, your detailed subject scores and report card will appear here instantly.
                </p>
              </div>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary-dark transition-all"
              >
                Go to Dashboard
              </Link>
            </div>
          )}

        </div>

        {/* Motivational / Guidance Box */}
        <div className="p-5 rounded-2xl bg-[#EAF0EC] border border-[#D5E2D9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary text-white rounded-xl flex-shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-primary">Continuous Evaluation System</h4>
              <p className="text-xs text-[#4A5D54]">
                Weekly tests and doubt sessions are held every Sunday at Khot Classes Sangli.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="text-xs font-bold text-primary hover:underline whitespace-nowrap"
          >
            Check Tuition Fees & Receipts →
          </Link>
        </div>

      </div>
    </div>
  );
};

export default StudentMarks;

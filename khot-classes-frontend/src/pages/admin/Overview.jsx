import { API_BASE_URL } from '../../config/api';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Users, CheckCircle, Clock, TrendingUp, IndianRupee, AlertCircle as LucideAlertCircle, Info, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Overview = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalData, setModalData] = useState({ isOpen: false, title: '', names: [] });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/dashboard/stats`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          setStats(await res.json());
        }
      } catch (err) {
        console.error("Failed to load stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  if (loading) return <div className="p-8 animate-pulse text-gray-500">Loading metrics...</div>;
  if (!stats) return <div className="p-8 text-red-500">Failed to load overview data.</div>;

  const COLORS = ['#1e40af', '#0ea5e9', '#f59e0b'];

  const openModal = (title, names) => {
    if (names && names.length > 0) {
      setModalData({ isOpen: true, title, names });
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Key metrics and tuition institute performance</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <MetricCard title="Total Students" value={stats.totalStudents} icon={<Users className="text-primary" />} onClick={() => openModal('Total Students', stats.totalStudentNames)} isClickable={true} />
        <MetricCard title="Students Paid" value={stats.paidStudents} icon={<CheckCircle className="text-green-500" />} onClick={() => openModal('Students Paid', stats.paidStudentNames)} isClickable={true} />
        <MetricCard title="Pending Fees" value={stats.unpaidStudents} icon={<Clock className="text-amber-500" />} onClick={() => openModal('Students Pending Fees', stats.unpaidStudentNames)} isClickable={true} />
        <MetricCard title="Total Collection" value={`₹${stats.totalFeesCollected}`} icon={<TrendingUp className="text-purple-500" />} />
        <MetricCard title="Current Month" value={`₹${stats.currentMonthCollection}`} icon={<IndianRupee className="text-primary" />} />
        <MetricCard title="Pending Amount" value={`₹${stats.pendingAmount}`} icon={<AlertCircle className="text-red-500" />} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800">Monthly Revenue Collection</h3>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              Total: ₹{stats.totalFeesCollected || 0}
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.collectionTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis domain={[0, 'auto']} axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value}`} />
                <Tooltip cursor={{fill: '#f3f4f6'}} formatter={(value) => [`₹${value}`, 'Revenue']} />
                <Bar dataKey="amount" fill="#2C5346" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-6">Students by Standard</h3>
          <div className="h-72 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.standardDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="standard"
                >
                  {stats.standardDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Custom Legend */}
            <div className="absolute top-0 right-0 space-y-2 text-sm">
              {stats.standardDistribution.map((entry, index) => (
                <div key={entry.standard} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                  <span className="text-gray-600">{entry.standard} ({entry.count})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Alerts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Payments */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-gray-600" />
            Recent Payments
          </h3>
          <div className="space-y-4">
            {stats.recentPayments && stats.recentPayments.length > 0 ? (
              stats.recentPayments.map(payment => (
                <div key={payment.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{payment.student?.name || 'Student'}</p>
                    <p className="text-xs text-gray-500">{payment.monthFor}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">₹{payment.amount}</p>
                    <p className={`text-xs ${payment.status === 'SUCCESS' ? 'text-green-600' : 'text-amber-600'}`}>
                      {payment.status}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No recent payments found.</p>
            )}
          </div>
        </div>

        {/* Dashboard Alerts */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            System Alerts
          </h3>
          <div className="space-y-4">
            {stats.unpaidStudents > 0 && (
              <div className="flex gap-3 p-3 bg-red-50 text-red-700 rounded-lg border border-red-100">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-bold">Pending Fees Alert</p>
                  <p className="text-xs mt-1">{stats.unpaidStudents} students have overdue tuition fees.</p>
                </div>
              </div>
            )}
            
            <div className="flex gap-3 p-3 bg-gray-100 text-black rounded-lg border border-gray-200">
              <Info className="h-5 w-5 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold">New Registrations</p>
                <p className="text-xs mt-1">Check the Students tab to assign standards to 2 new students.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalData.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h2 className="font-bold text-gray-800">{modalData.title}</h2>
              <button onClick={() => setModalData({ isOpen: false, title: '', names: [] })} className="text-gray-500 hover:text-gray-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto">
              {modalData.names.length === 0 ? (
                <p className="text-gray-500 text-sm">No students found.</p>
              ) : (
                <ul className="space-y-2">
                  {modalData.names.map((name, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-black"></div>
                      {name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end">
              <button onClick={() => setModalData({ isOpen: false, title: '', names: [] })} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium rounded-md">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

const MetricCard = ({ title, value, icon, onClick, isClickable }) => (
  <div 
    onClick={onClick}
    className={`bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 ${isClickable ? 'cursor-pointer hover:shadow-md hover:border-gray-400 transition-all' : ''}`}
  >
    <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

// Fallback for missing icon
const AlertCircle = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="12"></line>
    <line x1="12" y1="16" x2="12.01" y2="16"></line>
  </svg>
);

export default Overview;

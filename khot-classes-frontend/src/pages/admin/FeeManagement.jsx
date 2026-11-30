import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CreditCard, Download, Search, Trash2, CheckCircle, XCircle, AlertCircle, Clock, Banknote, User, Plus, X } from 'lucide-react';
import { generateReceipt } from '../../utils/generateReceipt';
import { API_BASE_URL } from '../../config/api';

const FeeManagement = () => {
  const { token } = useAuth();
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Cash Payment Modal States
  const [showCashModal, setShowCashModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [cashAmount, setCashAmount] = useState('');
  const [cashRemarks, setCashRemarks] = useState('');
  const [submittingCash, setSubmittingCash] = useState(false);

  const fetchPayments = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/payments`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setPayments(await res.json());
      }
    } catch (err) {
      console.error("Failed to load payments", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    setStudentsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/students/fee-summary`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setStudents(data);
          setStudentsLoading(false);
          return;
        }
      }

      // Fallback to /api/admin/students if fee-summary was empty
      const fallbackRes = await fetch(`${API_BASE_URL}/api/admin/students`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (fallbackRes.ok) {
        const profiles = await fallbackRes.json();
        if (Array.isArray(profiles) && profiles.length > 0) {
          const formatted = profiles.map(p => ({
            userId: p.user?.id || p.id,
            name: p.user?.name || 'Student',
            email: p.user?.email || '',
            studentId: p.studentId || `KC-${p.id}`,
            standard: p.standard || '9th Standard',
            division: p.division || 'Batch A',
            totalFee: 14000,
            paidAmount: 0,
            pendingAmount: 14000,
            feeMonth: (p.standard || 'Course') + ' Tuition'
          }));
          setStudents(formatted);
        }
      }
    } catch (err) {
      console.error("Failed to load students fee summary", err);
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchStudents();
  }, [token]);

  const handleApprove = async (id) => {
    if (!window.confirm("Verify and approve this UPI payment? This will update the student's fee balance and unlock their official receipt.")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/payments/${id}/approve`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Payment verified and approved successfully!");
        fetchPayments();
        fetchStudents();
      } else {
        const err = await res.json().catch(() => ({}));
        alert("Approval failed: " + (err.message || "Unknown error"));
      }
    } catch (err) {
      alert("Network error: " + err.message);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Reject this payment submission? Dues will not be cleared.")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/payments/${id}/reject`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Payment submission rejected.");
        fetchPayments();
        fetchStudents();
      }
    } catch (err) {
      alert("Network error: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this payment record completely?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/payments/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchPayments();
        fetchStudents();
      }
    } catch (err) {}
  };

  const handleRecordCash = async (e) => {
    e.preventDefault();
    if (!selectedStudentId) {
      alert("Please select a student.");
      return;
    }
    const numAmount = parseFloat(cashAmount);
    if (!numAmount || numAmount <= 0) {
      alert("Please enter a valid cash amount greater than zero.");
      return;
    }

    const currentStudent = students.find(s => String(s.userId) === String(selectedStudentId));
    if (currentStudent && numAmount > currentStudent.pendingAmount) {
      alert(`Amount cannot exceed the student's pending dues of ₹${currentStudent.pendingAmount}`);
      return;
    }

    try {
      setSubmittingCash(true);
      const res = await fetch(`${API_BASE_URL}/api/admin/payments/cash`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: selectedStudentId,
          amount: numAmount,
          remarks: cashRemarks.trim() || 'Paid in Cash at Office'
        })
      });

      const resData = await res.json();
      if (!res.ok) {
        alert("Failed to record cash payment: " + (resData.message || "Unknown error"));
        return;
      }

      alert(`✅ Cash Payment of ₹${numAmount.toLocaleString('en-IN')} Recorded Successfully!\n\nThe student's balance has been updated immediately and their official stamped PDF receipt is now available.`);

      // Prompt to immediately download receipt for the student at the office desk
      if (window.confirm("Would you like to generate and download the official Cash Receipt PDF right now?")) {
        const studentObj = {
          name: currentStudent?.name,
          email: currentStudent?.email,
          id: currentStudent?.userId
        };
        const profileObj = {
          studentId: currentStudent?.studentId,
          standard: currentStudent?.standard
        };
        generateReceipt(resData.payment, profileObj, studentObj);
      }

      setShowCashModal(false);
      setSelectedStudentId('');
      setCashAmount('');
      setCashRemarks('');
      await fetchPayments();
      await fetchStudents();

    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setSubmittingCash(false);
    }
  };

  const selectedStudentObj = students.find(s => String(s.userId) === String(selectedStudentId));
  const pendingCount = payments.filter(p => p.status === 'PENDING_VERIFICATION').length;

  const filteredPayments = payments.filter(p => {
    const matchesSearch = 
      p.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.monthFor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.transactionId && p.transactionId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.paymentMode && p.paymentMode.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (filterStatus === 'PENDING') {
      return matchesSearch && p.status === 'PENDING_VERIFICATION';
    }
    if (filterStatus === 'SUCCESS') {
      return matchesSearch && p.status === 'SUCCESS';
    }
    if (filterStatus === 'CASH') {
      return matchesSearch && (p.paymentMode && p.paymentMode.toLowerCase().includes('cash'));
    }
    return matchesSearch;
  });

  if (loading) return <div className="p-8 animate-pulse text-gray-500">Loading fee records...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fee & Tuition Payment Management</h1>
          <p className="text-gray-500 mt-1">Record offline cash payments and verify student online UPI transfers</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => {
              fetchStudents();
              setShowCashModal(true);
            }}
            className="w-full sm:w-auto bg-primary hover:bg-primary-dark text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-xs flex items-center justify-center gap-2"
          >
            <Banknote className="h-4 w-4" />
            <span>+ Record Cash Payment</span>
          </button>

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search student, UTR or Cash..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 pb-3">
        <button
          onClick={() => setFilterStatus('ALL')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            filterStatus === 'ALL' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          All Payments ({payments.length})
        </button>
        <button
          onClick={() => setFilterStatus('PENDING')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-2 ${
            filterStatus === 'PENDING' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
          }`}
        >
          <Clock className="h-4 w-4" />
          Pending Verification ({pendingCount})
        </button>
        <button
          onClick={() => setFilterStatus('CASH')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
            filterStatus === 'CASH' ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
          }`}
        >
          <Banknote className="h-4 w-4" />
          Cash Payments
        </button>
        <button
          onClick={() => setFilterStatus('SUCCESS')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            filterStatus === 'SUCCESS' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Approved & Verified
        </button>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-[#FAF7F2]">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Transaction Ref & Mode</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Course / Plan</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                    <CreditCard className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                    No payments found matching your filter.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => {
                  const isCash = (payment.paymentMode || '').toLowerCase().includes('cash');
                  return (
                    <tr key={payment.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-gray-900 font-mono">
                          {payment.transactionId || `TXN-${payment.id}`}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            isCash ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-blue-50 text-blue-800 border border-blue-200'
                          }`}>
                            {isCash ? '💵 CASH (OFFICE)' : '📱 UPI TRANSFER'}
                          </span>
                          <span className="text-xs text-gray-400">
                            {new Date(payment.paymentDate).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{payment.student?.name || 'Unknown'}</div>
                        <div className="text-xs text-gray-500">{payment.student?.email || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                          {payment.monthFor || 'Tuition Fee'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                        ₹{payment.amount?.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${
                          payment.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                          payment.status === 'PENDING_VERIFICATION' ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse' :
                          'bg-rose-100 text-rose-800 border border-rose-300'
                        }`}>
                          {payment.status === 'SUCCESS' ? 'VERIFIED & PAID' :
                           payment.status === 'PENDING_VERIFICATION' ? 'PENDING VERIFICATION' : payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2.5">
                          {payment.status === 'PENDING_VERIFICATION' && (
                            <>
                              <button
                                onClick={() => handleApprove(payment.id)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors"
                                title="Approve and verify payment against bank records"
                              >
                                <CheckCircle className="h-3.5 w-3.5" /> Approve
                              </button>
                              <button
                                onClick={() => handleReject(payment.id)}
                                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                                title="Reject unverified / invalid transaction"
                              >
                                <XCircle className="h-3.5 w-3.5" /> Reject
                              </button>
                            </>
                          )}

                          {payment.status === 'SUCCESS' && (
                            <button 
                              onClick={() => generateReceipt(payment, null, payment.student)}
                              className="text-primary hover:text-primary-dark inline-flex items-center gap-1 bg-pastel-sage/50 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-primary/20 hover:shadow-xs transition-all"
                              title="Download official stamped receipt PDF"
                            >
                              <Download className="h-3.5 w-3.5" /> Receipt
                            </button>
                          )}

                          <button 
                            onClick={() => handleDelete(payment.id)} 
                            className="text-gray-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                            title="Delete record"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* RECORD CASH PAYMENT MODAL DIALOG                                          */}
      {/* ========================================================================= */}
      {showCashModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#E8E2D5] space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl">
                  <Banknote className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Record Cash Fee Payment</h3>
                  <p className="text-xs text-gray-500">Collect tuition fee in person at Khot Classes office</p>
                </div>
              </div>
              <button 
                onClick={() => setShowCashModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRecordCash} className="space-y-4">
              
              {/* Select Student */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Select Enrolled Student *
                  </label>
                  <button
                    type="button"
                    onClick={fetchStudents}
                    className="text-[11px] text-primary hover:underline font-semibold"
                  >
                    {studentsLoading ? 'Refreshing...' : '↻ Refresh List'}
                  </button>
                </div>
                <select
                  value={selectedStudentId}
                  onChange={(e) => {
                    setSelectedStudentId(e.target.value);
                    const stu = students.find(s => String(s.userId) === e.target.value);
                    if (stu && stu.pendingAmount > 0) {
                      setCashAmount(stu.pendingAmount.toString());
                    } else {
                      setCashAmount('');
                    }
                  }}
                  required
                  disabled={studentsLoading}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-primary focus:border-primary font-medium disabled:bg-gray-50"
                >
                  <option value="">
                    {studentsLoading 
                      ? '-- Loading students list... --' 
                      : (students.length === 0 ? '-- No students found --' : `-- Choose Student (${students.length} available) --`)}
                  </option>
                  {students.map((stu) => (
                    <option key={stu.userId} value={stu.userId}>
                      {stu.name} ({stu.standard || 'Course'} - {stu.studentId || `ID:${stu.userId}`}) • Due: ₹{stu.pendingAmount?.toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
                {students.length === 0 && !studentsLoading && (
                  <p className="text-xs text-amber-600 mt-1">
                    No enrolled students detected. Please ensure the backend server is active on port 8080.
                  </p>
                )}
              </div>

              {/* Student Fee Overview Box */}
              {selectedStudentObj && (
                <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#ECE6DB] space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Enrolled Plan:</span>
                    <span className="font-bold text-gray-900">{selectedStudentObj.feeMonth || 'Tuition Package'}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#ECE6DB] text-center">
                    <div>
                      <div className="text-[11px] text-gray-500">Total Fee</div>
                      <div className="text-sm font-bold text-gray-900">₹{selectedStudentObj.totalFee?.toLocaleString('en-IN')}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-emerald-600">Already Paid</div>
                      <div className="text-sm font-bold text-emerald-700">₹{selectedStudentObj.paidAmount?.toLocaleString('en-IN')}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-rose-600">Pending Due</div>
                      <div className="text-sm font-bold text-rose-700">₹{selectedStudentObj.pendingAmount?.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Cash Amount */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Cash Amount Received (₹) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-gray-500 font-bold">₹</span>
                  <input
                    type="number"
                    min="1"
                    max={selectedStudentObj?.pendingAmount || 50000}
                    value={cashAmount}
                    onChange={(e) => setCashAmount(e.target.value)}
                    placeholder="Enter cash amount"
                    required
                    className="w-full pl-8 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-bold text-gray-900 focus:ring-primary focus:border-primary"
                  />
                </div>

                {/* Quick Select Buttons */}
                {selectedStudentObj && selectedStudentObj.pendingAmount > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setCashAmount(selectedStudentObj.pendingAmount.toString())}
                      className="px-2.5 py-1 bg-white hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold border border-gray-300"
                    >
                      Clear Full Due (₹{selectedStudentObj.pendingAmount.toLocaleString('en-IN')})
                    </button>
                    {selectedStudentObj.pendingAmount > 2000 && (
                      <button
                        type="button"
                        onClick={() => setCashAmount(Math.round(selectedStudentObj.pendingAmount / 2).toString())}
                        className="px-2.5 py-1 bg-white hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold border border-gray-300"
                      >
                        50% (₹{Math.round(selectedStudentObj.pendingAmount / 2).toLocaleString('en-IN')})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setCashAmount('1000')}
                      className="px-2.5 py-1 bg-white hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold border border-gray-300"
                    >
                      ₹1,000
                    </button>
                  </div>
                )}
              </div>

              {/* Office Remarks / Receipt Notes */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Office Receipt Notes / Remarks <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={cashRemarks}
                  onChange={(e) => setCashRemarks(e.target.value)}
                  placeholder="e.g. Received in cash by Mrs. Gouri Khot"
                  className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 focus:ring-primary focus:border-primary"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCashModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingCash || !selectedStudentId || !cashAmount}
                  className="px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-bold shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  {submittingCash ? 'Recording...' : `Record Cash Payment of ₹${cashAmount ? parseFloat(cashAmount).toLocaleString('en-IN') : '0'}`}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default FeeManagement;

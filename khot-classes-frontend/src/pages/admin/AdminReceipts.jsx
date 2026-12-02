import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FileText, Download, Trash2, Search, Banknote, Smartphone, CheckCircle, AlertCircle, User, GraduationCap, IndianRupee } from 'lucide-react';
import { generateReceipt } from '../../utils/generateReceipt';
import { API_BASE_URL } from '../../config/api';

const JUNIOR_STANDARDS = ['5th Standard', '6th Standard', '7th Standard'];

const AdminReceipts = () => {
  const { token } = useAuth();
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [studentName, setStudentName] = useState('');
  const [standard, setStandard] = useState('5th Standard');
  const [paymentMode, setPaymentMode] = useState('CASH'); // 'CASH' | 'ONLINE'
  const [transactionId, setTransactionId] = useState('');
  const [amount, setAmount] = useState('');
  const [feeDescription, setFeeDescription] = useState('');

  // Feedback & filtering
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [lastReceipt, setLastReceipt] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStd, setFilterStd] = useState('ALL');

  const fetchReceipts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/manual-receipts`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setReceipts(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Failed to load manual receipts', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceipts();
  }, [token]);

  const downloadReceiptPdf = (rec) => {
    const paymentObj = {
      id: rec.id,
      amount: rec.amount,
      paymentDate: rec.paymentDate || new Date().toISOString(),
      paymentMode: rec.paymentMode,
      monthFor: rec.feeDescription || `${rec.standard} Tuition Fee`,
      transactionId: rec.transactionId
    };
    const profileObj = {
      studentId: `KC-JR-${String(rec.id || 1).padStart(3, '0')}`,
      standard: rec.standard
    };
    const userObj = {
      name: rec.studentName
    };
    generateReceipt(paymentObj, profileObj, userObj);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!studentName.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter the student name.' });
      return;
    }

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      setStatusMsg({ type: 'error', text: 'Please enter a valid fee amount greater than ₹0.' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        studentName: studentName.trim(),
        standard,
        paymentMode: paymentMode === 'CASH' ? 'Cash (Office Desk)' : 'Online / UPI',
        transactionId: paymentMode === 'ONLINE' ? transactionId.trim() : '',
        amount: numAmount,
        feeDescription: feeDescription.trim() || `${standard} Tuition Fee`
      };

      const res = await fetch(`${API_BASE_URL}/api/admin/manual-receipts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Could not save receipt record.');
      }

      const savedReceipt = data.receipt;
      setLastReceipt(savedReceipt);
      downloadReceiptPdf(savedReceipt);

      setStatusMsg({
        type: 'success',
        text: `Official stamped receipt generated & downloaded for ${savedReceipt.studentName} (${savedReceipt.standard} • ₹${Number(savedReceipt.amount).toLocaleString('en-IN')}).`
      });

      // Reset form inputs
      setStudentName('');
      setAmount('');
      setTransactionId('');
      setFeeDescription('');
      await fetchReceipts();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to generate receipt.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this receipt record from history?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/manual-receipts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setReceipts(prev => prev.filter(r => r.id !== id));
        if (lastReceipt?.id === id) setLastReceipt(null);
      }
    } catch (err) {
      console.error('Error deleting receipt:', err);
    }
  };

  const filteredReceipts = receipts.filter(rec => {
    const matchesStd = filterStd === 'ALL' || rec.standard === filterStd;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      (rec.studentName || '').toLowerCase().includes(q) ||
      (rec.standard || '').toLowerCase().includes(q) ||
      (rec.transactionId || '').toLowerCase().includes(q);
    return matchesStd && matchesSearch;
  });

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pastel-sage text-primary text-xs font-bold mb-2">
          <GraduationCap className="h-3.5 w-3.5" />
          <span>5th, 6th & 7th Standard</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Junior Batch Fee Receipts</h1>
        <p className="text-gray-500 mt-1 text-sm">
          Generate and download official Khot Classes stamped PDF receipts for 5th, 6th, and 7th standard students without needing student accounts.
        </p>
      </div>

      {statusMsg.text && (
        <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          statusMsg.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <div className="flex items-center gap-2.5 text-sm font-medium">
            {statusMsg.type === 'success'
              ? <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
              : <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />}
            <span>{statusMsg.text}</span>
          </div>
          {statusMsg.type === 'success' && lastReceipt && (
            <button
              type="button"
              onClick={() => downloadReceiptPdf(lastReceipt)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0 transition-colors"
            >
              <Download className="h-3.5 w-3.5" /> Download Again
            </button>
          )}
        </div>
      )}

      {/* Receipt Generator Form */}
      <div className="bg-white rounded-3xl border border-[#E8E2D5] shadow-xs overflow-hidden">
        <div className="bg-[#FAF7F2] px-6 py-4 border-b border-[#ECE6DB] flex items-center gap-3">
          <div className="p-2 bg-pastel-sage text-primary rounded-xl">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#18221E]">Create & Generate Fee Receipt</h2>
            <p className="text-xs text-[#5A6C63]">Produces the exact same stamped PDF receipt used for 8th–10th students</p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Student Name */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Student Full Name *
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter student full name"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF7F2] border border-[#E2DAD0] rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            {/* Standard Selection (5th to 7th) */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Select Standard (5th – 7th) *
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {JUNIOR_STANDARDS.map((std) => (
                  <button
                    key={std}
                    type="button"
                    onClick={() => setStandard(std)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                      standard === std
                        ? 'bg-primary text-white border-primary shadow-xs'
                        : 'bg-[#FAF7F2] text-[#4A5D54] border-[#E2DAD0] hover:bg-white'
                    }`}
                  >
                    {std.replace(' Standard', ' Std')}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Mode Selection */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Payment Mode *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMode('CASH')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold border transition-all ${
                    paymentMode === 'CASH'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-500 ring-1 ring-emerald-500'
                      : 'bg-[#FAF7F2] text-gray-600 border-[#E2DAD0] hover:bg-white'
                  }`}
                >
                  <Banknote className="h-4 w-4 text-emerald-700" />
                  <span>Cash</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode('ONLINE')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold border transition-all ${
                    paymentMode === 'ONLINE'
                      ? 'bg-blue-50 text-blue-900 border-blue-500 ring-1 ring-blue-500'
                      : 'bg-[#FAF7F2] text-gray-600 border-[#E2DAD0] hover:bg-white'
                  }`}
                >
                  <Smartphone className="h-4 w-4 text-blue-700" />
                  <span>Online / UPI</span>
                </button>
              </div>
            </div>

            {/* Amount Paid */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Fees Amount Paid (₹) *
              </label>
              <div className="relative">
                <IndianRupee className="h-4 w-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount (e.g. 5000)"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF7F2] border border-[#E2DAD0] rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            {/* Optional UPI Ref when Online */}
            {paymentMode === 'ONLINE' && (
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  UPI / Transaction Reference (Optional)
                </label>
                <input
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. 432819045612 (auto-generated if blank)"
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2DAD0] rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            )}

            {/* Fee Description / Remarks */}
            <div className={paymentMode === 'CASH' ? 'md:col-span-2' : ''}>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Receipt Particulars / Description (Optional)
              </label>
              <input
                type="text"
                value={feeDescription}
                onChange={(e) => setFeeDescription(e.target.value)}
                placeholder={`Default: ${standard} Tuition Fee`}
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2DAD0] rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-xl text-sm shadow-xs transition-all disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>
                {submitting
                  ? 'Generating Receipt...'
                  : `Generate & Download Receipt${amount ? ` (₹${Number(amount).toLocaleString('en-IN')})` : ''}`}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Previously Issued Receipts List */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {['ALL', ...JUNIOR_STANDARDS].map((std) => (
              <button
                key={std}
                onClick={() => setFilterStd(std)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filterStd === std
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-white text-gray-600 border border-[#E8E2D5] hover:bg-[#FAF7F2]'
                }`}
              >
                {std === 'ALL' ? `All Receipts (${receipts.length})` : std}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search student or receipt ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-[#E2DAD0] rounded-xl text-sm focus:ring-primary focus:border-primary"
            />
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-2.5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xs border border-[#E8E2D5] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-[#FAF7F2]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Receipt Ref & Date</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Student Name</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Standard</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Mode</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-sm text-gray-500">Loading issued receipts...</td>
                  </tr>
                ) : filteredReceipts.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center text-sm text-gray-500">
                      No 5th–7th standard receipts issued yet. Fill in the form above to generate one.
                    </td>
                  </tr>
                ) : (
                  filteredReceipts.map((rec) => {
                    const isCash = (rec.paymentMode || '').toLowerCase().includes('cash');
                    return (
                      <tr key={rec.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-xs font-mono font-bold text-gray-800">{rec.transactionId}</div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            {rec.paymentDate ? new Date(rec.paymentDate).toLocaleDateString('en-IN') : 'Today'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-gray-900">{rec.studentName}</div>
                          <div className="text-xs text-gray-500">{rec.feeDescription}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-pastel-sage text-primary">
                            {rec.standard}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                            isCash
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-blue-50 text-blue-800 border border-blue-200'
                          }`}>
                            {isCash ? '💵 CASH' : '📱 ONLINE / UPI'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                          ₹{Number(rec.amount).toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => downloadReceiptPdf(rec)}
                              className="text-primary hover:text-primary-dark inline-flex items-center gap-1.5 bg-pastel-sage/50 px-3 py-1.5 rounded-lg text-xs font-bold border border-primary/20 hover:shadow-xs transition-all"
                              title="Download official stamped PDF receipt"
                            >
                              <Download className="h-3.5 w-3.5" /> Receipt
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(rec.id)}
                              className="text-gray-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                              title="Delete receipt record"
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
      </div>
    </div>
  );
};

export default AdminReceipts;

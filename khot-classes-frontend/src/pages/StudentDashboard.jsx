import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Mail, BookOpen, CreditCard, Calendar, CheckCircle, Info, FileText, Download, Award, AlertCircle, QrCode, Copy, Check, ExternalLink } from 'lucide-react';
import { generateReceipt } from '../utils/generateReceipt';
import { API_BASE_URL } from '../config/api';

const StudentDashboard = () => {
  const { user, token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [error, setError] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [updatingPlan, setUpdatingPlan] = useState(false);

  const handleSwitchPlan = async (subjects) => {
    try {
      setUpdatingPlan(true);
      const standard = data?.profile?.standard || data?.enrollmentRequests?.[0]?.standard || '10th Standard';
      const res = await fetch(`${API_BASE_URL}/api/student/fee/update-subject-plan`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ standard, subjects })
      });
      if (res.ok) {
        await fetchData();
      } else {
        const errJson = await res.json().catch(() => ({}));
        alert(errJson.message || 'Could not update subject fee plan');
      }
    } catch (err) {
      alert('Error updating subject fee plan: ' + err.message);
    } finally {
      setUpdatingPlan(false);
    }
  };

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const updates = {
      mobileNumber: formData.get('mobileNumber'),
      parentContact: formData.get('parentContact')
    };
    alert('Profile update API will be integrated next phase. Values: ' + JSON.stringify(updates));
    setIsEditingProfile(false);
  };

  const fetchData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/student/dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }
      
      const json = await response.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handlePayment = async () => {
    try {
      const pendingDue = data?.currentFee?.pendingAmount || 0;
      const amountToPay = customAmount ? parseFloat(customAmount) : pendingDue;

      if (!amountToPay || amountToPay <= 0) {
        alert('Please enter a valid amount.');
        return;
      }

      if (amountToPay < 1000 && pendingDue >= 1000) {
        alert('Minimum payment installment is ₹1,000.');
        return;
      }

      if (amountToPay > pendingDue) {
        alert(`Payment cannot exceed pending due of ₹${pendingDue}`);
        return;
      }

      // Mandatory UTR validation
      if (!utrNumber.trim()) {
        alert('Please enter the 12-digit UPI Reference / UTR Number from your payment app after completing the transfer.');
        return;
      }

      if (utrNumber.trim().length < 6) {
        alert('Please enter a valid 12-digit UPI UTR / Transaction Reference Number.');
        return;
      }

      setPaymentProcessing(true);

      const response = await fetch(`${API_BASE_URL}/api/student/payment/pay`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: amountToPay,
          paymentMode: 'UPI QR (Gouri Khot - sachinkhot7646-2@okaxis)',
          utrNumber: utrNumber.trim()
        })
      });

      const resData = await response.json();

      if (!response.ok) {
        alert('Submission failed: ' + (resData.message || 'Unknown error'));
        return;
      }

      alert(`✅ UPI Payment Reference Submitted!\n\nAmount: ₹${amountToPay.toLocaleString('en-IN')}\nUTR Ref: ${utrNumber.trim()}\nStatus: PENDING ADMIN VERIFICATION\n\nYour transaction has been submitted to Khot Classes administration. Once verified against bank records, your fee status will update to PAID and your official stamped receipt will be unlocked for download.`);

      setCustomAmount('');
      setUtrNumber('');
      setShowQrModal(false);
      await fetchData();

    } catch (err) {
      alert("Error submitting payment reference: " + err.message);
    } finally {
      setPaymentProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700">
          <p className="font-bold">Error loading dashboard</p>
          <p>{error}</p>
          <p className="text-sm mt-2">Note: Ensure the Spring Boot backend is running and connected.</p>
        </div>
      </div>
    );
  }

  const { profile, currentFee, recentPayments } = data || {};
  const isPayMode = new URLSearchParams(window.location.search).get('pay') === 'true';

  return (
    <div className="bg-[#FAF7F2] min-h-screen pb-16">
      {/* Header Banner */}
      <div className="bg-primary text-white py-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Welcome back, {user?.name}!</h1>
              <div className="mt-2.5 inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-white/10 backdrop-blur-xs rounded-full text-xs sm:text-sm font-medium text-white border border-white/20">
                <span>Student Roll ID: <span className="font-bold tracking-wide text-pastel-butter">{profile?.studentId || ('KC-2026-' + String(user?.id || 1).padStart(3, '0'))}</span></span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span className="text-xs text-white/90 font-medium">{profile?.standard || '10th Standard'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/marks"
                className="px-4 py-2.5 bg-white/15 hover:bg-white text-white hover:text-primary rounded-xl text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 border border-white/25 shadow-xs"
              >
                <Award className="h-4 w-4 text-pastel-butter" />
                <span>View My Marks</span>
              </Link>
              <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-2 text-right hidden sm:block">
                <div className="text-[10px] text-white/80 uppercase font-semibold">Academic Year</div>
                <div className="text-xs font-bold text-white">2026–2027</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-8">
        
        {/* ========================================================================= */}
        {/* 1. PRIMARY FEATURED SECTION: FEE INFORMATION & UPI QR PAYMENT (FULL WIDTH) */}
        {/* ========================================================================= */}
        <div 
          id="fee-payment-section"
          className={`bg-white rounded-3xl shadow-sm border overflow-hidden transition-all duration-300 ${
            isPayMode ? 'border-primary ring-2 ring-primary/20 shadow-md' : 'border-[#E8E2D5]'
          }`}
        >
          {isPayMode && (
            <div className="bg-primary text-white text-xs font-bold text-center py-2 uppercase tracking-wider flex items-center justify-center gap-2">
              <CreditCard className="h-4 w-4" />
              <span>Tuition Fee Payment Portal • Scan UPI QR Code Below</span>
            </div>
          )}

          <div className="p-6 sm:p-8">
            {currentFee ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Side: Fee Summary & Controls (7 Cols / ~60%) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Title & Status */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECE6DB]">
                    <div>
                      <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-1">
                        <CreditCard className="h-4 w-4" />
                        <span>Fee Details</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-[#18221E]">{currentFee.feeMonth}</h2>
                    </div>

                    <div className="text-right">
                      {currentFee.pendingAmount > 0 && currentFee.dueDate && (
                        <div className="text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                          Due Date: {new Date(currentFee.dueDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dynamic Subject Plan Switcher */}
                  {currentFee.pendingAmount > 0 && (
                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8E2D5]">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-xs font-bold text-[#18221E] uppercase tracking-wide">Choose Subject Plan</span>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          currentFee.feeMonth?.toLowerCase().includes('single') 
                            ? 'bg-amber-100 text-amber-800' 
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {currentFee.feeMonth?.toLowerCase().includes('single') ? 'Single Subject (50% Fee)' : 'Both Subjects (Full Fee)'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <button
                          type="button"
                          disabled={updatingPlan}
                          onClick={() => handleSwitchPlan('Mathematics, Science')}
                          className={`p-3 rounded-xl font-semibold text-center border transition-all ${
                            !currentFee.feeMonth?.toLowerCase().includes('single')
                              ? 'bg-primary text-white border-primary shadow-xs' 
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div className="font-bold text-sm">Both Subjects</div>
                          <div className="text-xs opacity-90 font-normal mt-0.5">
                            {profile?.standard?.includes('8') ? '₹9,000' : profile?.standard?.includes('9') ? '₹15,000' : '₹16,000'} / year
                          </div>
                        </button>

                        <button
                          type="button"
                          disabled={updatingPlan}
                          onClick={() => handleSwitchPlan('Mathematics')}
                          className={`p-3 rounded-xl font-semibold text-center border transition-all ${
                            currentFee.feeMonth?.toLowerCase().includes('single')
                              ? 'bg-primary text-white border-primary shadow-xs' 
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div className="font-bold text-sm">Single Subject</div>
                          <div className="text-xs opacity-90 font-normal mt-0.5">
                            {profile?.standard?.includes('8') ? '₹4,500' : profile?.standard?.includes('9') ? '₹7,500' : '₹8,000'} (50% Half Fee)
                          </div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 3 Overview Stat Tiles in a row */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-[#FAF7F2] p-3.5 rounded-2xl border border-[#ECE6DB]">
                      <div className="text-xs text-[#5A6C63] font-medium">Total Course Fee</div>
                      <div className="text-lg sm:text-xl font-bold text-[#18221E] mt-1">₹{currentFee.totalAmount.toLocaleString('en-IN')}</div>
                    </div>

                    <div className="bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-100">
                      <div className="text-xs text-emerald-800 font-medium">Paid Amount</div>
                      <div className="text-lg sm:text-xl font-bold text-emerald-700 mt-1">₹{currentFee.paidAmount.toLocaleString('en-IN')}</div>
                    </div>

                    <div className="bg-rose-50/60 p-3.5 rounded-2xl border border-rose-100">
                      <div className="text-xs text-rose-800 font-medium">Pending Dues</div>
                      <div className="text-lg sm:text-xl font-extrabold text-rose-700 mt-1">₹{currentFee.pendingAmount.toLocaleString('en-IN')}</div>
                    </div>
                  </div>

                  {/* Payment Input & Controls */}
                  {currentFee.pendingAmount > 0 ? (
                    <div className="space-y-4 pt-2">
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="block text-xs font-bold text-[#18221E] uppercase tracking-wide">
                            Amount to Pay (Flexible Installment, Min ₹1,000)
                          </label>
                          {customAmount && (
                            <button 
                              type="button" 
                              onClick={() => setCustomAmount('')}
                              className="text-xs text-gray-400 hover:text-gray-600 font-medium"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                        
                        <div className="relative">
                          <span className="absolute left-3.5 top-2.5 text-gray-500 font-bold">₹</span>
                          <input 
                            type="number" 
                            min="1000" 
                            max={currentFee.pendingAmount} 
                            placeholder={currentFee.pendingAmount} 
                            value={customAmount} 
                            onChange={(e) => setCustomAmount(e.target.value)} 
                            className="w-full pl-8 pr-4 py-2.5 bg-white border border-[#E8E2D5] rounded-xl focus:ring-primary focus:border-primary font-bold text-[#18221E] text-base" 
                          />
                        </div>

                        {/* Quick Preset Buttons */}
                        <div className="flex flex-wrap gap-2 mt-2">
                          <button 
                            type="button" 
                            onClick={() => setCustomAmount('1000')} 
                            className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg font-semibold transition-colors"
                          >
                            Min ₹1,000
                          </button>
                          {currentFee.pendingAmount > 2000 && (
                            <button 
                              type="button" 
                              onClick={() => setCustomAmount(String(Math.round(currentFee.pendingAmount / 2)))} 
                              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg font-semibold transition-colors"
                            >
                              50% (₹{Math.round(currentFee.pendingAmount / 2).toLocaleString('en-IN')})
                            </button>
                          )}
                          <button 
                            type="button" 
                            onClick={() => setCustomAmount(String(currentFee.pendingAmount))} 
                            className="text-xs bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-lg font-bold transition-colors"
                          >
                            Full Due (₹{currentFee.pendingAmount.toLocaleString('en-IN')})
                          </button>
                        </div>
                      </div>

                      {/* Optional UTR Input */}
                      <div>
                        <label className="block text-xs font-bold text-[#18221E] mb-1">
                          UPI Reference / UTR Number <span className="text-amber-600 font-bold">* (12-digit number from UPI confirmation)</span>
                        </label>
                        <input 
                          type="text" 
                          placeholder="e.g. 12-digit UTR from GPay / PhonePe" 
                          value={utrNumber} 
                          onChange={(e) => setUtrNumber(e.target.value)} 
                          className="w-full px-3.5 py-2.5 bg-white border border-[#E8E2D5] rounded-xl text-sm focus:ring-primary focus:border-primary font-mono placeholder:font-sans placeholder:text-gray-400" 
                        />
                        <p className="text-[11px] text-[#5A6C63] mt-1">
                          Transfer via QR code, then paste the 12-digit UPI Transaction / UTR ID here to verify.
                        </p>
                      </div>

                      <button 
                        onClick={handlePayment}
                        disabled={paymentProcessing || !utrNumber.trim() || (customAmount !== '' && (parseFloat(customAmount) < 1000 || parseFloat(customAmount) > currentFee.pendingAmount))}
                        className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 px-6 rounded-xl transition-all flex justify-center items-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CheckCircle className="h-5 w-5" />
                        {paymentProcessing ? 'Submitting Payment for Verification...' : `Submit Payment of ₹${(customAmount ? parseFloat(customAmount) : currentFee.pendingAmount).toLocaleString('en-IN')} for Verification`}
                      </button>
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                        <CheckCircle className="h-6 w-6 text-emerald-700" />
                      </div>
                      <div>
                        <div className="font-bold text-base">All Tuition Dues Are Cleared!</div>
                        <div className="text-xs text-emerald-700 mt-0.5">Thank you! Your payment records and downloadable PDF receipts are available below.</div>
                      </div>
                    </div>
                  )}

                </div>

                {/* Right Side: UPI QR Code Section (5 Cols / ~40%) */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <div className="w-full max-w-sm p-6 rounded-3xl bg-gradient-to-b from-[#FAF7F2] to-white border-2 border-[#E8E2D5] text-center shadow-xs">
                    
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold mb-4 border border-emerald-200">
                      <QrCode className="h-3.5 w-3.5" />
                      <span>Instant UPI Payment</span>
                    </div>

                    {/* QR Code Container with click to enlarge */}
                    <div 
                      onClick={() => setShowQrModal(true)}
                      className="relative mx-auto w-56 p-3 bg-white rounded-2xl border-2 border-primary/20 shadow-xs cursor-pointer group hover:border-primary transition-all"
                      title="Click to view full-size QR code"
                    >
                      <img 
                        src="/images/khot_upi_qr.jpg" 
                        alt="Khot Classes UPI QR Code - Gouri Khot" 
                        className="w-full h-auto rounded-xl object-contain mx-auto"
                      />
                      <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold">
                        Click to Enlarge
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="text-base font-bold text-[#18221E]">Gouri Khot</div>
                      
                      <div className="mt-1.5 flex items-center justify-center gap-2">
                        <span className="font-mono bg-white px-2.5 py-1 rounded-lg text-xs font-semibold text-[#18221E] border border-gray-200">
                          sachinkhot7646-2@okaxis
                        </span>
                        <button 
                          type="button" 
                          onClick={() => {
                            navigator.clipboard.writeText('sachinkhot7646-2@okaxis');
                            setCopiedUpi(true);
                            setTimeout(() => setCopiedUpi(false), 2000);
                          }}
                          className="inline-flex items-center gap-1 text-primary hover:text-primary-dark font-bold text-xs bg-pastel-sage px-2 py-1 rounded-md transition-colors"
                        >
                          {copiedUpi ? <Check className="h-3.5 w-3.5 text-green-700" /> : <Copy className="h-3.5 w-3.5" />}
                          <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      <p className="text-xs text-[#5A6C63] mt-2 leading-relaxed">
                        Scan with Google Pay, PhonePe, Paytm, BHIM or any UPI app
                      </p>
                    </div>

                    {/* Direct Mobile UPI Link */}
                    <div className="mt-4 pt-4 border-t border-[#ECE6DB]">
                      <a
                        href={`upi://pay?pa=sachinkhot7646-2@okaxis&pn=Gouri%20Khot&am=${customAmount || currentFee.pendingAmount}&cu=INR&tn=Khot%20Classes%20Tuition%20Fee`}
                        className="inline-flex items-center gap-1.5 text-xs text-primary font-bold hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open directly in UPI App (Mobile)</span>
                      </a>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-8">
                {data?.enrollmentRequests && data.enrollmentRequests.length > 0 ? (
                  <div className="max-w-md mx-auto space-y-3">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-primary mb-1">
                      <CheckCircle className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#18221E]">Enrollment Submitted Successfully</h3>
                    <p className="text-xs text-[#5A6C63]">
                      Applied for {data.enrollmentRequests[0].standard} ({data.enrollmentRequests[0].subjects})
                    </p>
                    <button
                      onClick={() => handleSwitchPlan(data.enrollmentRequests[0].subjects || 'Mathematics, Science')}
                      disabled={updatingPlan}
                      className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-sm"
                    >
                      {updatingPlan ? 'Loading Fee Details...' : 'Initialize Tuition Fee & Proceed to Pay via UPI'}
                    </button>
                  </div>
                ) : (
                  <p className="text-[#5A6C63] text-sm">No fee records found for this student account.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. BALANCED SECONDARY SECTION: CLASS DETAILS, PAYMENT HISTORY & PROFILE   */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (7 Cols / ~60%): Class Info & Payment History */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Class Information */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-[#E8E2D5]">
              <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-[#ECE6DB]">
                <BookOpen className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold text-[#18221E]">Class & Academic Information</h2>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#ECE6DB]">
                  <p className="text-xs text-[#5A6C63] font-medium mb-1">Standard</p>
                  <p className="font-bold text-[#18221E] text-base">{profile?.standard || '10th Standard'}</p>
                </div>
                <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#ECE6DB]">
                  <p className="text-xs text-[#5A6C63] font-medium mb-1">Division</p>
                  <p className="font-bold text-[#18221E] text-base">{profile?.division || 'Batch A'}</p>
                </div>
                <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#ECE6DB] col-span-2 sm:col-span-1">
                  <p className="text-xs text-[#5A6C63] font-medium mb-1">Class Timings</p>
                  <p className="font-bold text-[#18221E] text-sm">4:00 PM – 7:00 PM</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-xs font-bold text-[#18221E] uppercase tracking-wider mb-2.5">Enrolled Subjects</h4>
                <div className="flex flex-wrap gap-2">
                  {['Mathematics', 'Science'].map(sub => (
                    <span key={sub} className="bg-pastel-sage/50 text-primary px-3.5 py-1.5 rounded-full text-xs font-bold border border-primary/20">
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Payment History Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-[#E8E2D5] overflow-hidden">
              <div className="px-6 py-5 border-b border-[#ECE6DB] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-bold text-[#18221E]">Payment History & Receipts</h2>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-[#FAF7F2]">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-bold text-[#5A6C63] uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-[#5A6C63] uppercase">Fee Description</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-[#5A6C63] uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-[#5A6C63] uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-bold text-[#5A6C63] uppercase">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {recentPayments && recentPayments.length > 0 ? (
                      recentPayments.map((payment) => (
                        <tr key={payment.id} className="hover:bg-gray-50/50">
                          <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-700">
                            {new Date(payment.paymentDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-xs font-bold text-gray-900">{payment.monthFor}</div>
                            <div className="text-[10px] text-[#5A6C63] mt-0.5 font-medium">
                              {payment.paymentMode || 'Tuition Fee'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-gray-900">
                            ₹{payment.amount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2.5 py-1 inline-flex text-[11px] leading-4 font-bold rounded-full ${
                              payment.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800' :
                              payment.status === 'PENDING_VERIFICATION' ? 'bg-amber-100 text-amber-800' :
                              'bg-rose-100 text-rose-800'
                            }`}>
                              {payment.status === 'SUCCESS' ? 'Verified & Paid' : 
                               payment.status === 'PENDING_VERIFICATION' ? 'Pending Verification' : payment.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-medium">
                            {payment.status === 'SUCCESS' ? (
                              <button 
                                onClick={() => generateReceipt(payment, profile, user)}
                                className="text-primary hover:text-primary-dark font-bold inline-flex items-center gap-1 bg-pastel-sage px-2.5 py-1 rounded-lg text-xs hover:shadow-xs"
                              >
                                <Download className="h-3.5 w-3.5" /> PDF
                              </button>
                            ) : (
                              <span className="text-[11px] text-gray-400 italic">Receipt on verification</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-xs text-gray-500">
                          No past payment records found. Payments made via the UPI QR code will appear here with instant downloadable receipts.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Exam Results (if present) */}
            {data?.marks?.length > 0 && (
              <div id="marks" className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E2D5]">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#ECE6DB]">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-amber-500" />
                    <h2 className="text-lg font-bold text-[#18221E]">Exam & Test Results</h2>
                  </div>
                  <Link
                    to="/marks"
                    className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Open Full Marks Page →
                  </Link>
                </div>
                <div className="space-y-3">
                  {data.marks.map(mark => (
                    <div key={mark.id} className="p-4 border border-[#ECE6DB] rounded-2xl flex justify-between items-center bg-[#FAF7F2]">
                      <div>
                        <h3 className="font-bold text-sm text-[#18221E]">{mark.examName}</h3>
                        <p className="text-xs text-[#5A6C63] font-medium">{mark.subject}</p>
                        <p className="text-[11px] text-[#7A8C82] mt-0.5">Date: {new Date(mark.examDate).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-black text-primary">
                          {mark.marksObtained} <span className="text-xs text-gray-400 font-medium">/ {mark.totalMarks}</span>
                        </div>
                        <p className="text-[11px] font-bold text-emerald-700">
                          {((mark.marksObtained / mark.totalMarks) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Column (5 Cols / ~40%): Profile & Application Details */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Profile Details Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E2D5]">
              <div className="flex justify-between items-center pb-4 mb-5 border-b border-[#ECE6DB]">
                <h2 className="text-lg font-bold text-[#18221E] flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Student Profile
                </h2>
                <button 
                  onClick={() => setIsEditingProfile(!isEditingProfile)} 
                  className="text-xs text-primary font-bold hover:underline"
                >
                  {isEditingProfile ? 'Cancel' : 'Edit Contact'}
                </button>
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Mobile Number</label>
                    <input 
                      type="text" 
                      name="mobileNumber"
                      defaultValue={profile?.mobileNumber}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-primary focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Parent Contact</label>
                    <input 
                      type="text" 
                      name="parentContact"
                      defaultValue={profile?.parentContact}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-primary focus:border-primary"
                    />
                  </div>
                  <button type="submit" className="w-full bg-primary text-white text-xs font-bold py-2 rounded-xl">
                    Save Updates
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAF7F2] border border-[#ECE6DB]">
                    <Mail className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#5A6C63] font-medium">Registered Email</p>
                      <p className="text-sm font-bold text-[#18221E]">{user?.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAF7F2] border border-[#ECE6DB]">
                    <Phone className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-[#5A6C63] font-medium">Student Contact Number</p>
                      <p className="text-sm font-bold text-[#18221E]">{profile?.mobileNumber || '+91 -'}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#ECE6DB]">
                    <p className="text-xs font-bold text-[#18221E] uppercase tracking-wider mb-3">Parent / Guardian Information</p>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1.5 border-b border-gray-50">
                        <span className="text-[#5A6C63]">Parent Name</span>
                        <span className="font-bold text-[#18221E]">{profile?.parentName || 'Parent / Guardian'}</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-[#5A6C63]">Parent Contact</span>
                        <span className="font-bold text-[#18221E]">{profile?.parentContact || '+91 -'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* My Enrollment Applications Card */}
            {data?.enrollmentRequests?.length > 0 && (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E2D5]">
                <div className="flex items-center gap-2 pb-4 mb-4 border-b border-[#ECE6DB]">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-bold text-[#18221E]">My Application Status</h2>
                </div>
                <div className="space-y-3">
                  {data.enrollmentRequests.map(req => (
                    <div key={req.id} className="p-4 border border-[#ECE6DB] rounded-2xl bg-[#FAF7F2]">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-sm text-[#18221E]">{req.standard}</h3>
                          <p className="text-xs text-[#5A6C63] mt-1 font-medium">Subjects: {req.subjects}</p>
                          <p className="text-[11px] text-[#7A8C82] mt-0.5">Applied: {new Date(req.submittedAt).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                          req.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 
                          req.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Enlarged QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-xl border border-gray-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-bold text-gray-900">Khot Classes UPI Payment</span>
              <button 
                onClick={() => setShowQrModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-[#FAF7F2] rounded-2xl border border-gray-200 mb-4">
              <img 
                src="/images/khot_upi_qr.jpg" 
                alt="Gouri Khot UPI QR" 
                className="w-full h-auto rounded-xl object-contain mx-auto"
              />
            </div>

            <div className="text-base font-bold text-gray-900">Gouri Khot</div>
            <div className="text-xs text-gray-500 mt-1 flex items-center justify-center gap-2">
              <span className="font-mono bg-gray-100 px-2 py-0.5 rounded font-semibold text-gray-800">
                sachinkhot7646-2@okaxis
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('sachinkhot7646-2@okaxis');
                  setCopiedUpi(true);
                  setTimeout(() => setCopiedUpi(false), 2000);
                }}
                className="text-primary hover:text-primary-dark font-semibold text-xs"
              >
                {copiedUpi ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-pastel-sage/30 text-xs text-primary font-medium">
              Amount to Pay: <strong className="text-base font-black text-primary">₹{(customAmount ? parseFloat(customAmount) : currentFee?.pendingAmount || 0).toLocaleString('en-IN')}</strong>
            </div>

            <button
              onClick={() => setShowQrModal(false)}
              className="mt-5 w-full bg-primary hover:bg-primary-dark text-white font-semibold py-2.5 rounded-xl text-sm"
            >
              Done Scanning
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;

const fs = require('fs');
let c = fs.readFileSync('src/pages/StudentDashboard.jsx', 'utf8');
c = c.replace(/const \[loading, setLoading\] = useState\(true\);/, 'const [loading, setLoading] = useState(true);\n  const [customAmount, setCustomAmount] = useState(\'\');');

// Update handlePayment to use customAmount
const oldFetch = "const orderResponse = await fetch('http://localhost:8080/api/student/payment/create-order', {\n        method: 'POST',\n        headers: {\n          'Authorization': `Bearer ${token}`\n        }\n      });";
const newFetch = "const amountToPay = customAmount ? parseFloat(customAmount) : null;\n      const orderResponse = await fetch('http://localhost:8080/api/student/payment/create-order', {\n        method: 'POST',\n        headers: {\n          'Authorization': `Bearer ${token}`,\n          'Content-Type': 'application/json'\n        },\n        body: amountToPay ? JSON.stringify({ amount: amountToPay }) : null\n      });";
c = c.replace(oldFetch, newFetch);

// Update button UI
const oldButton = "{currentFee.pendingAmount > 0 ? (\n                      <button \n                        onClick={handlePayment}\n                        className=\"w-full bg-primary hover:bg-blue-800 text-white font-bold py-3 px-4 rounded-lg transition-colors flex justify-center items-center gap-2 shadow-md\"\n                      >\n                        <CreditCard className=\"h-5 w-5\" />\n                        Pay Tuition Fee\n                      </button>\n                    ) : (";

const newButton = "{currentFee.pendingAmount > 0 ? (\n                      <div className=\"space-y-4\">\n                        <div>\n                          <label className=\"block text-sm font-medium text-gray-700 mb-1\">Amount to Pay (Flexible)</label>\n                          <div className=\"relative\">\n                            <span className=\"absolute left-3 top-3 text-gray-500\">₹</span>\n                            <input type=\"number\" max={currentFee.pendingAmount} placeholder={currentFee.pendingAmount} value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} className=\"w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary\" />\n                          </div>\n                        </div>\n                        <button \n                          onClick={handlePayment}\n                          disabled={customAmount !== '' && (parseFloat(customAmount) <= 0 || parseFloat(customAmount) > currentFee.pendingAmount)}\n                          className=\"w-full bg-primary hover:bg-blue-800 text-white font-bold py-3 px-4 rounded-lg transition-colors flex justify-center items-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed\"\n                        >\n                          <CreditCard className=\"h-5 w-5\" />\n                          Pay ₹{customAmount || currentFee.pendingAmount}\n                        </button>\n                      </div>\n                    ) : (";

c = c.replace(oldButton, newButton);

fs.writeFileSync('src/pages/StudentDashboard.jsx', c);

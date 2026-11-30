const fs = require('fs');
let c = fs.readFileSync('src/pages/StudentDashboard.jsx', 'utf8');

if (!c.includes('My Exam Results')) {
  // We need to add the Exam Results card.
  // First, add Award icon to lucide-react import
  c = c.replace(/import {([^}]+)} from 'lucide-react';/, "import {$1, Award} from 'lucide-react';");
  
  const marksCard = `
            {/* My Exam Results Card */}
            {data?.marks?.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative mt-8">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-500"></div>
                <div className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Award className="h-5 w-5 text-amber-500" />
                    My Exam Results
                  </h2>
                  <div className="space-y-4">
                    {data.marks.map(mark => (
                      <div key={mark.id} className="p-4 border border-gray-100 rounded-lg flex justify-between items-center bg-gray-50">
                        <div>
                          <h3 className="font-bold text-gray-900">{mark.examName}</h3>
                          <p className="text-sm text-gray-600 font-medium">{mark.subject}</p>
                          <p className="text-xs text-gray-500 mt-1">Date: {new Date(mark.examDate).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-black text-primary">
                            {mark.marksObtained} <span className="text-sm text-gray-400 font-medium">/ {mark.totalMarks}</span>
                          </div>
                          <p className="text-xs font-semibold text-gray-500 mt-1">
                            {((mark.marksObtained / mark.totalMarks) * 100).toFixed(1)}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
  `;
  
  // Insert it before the Fee Card
  c = c.replace("{/* Fee Card */}", marksCard + "\n            {/* Fee Card */}");
  
  fs.writeFileSync('src/pages/StudentDashboard.jsx', c);
}

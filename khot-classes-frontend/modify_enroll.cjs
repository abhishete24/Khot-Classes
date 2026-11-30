const fs = require('fs');
let content = fs.readFileSync('src/pages/EnrollmentForm.jsx', 'utf8');

// Add subjects to state
content = content.replace("standard: '',", "standard: '',\n    subjects: [],");

// Handle subject toggle function
const toggleSubject = `
  const handleSubjectToggle = (subject) => {
    setFormData(prev => {
      const subjects = prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject];
      return { ...prev, subjects };
    });
  };
`;
content = content.replace("const [loading, setLoading] = useState(false);", "const [loading, setLoading] = useState(false);\n" + toggleSubject);

// Update POST body to join subjects
content = content.replace("body: JSON.stringify(formData)", "body: JSON.stringify({...formData, subjects: formData.subjects.join(', ')})");

// Add Subject Checkboxes to UI
const checkboxes = `
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Subjects Taught</label>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-primary focus:ring-primary" 
                         checked={formData.subjects.includes('Mathematics')} 
                         onChange={() => handleSubjectToggle('Mathematics')} />
                  <span>Mathematics</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-primary focus:ring-primary" 
                         checked={formData.subjects.includes('Science')} 
                         onChange={() => handleSubjectToggle('Science')} />
                  <span>Science</span>
                </label>
              </div>
              {formData.subjects.length === 0 && <p className="text-xs text-red-500 mt-1">Please select at least one subject.</p>}
            </div>
`;

content = content.replace("<div>\n              <label className=\"block text-sm font-medium text-gray-700\">Student Full Name</label>", checkboxes + "\n            <div>\n              <label className=\"block text-sm font-medium text-gray-700\">Student Full Name</label>");

// Add validation to handleSubmit
const validation = `
    if (formData.subjects.length === 0) {
      setStatus({ type: 'error', message: 'Please select at least one subject to enroll.' });
      setLoading(false);
      return;
    }
`;
content = content.replace("setStatus({ type: '', message: '' });\n\n    try {", "setStatus({ type: '', message: '' });\n" + validation + "\n    try {");

fs.writeFileSync('src/pages/EnrollmentForm.jsx', content);

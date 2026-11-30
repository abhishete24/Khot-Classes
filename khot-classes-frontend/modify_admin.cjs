const fs = require('fs');
let c = fs.readFileSync('src/pages/AdminDashboard.jsx', 'utf8');
c = c.replace("import AdminEnrollments from './admin/AdminEnrollments';", "import AdminEnrollments from './admin/AdminEnrollments';\nimport AdminMarks from './admin/AdminMarks';");
c = c.replace("<Route path=\"enrollments\" element={<AdminEnrollments />} />", "<Route path=\"enrollments\" element={<AdminEnrollments />} />\n          <Route path=\"marks\" element={<AdminMarks />} />");
fs.writeFileSync('src/pages/AdminDashboard.jsx', c);

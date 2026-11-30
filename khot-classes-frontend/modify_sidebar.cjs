const fs = require('fs');
let c = fs.readFileSync('src/components/admin/AdminSidebar.jsx', 'utf8');
if (!c.includes('Student Marks')) {
  c = c.replace(/import {([^}]+)} from 'lucide-react';/, "import {$1, Award} from 'lucide-react';");
  const navItem = "{ name: 'Student Marks', icon: Award, path: '/admin-dashboard/marks' },\n    { name: 'Announcements'";
  c = c.replace(/{ name: 'Announcements'/, navItem);
  fs.writeFileSync('src/components/admin/AdminSidebar.jsx', c);
}

import { useState } from 'react';
import { Save, Bell, Shield, Building, Globe, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Settings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [status, setStatus] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setStatus('Settings saved successfully!');
    setTimeout(() => setStatus(''), 3000);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Institute Settings</h1>
        <p className="text-gray-500 mt-1">Manage platform configuration and preferences</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Settings Navigation */}
        <div className="w-full md:w-64 space-y-1">
          <button 
            onClick={() => setActiveTab('general')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'general' ? 'bg-gray-100 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Building className="h-5 w-5" /> General Info
          </button>
          <button 
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'notifications' ? 'bg-gray-100 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Bell className="h-5 w-5" /> Notifications
          </button>
          <button 
            onClick={() => setActiveTab('security')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'security' ? 'bg-gray-100 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Shield className="h-5 w-5" /> Security
          </button>
        </div>

        {/* Settings Forms */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          
          {activeTab === 'general' && (
            <form onSubmit={handleSave} className="space-y-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">General Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Institute Name</label>
                  <input type="text" defaultValue="Khot Classes" className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-primary focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Contact Email</label>
                  <input type="email" defaultValue="khotclasses0112@gmail.com" className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-primary focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                  <input type="text" defaultValue="+91 77985 39796" className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-primary focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Support Working Hours</label>
                  <input type="text" defaultValue="Mon-Sat, 10am to 7pm" className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-primary focus:border-primary" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Physical Address</label>
                <textarea rows="3" defaultValue="Shree tej niwas behind S.T colony lane No. 4 Dattanagar vishrambag sangli - 416415" className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-primary focus:border-primary"></textarea>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-green-600 text-sm font-medium">{status}</span>
                <button type="submit" className="bg-primary text-white px-6 py-2 rounded-md font-medium hover:bg-blue-800 flex items-center gap-2">
                  <Save className="h-4 w-4" /> Save Changes
                </button>
              </div>
            </form>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Email Notifications</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">New Student Registration</h4>
                    <p className="text-sm text-gray-500">Receive an email when a new student signs up.</p>
                  </div>
                  <input type="checkbox" defaultChecked className="h-4 w-4 text-primary rounded border-gray-300" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Payment Alerts</h4>
                    <p className="text-sm text-gray-500">Receive an email for every successful tuition payment.</p>
                  </div>
                  <input type="checkbox" defaultChecked className="h-4 w-4 text-primary rounded border-gray-300" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">System Errors</h4>
                    <p className="text-sm text-gray-500">Get notified if the payment gateway fails.</p>
                  </div>
                  <input type="checkbox" defaultChecked className="h-4 w-4 text-primary rounded border-gray-300" />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <form onSubmit={handleSave} className="space-y-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Account Security</h2>
              
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Admin Email</label>
                  <input type="email" disabled defaultValue={user?.email} className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-50 px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Current Password</label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} placeholder="••••••••" className="mt-1 block w-full rounded-md border border-gray-300 px-4 pr-10 py-2 focus:ring-primary focus:border-primary" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none">
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">New Password</label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} placeholder="New strong password" className="mt-1 block w-full rounded-md border border-gray-300 px-4 pr-10 py-2 focus:ring-primary focus:border-primary" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none">
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-green-600 text-sm font-medium">{status}</span>
                <button type="submit" className="bg-gray-800 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-800 flex items-center gap-2">
                  Update Password
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;

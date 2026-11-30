import { API_BASE_URL } from '../../config/api';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Megaphone, Plus, Calendar, Trash2 } from 'lucide-react';

const Announcements = () => {
  const { token } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', targetStandard: 'ALL' });

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/announcements`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setAnnouncements(await res.json());
      }
    } catch (err) {
      console.error("Failed to load announcements", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [token]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/announcements/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchAnnouncements();
    } catch (err) {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/announcements`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFormData({ title: '', content: '', targetStandard: 'ALL' });
        setIsFormOpen(false);
        fetchAnnouncements();
      }
    } catch (err) {
      console.error("Failed to post announcement", err);
    }
  };

  if (loading) return <div className="p-8 animate-pulse text-gray-500">Loading announcements...</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
          <p className="text-gray-500 mt-1">Broadcast messages to students</p>
        </div>
        <button 
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-800 flex items-center gap-2"
        >
          <Plus className="h-5 w-5" /> New Announcement
        </button>
      </div>

      {isFormOpen && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
          <h2 className="text-lg font-bold text-gray-900 border-b pb-2">Create New Announcement</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input 
              type="text" 
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-primary focus:border-primary" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Target Standard</label>
            <select 
              value={formData.targetStandard}
              onChange={(e) => setFormData({...formData, targetStandard: e.target.value})}
              className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-primary focus:border-primary"
            >
              <option value="ALL">All Students</option>
              <option value="8th Standard">8th Standard</option>
              <option value="9th Standard">9th Standard</option>
              <option value="10th Standard">10th Standard</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Content</label>
            <textarea 
              required
              rows="4" 
              value={formData.content}
              onChange={(e) => setFormData({...formData, content: e.target.value})}
              className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-primary focus:border-primary"
            ></textarea>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">Cancel</button>
            <button type="submit" className="bg-primary text-white px-6 py-2 rounded-md font-medium hover:bg-blue-800">Publish</button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="bg-white p-12 rounded-xl text-center text-gray-500 border border-gray-200">
            <Megaphone className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <p>No announcements published yet.</p>
          </div>
        ) : (
          [...announcements].reverse().map((ann) => (
            <div key={ann.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-bold text-gray-900">{ann.title}</h3>
                <span className="px-3 py-1 bg-gray-200 text-black text-xs font-bold rounded-full">
                  Target: {ann.targetStandard}
                </span>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap">{ann.content}</p>
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Posted on {new Date(ann.postedAt).toLocaleString()}
                </span>
                <button onClick={() => handleDelete(ann.id)} className="text-red-500 hover:text-red-700 flex items-center gap-1 font-medium">
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Announcements;

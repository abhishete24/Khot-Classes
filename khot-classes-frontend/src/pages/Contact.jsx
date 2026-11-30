import { API_BASE_URL } from '../config/api';
import { Mail, Phone, MapPin, Send, ExternalLink, Navigation } from 'lucide-react';
import { useState } from 'react';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Sending...');
    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setStatus('Message sent successfully! We will get back to you soon.');
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setStatus('Failed to send message. Please try again later.');
      }
    } catch (err) {
      setStatus('Network error. Please try again later.');
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">Contact Us</h1>
          <p className="mt-4 text-xl text-gray-500">
            Have questions about our courses or admissions? We'd love to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Contact Information */}
          <div className="space-y-12">
            <h2 className="text-3xl font-bold text-gray-900">Get in touch</h2>
            
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="bg-gray-200 p-3 rounded-full text-primary">
                  <Phone className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Phone</h3>
                  <a href="tel:7798539796" className="mt-1 text-gray-600 hover:text-primary transition-colors block font-medium">+91 77985 39796</a>
                  <p className="text-gray-500 text-sm">Mon-Sat, 10am to 7pm</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-gray-200 p-3 rounded-full text-primary">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Email</h3>
                  <a href="mailto:khotclasses0112@gmail.com" className="mt-1 text-gray-600 hover:text-primary transition-colors block font-medium">khotclasses0112@gmail.com</a>
                  <p className="text-gray-500 text-sm">Online support</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-gray-200 p-3 rounded-full text-primary">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Address</h3>
                  <p className="mt-1 text-gray-600 leading-relaxed">
                    Shree tej niwas behind S.T colony lane No. 4 Dattanagar vishrambag sangli - 416415
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Google Map Embed */}
            <div className="bg-white rounded-2xl overflow-hidden border border-[#E8E2D5] shadow-xs">
              <div className="p-3.5 bg-[#FAF7F2] border-b border-[#ECE6DB] flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#18221E]">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>Khot Classes • Sangli</span>
                </div>
                <a
                  href="https://maps.app.goo.gl/BZ6uQB68hovhjLk37?g_st=aw"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-dark hover:underline bg-white px-2.5 py-1 rounded-lg border border-[#E8E2D5] shadow-2xs transition-colors"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Get Directions</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              </div>
              <div className="relative w-full h-72">
                <iframe
                  title="Khot Classes Location"
                  src="https://maps.google.com/maps?q=Khot+Classes+Sangli&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sm:p-10">
            <h3 className="text-2xl font-bold text-gray-900 mb-8">Send us a message</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:ring-primary shadow-sm"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:ring-primary shadow-sm"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700">Subject</label>
                <input
                  type="text"
                  name="subject"
                  id="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:ring-primary shadow-sm"
                  placeholder="How can we help?"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message</label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:ring-primary shadow-sm resize-none"
                  placeholder="Write your message here..."
                />
              </div>

              {status && (
                <div className={`p-4 rounded-md text-sm font-medium ${status.includes('successfully') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                  {status}
                </div>
              )}

              <button
                type="submit"
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-primary hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
                <Send className="h-5 w-5" />
                Send Message
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Contact;

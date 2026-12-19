import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: 'Santosh Singh',
    email: 'santosh@example.com',
    phone: '+91 98765 43210',
    inquiryType: 'Wedding Hall Booking',
    eventDate: '2026-12-25',
    message: 'We are looking to host a reception for 300 guests. Please arrange an on-site visit.',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="pb-24 bg-[#FCFAF7]">
      <div className="bg-[#3B0B12] text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-[#C99A3A]/40 text-center">
        <span className="text-[11px] uppercase tracking-widest text-[#C99A3A] font-bold">
          Get In Touch
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-amber-100 mt-1">
          Plan Your Visit or Event
        </h1>
        <p className="text-xs sm:text-sm text-stone-300 mt-2 max-w-xl mx-auto">
          Our hospitality specialists are available 7 days a week to provide personalized venue walkthroughs, tasting appointments, and customized quotes.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Details & Map Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
              <h2 className="font-serif text-lg font-bold text-stone-900">
                SurziRaj Complex Headquarters
              </h2>

              <div className="space-y-3.5 text-xs text-stone-600">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C99A3A] shrink-0 mt-0.5" />
                  <span>
                    SurziRaj Marriage &amp; Lounge, Grand Heritage Boulevard, Sector 14, City Center, India 110001
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#C99A3A] shrink-0" />
                  <span>+91 98765 43210 / +91 98765 43211</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#C99A3A] shrink-0" />
                  <span>events@surziraj.com / info@surziraj.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#C99A3A] shrink-0" />
                  <span>Visiting Hours: Mon - Sun (9:00 AM – 9:00 PM)</span>
                </div>
              </div>
            </div>

            {/* Simulated interactive map location */}
            <div className="bg-[#FAF7F2] rounded-2xl border border-stone-200 p-6 text-center space-y-2">
              <div className="w-10 h-10 bg-[#FFF2F2] text-[#7A1020] rounded-full flex items-center justify-center mx-auto font-bold">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-sm text-stone-900">Complimentary Valet &amp; Parking</h3>
              <p className="text-xs text-stone-500">
                Dedicated secured parking space for up to 350 vehicles with 24/7 CCTV surveillance and valet captains.
              </p>
            </div>
          </div>

          {/* Contact & Site Visit Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs">
              <h2 className="font-serif text-xl font-bold text-stone-900 mb-1">
                Schedule a Site Walkthrough
              </h2>
              <p className="text-xs text-stone-500 mb-6">
                Fill out the form below and an event specialist will confirm your personalized tour within 2 hours.
              </p>

              {submitted ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h3 className="font-serif text-lg font-bold text-stone-900">Inquiry Received!</h3>
                  <p className="text-xs text-stone-600 max-w-sm mx-auto">
                    Thank you, {formData.name}. Our event coordinator has received your request and will contact you via WhatsApp / phone shortly.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="bg-[#7A1020] text-white px-5 py-2 rounded-lg text-xs font-bold"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Your Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Phone / WhatsApp Number *</label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-600 mb-1">Inquiry Type</label>
                      <select
                        value={formData.inquiryType}
                        onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                      >
                        <option>Wedding Hall Booking</option>
                        <option>Outdoor Lawn Reception</option>
                        <option>Banquet Catering Only</option>
                        <option>Corporate Gala / Conference</option>
                        <option>Pre-wedding Site Visit</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-600 mb-1">Message &amp; Requirements</label>
                    <textarea
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-[#7A1020] hover:bg-[#5A0815] text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md w-full sm:w-auto"
                  >
                    <Send className="w-4 h-4 text-amber-200" />
                    Submit Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

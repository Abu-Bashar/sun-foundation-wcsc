import { useState } from 'react';
import { Clock, Globe, Mail, MapPin, Phone, Send, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useSiteContent } from '../context/SiteContentContext';
import { useToast } from '../context/ToastContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { VerificationBadge } from '../components/ui/Badge';

export function ContactPage() {
  useDocumentMeta({
    title: 'Contact Us',
    description:
      'Contact Sun Foundation – World Class Skill Centre (WCSC) for admissions, placement partnerships, or campus visits.',
  });

  const { contentByKey } = useSiteContent();
  const toast = useToast();

  const contactSec = contentByKey.institution_contact;
  const contact = contactSec?.content || {};
  const isVerified = Boolean(contactSec?.is_verified);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    inquiryType: 'General',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/community/contact', form);
      toast.success('Your message has been sent to our administration desk.');
      setForm({
        fullName: '',
        email: '',
        phone: '',
        inquiryType: 'General',
        subject: '',
        message: '',
      });
    } catch (err) {
      toast.error(err.message || 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  // Build verified Google Maps embed URL only when verified address/URL exists
  const mapSrc =
    isVerified && contact.googleMapsEmbedUrl
      ? contact.googleMapsEmbedUrl
      : isVerified && contact.googleMapsQuery
        ? `https://maps.google.com/maps?q=${encodeURIComponent(contact.googleMapsQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`
        : null;

  const socials = contact.socialLinks || {};

  return (
    <div className="bg-slate-50 pb-16">
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
              Get in Touch
            </span>
            <VerificationBadge verified={isVerified} sampleLabel="Editable Placeholder Info" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#0f2942] sm:text-4xl">
            Contact Sun Foundation – WCSC
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-600">
            Reach out to our admissions counselling desk, academic administration, or corporate placement team.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Contact Details & Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#0f2942]">Institutional Contact Information</h2>

            {!isVerified && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                <p>
                  {contact.verificationNotice ||
                    'Address, phone, email, and map coordinates are editable placeholders managed in Admin CMS.'}
                </p>
              </div>
            )}

            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#b97d1d] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0f2942]">Campus Address</p>
                  <p className="text-slate-600">{contact.addressLine1 || '[Editable Address Line 1]'}</p>
                  <p className="text-slate-600">{contact.addressLine2 || '[Editable City, State, PIN]'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-[#b97d1d] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0f2942]">Telephone</p>
                  <p className="text-slate-600">Reception: {contact.phone || '[Editable]'}</p>
                  <p className="text-slate-600">Admissions: {contact.admissionsPhone || '[Editable]'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#b97d1d] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0f2942]">Email</p>
                  <p className="text-slate-600">General: {contact.email || '[Editable]'}</p>
                  <p className="text-slate-600">Admissions: {contact.admissionsEmail || '[Editable]'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-[#b97d1d] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0f2942]">Office Hours</p>
                  <p className="text-slate-600">{contact.officeHours || 'Monday – Saturday | 09:00 AM – 05:30 PM'}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Globe className="h-3.5 w-3.5" /> Social Channels
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
                {['linkedin', 'youtube', 'instagram', 'facebook'].map((key) =>
                  socials[key] ? (
                    <a
                      key={key}
                      href={socials[key]}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-md border border-slate-200 px-3 py-1.5 font-medium capitalize text-[#0f2942] hover:bg-slate-50"
                    >
                      {key}
                    </a>
                  ) : (
                    <span
                      key={key}
                      className="rounded-md border border-dashed border-slate-300 px-3 py-1.5 capitalize text-slate-400"
                      title="Configure official URL in Admin CMS"
                    >
                      {key} (Unconfigured)
                    </span>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Google Maps Section */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0f2942]">Campus Location Map</h3>
              <VerificationBadge verified={Boolean(mapSrc)} sampleLabel="Awaiting Verified Address" />
            </div>
            {mapSrc ? (
              <iframe
                title="Sun Foundation WCSC Location Map"
                src={mapSrc}
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="p-6 text-center bg-slate-50 space-y-2">
                <MapPin className="h-8 w-8 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">
                  Google Maps Embed Ready for Verified Address
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  To avoid displaying an unverified campus pin, the live Google Map activates automatically once an Administrator enters and verifies the official address or Maps embed URL in Admin → Website Content.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0f2942]">Send an Enquiry</h2>
            <p className="mt-1 text-sm text-slate-600">
              Submit your questions regarding courses, admissions, corporate training, or placements.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Enquiry Department
                  </label>
                  <select
                    value={form.inquiryType}
                    onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                  >
                    <option value="General">General Information</option>
                    <option value="Admissions">Admissions &amp; Courses</option>
                    <option value="Placements">Placements &amp; Hiring</option>
                    <option value="Corporate Partnership">Corporate Partnership</option>
                    <option value="Support">Student Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                  placeholder="How can we assist you?"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                  placeholder="Write your detailed enquiry..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 w-full rounded-lg bg-[#0f2942] py-3 text-sm font-semibold text-white hover:bg-[#163b5f] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending Enquiry...' : 'Submit Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

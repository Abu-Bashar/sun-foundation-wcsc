import { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge, VerificationBadge } from '../../components/ui/Badge';

export function AdminCommunityTab() {
  const toast = useToast();
  const [section, setSection] = useState('announcements');
  const [faculty, setFaculty] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [messages, setMessages] = useState([]);

  // Forms
  const [facForm, setFacForm] = useState({ name: '', designation: '', department: '', qualification: '', experienceYears: 5, bio: '', specializations: '' });
  const [annForm, setAnnForm] = useState({ title: '', summary: '', content: '', category: 'General', isPinned: false });
  const [evForm, setEvForm] = useState({ title: '', eventType: 'Workshop', description: '', eventDate: '', location: '' });
  const [galForm, setGalForm] = useState({ title: '', caption: '', category: 'Campus' });
  const [galFile, setGalFile] = useState(null);
  const [testForm, setTestForm] = useState({ personName: '', roleOrBatch: '', quote: '', isVerified: false });
  const [plcForm, setPlcForm] = useState({ title: '', companyName: '', opportunityType: 'Full-Time', location: 'India', packageOrStipend: '', eligibility: '', description: '', skillsRequired: '' });

  const loadAll = async () => {
    try {
      const [f, a, e, g, t, p, m] = await Promise.all([
        api.get('/community/faculty'),
        api.get('/community/announcements?all=true'),
        api.get('/community/events?all=true'),
        api.get('/community/gallery'),
        api.get('/community/testimonials?all=true'),
        api.get('/community/placements?all=true'),
        api.get('/community/contact'),
      ]);
      setFaculty(f.data || []);
      setAnnouncements(a.data || []);
      setEvents(e.data || []);
      setGallery(g.data || []);
      setTestimonials(t.data || []);
      setPlacements(p.data || []);
      setMessages(m.data || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const submitFaculty = async (e) => {
    e.preventDefault();
    try {
      await api.post('/community/faculty', facForm);
      toast.success('Faculty profile added.');
      setFacForm({ name: '', designation: '', department: '', qualification: '', experienceYears: 5, bio: '', specializations: '' });
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const submitAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await api.post('/community/announcements', annForm);
      toast.success('Announcement published.');
      setAnnForm({ title: '', summary: '', content: '', category: 'General', isPinned: false });
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const submitEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/community/events', evForm);
      toast.success('Event created.');
      setEvForm({ title: '', eventType: 'Workshop', description: '', eventDate: '', location: '' });
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const submitGallery = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', galForm.title);
      fd.append('caption', galForm.caption);
      fd.append('category', galForm.category);
      if (galFile) fd.append('image', galFile);
      await api.post('/community/gallery', fd);
      toast.success('Gallery image uploaded.');
      setGalForm({ title: '', caption: '', category: 'Campus' });
      setGalFile(null);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const submitTestimonial = async (e) => {
    e.preventDefault();
    try {
      await api.post('/community/testimonials', testForm);
      toast.success('Testimonial added.');
      setTestForm({ personName: '', roleOrBatch: '', quote: '', isVerified: false });
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const submitPlacement = async (e) => {
    e.preventDefault();
    try {
      await api.post('/community/placements', plcForm);
      toast.success('Placement opportunity created.');
      setPlcForm({ title: '', companyName: '', opportunityType: 'Full-Time', location: 'India', packageOrStipend: '', eligibility: '', description: '', skillsRequired: '' });
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const resolveMessage = async (id, status) => {
    try {
      await api.patch(`/community/contact/${id}`, { status });
      toast.success(`Enquiry marked ${status}.`);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const del = async (endpoint, msg) => {
    try {
      await api.delete(endpoint);
      toast.success(msg);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'announcements', label: 'Announcements' },
          { id: 'events', label: 'Events' },
          { id: 'gallery', label: 'Gallery Uploads' },
          { id: 'faculty', label: 'Faculty' },
          { id: 'placements', label: 'Placements' },
          { id: 'testimonials', label: 'Testimonials' },
          { id: 'enquiries', label: `Contact Enquiries (${messages.filter((m) => m.status === 'new').length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold border ${
              section === t.id
                ? 'border-[#0f2942] bg-[#0f2942] text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ANNOUNCEMENTS */}
      {section === 'announcements' && (
        <div className="space-y-6">
          <form onSubmit={submitAnnouncement} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0f2942]">Publish Announcement</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input type="text" required placeholder="Title *" value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <select value={annForm.category} onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="General">General</option>
                <option value="Admissions">Admissions</option>
                <option value="Academic">Academic</option>
                <option value="Placement">Placement</option>
                <option value="Exam">Exam</option>
              </select>
            </div>
            <input type="text" required placeholder="Short Summary *" value={annForm.summary} onChange={(e) => setAnnForm({ ...annForm, summary: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={3} required placeholder="Full Announcement Content *" value={annForm.content} onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">Publish Announcement</button>
          </form>
          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {announcements.map((a) => (
              <div key={a.id} className="flex items-center justify-between p-4 text-sm">
                <div>
                  <span className="text-xs font-semibold text-[#175969]">{a.category}</span>
                  <p className="font-bold text-[#0f2942]">{a.title}</p>
                  <p className="text-xs text-slate-500">{a.summary}</p>
                </div>
                <button type="button" onClick={() => del(`/community/announcements/${a.id}`, 'Announcement deleted.')} className="text-rose-600 p-1"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EVENTS */}
      {section === 'events' && (
        <div className="space-y-6">
          <form onSubmit={submitEvent} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0f2942]">Create Institute Event</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input type="text" required placeholder="Event Title *" value={evForm.title} onChange={(e) => setEvForm({ ...evForm, title: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <select value={evForm.eventType} onChange={(e) => setEvForm({ ...evForm, eventType: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="Workshop">Workshop</option>
                <option value="Seminar">Seminar</option>
                <option value="Competition">Competition</option>
                <option value="Placement Drive">Placement Drive</option>
                <option value="Student Activity">Student Activity</option>
                <option value="Institute Event">Institute Event</option>
              </select>
              <input type="datetime-local" required value={evForm.eventDate} onChange={(e) => setEvForm({ ...evForm, eventDate: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <input type="text" required placeholder="Location / Hall *" value={evForm.location} onChange={(e) => setEvForm({ ...evForm, location: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={2} required placeholder="Description *" value={evForm.description} onChange={(e) => setEvForm({ ...evForm, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">Create Event</button>
          </form>
          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between p-4 text-sm">
                <div>
                  <span className="text-xs font-semibold text-[#175969]">{ev.event_type}</span>
                  <p className="font-bold text-[#0f2942]">{ev.title}</p>
                  <p className="text-xs text-slate-500">{new Date(ev.event_date).toLocaleDateString('en-IN')} • {ev.location}</p>
                </div>
                <button type="button" onClick={() => del(`/community/events/${ev.id}`, 'Event deleted.')} className="text-rose-600 p-1"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GALLERY */}
      {section === 'gallery' && (
        <div className="space-y-6">
          <form onSubmit={submitGallery} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0f2942]">Upload Gallery Image</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input type="text" required placeholder="Image Title *" value={galForm.title} onChange={(e) => setGalForm({ ...galForm, title: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <select value={galForm.category} onChange={(e) => setGalForm({ ...galForm, category: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="Campus">Campus</option>
                <option value="Training Labs">Training Labs</option>
                <option value="Workshops">Workshops</option>
                <option value="Events">Events</option>
                <option value="Placements">Placements</option>
              </select>
              <input type="file" accept="image/*" required onChange={(e) => setGalFile(e.target.files?.[0] || null)} className="text-xs text-slate-600" />
            </div>
            <input type="text" placeholder="Caption (optional)" value={galForm.caption} onChange={(e) => setGalForm({ ...galForm, caption: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">
              <Upload className="h-4 w-4" /> Upload to Gallery
            </button>
          </form>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {gallery.map((g) => (
              <div key={g.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <img src={g.image_url} alt={g.title} className="h-32 w-full object-cover" />
                <div className="p-3 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold truncate">{g.title}</p>
                  <button type="button" onClick={() => del(`/community/gallery/${g.id}`, 'Image deleted.')} className="text-rose-600 shrink-0"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FACULTY */}
      {section === 'faculty' && (
        <div className="space-y-6">
          <form onSubmit={submitFaculty} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0f2942]">Add Faculty / Trainer Profile</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input type="text" required placeholder="Full Name *" value={facForm.name} onChange={(e) => setFacForm({ ...facForm, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" required placeholder="Designation *" value={facForm.designation} onChange={(e) => setFacForm({ ...facForm, designation: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" required placeholder="Department *" value={facForm.department} onChange={(e) => setFacForm({ ...facForm, department: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" required placeholder="Qualification *" value={facForm.qualification} onChange={(e) => setFacForm({ ...facForm, qualification: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="number" step="0.5" placeholder="Experience Years" value={facForm.experienceYears} onChange={(e) => setFacForm({ ...facForm, experienceYears: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" placeholder="Specializations (comma-separated)" value={facForm.specializations} onChange={(e) => setFacForm({ ...facForm, specializations: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <textarea rows={2} required placeholder="Professional Bio *" value={facForm.bio} onChange={(e) => setFacForm({ ...facForm, bio: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">Add Faculty</button>
          </form>
          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {faculty.map((f) => (
              <div key={f.id} className="flex items-center justify-between p-4 text-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-[#0f2942]">{f.name}</p>
                    <VerificationBadge verified={f.is_verified} sampleLabel="Sample" />
                  </div>
                  <p className="text-xs text-slate-500">{f.designation} • {f.department} • {f.experience_years} yrs</p>
                </div>
                <button type="button" onClick={() => del(`/community/faculty/${f.id}`, 'Faculty removed.')} className="text-rose-600 p-1"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PLACEMENTS */}
      {section === 'placements' && (
        <div className="space-y-6">
          <form onSubmit={submitPlacement} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0f2942]">Post Placement / Internship Opening</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input type="text" required placeholder="Role Title *" value={plcForm.title} onChange={(e) => setPlcForm({ ...plcForm, title: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" required placeholder="Company Name *" value={plcForm.companyName} onChange={(e) => setPlcForm({ ...plcForm, companyName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <select value={plcForm.opportunityType} onChange={(e) => setPlcForm({ ...plcForm, opportunityType: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="Full-Time">Full-Time</option>
                <option value="Internship">Internship</option>
                <option value="Apprenticeship">Apprenticeship</option>
              </select>
              <input type="text" required placeholder="Location *" value={plcForm.location} onChange={(e) => setPlcForm({ ...plcForm, location: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" placeholder="Compensation / Stipend" value={plcForm.packageOrStipend} onChange={(e) => setPlcForm({ ...plcForm, packageOrStipend: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" required placeholder="Eligibility *" value={plcForm.eligibility} onChange={(e) => setPlcForm({ ...plcForm, eligibility: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <textarea rows={2} required placeholder="Job Description *" value={plcForm.description} onChange={(e) => setPlcForm({ ...plcForm, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">Post Opening</button>
          </form>
          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {placements.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-4 text-sm">
                <div>
                  <p className="font-bold text-[#0f2942]">{p.title} — {p.company_name}</p>
                  <p className="text-xs text-slate-500">{p.opportunity_type} • {p.location} • Applicants: {p.applicant_count}</p>
                </div>
                <button type="button" onClick={() => del(`/community/placements/${p.id}`, 'Placement removed.')} className="text-rose-600 p-1"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TESTIMONIALS */}
      {section === 'testimonials' && (
        <div className="space-y-6">
          <form onSubmit={submitTestimonial} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0f2942]">Add Verified Testimonial</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input type="text" required placeholder="Name *" value={testForm.personName} onChange={(e) => setTestForm({ ...testForm, personName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" required placeholder="Batch / Role *" value={testForm.roleOrBatch} onChange={(e) => setTestForm({ ...testForm, roleOrBatch: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <textarea rows={2} required placeholder="Quote *" value={testForm.quote} onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={testForm.isVerified} onChange={(e) => setTestForm({ ...testForm, isVerified: e.target.checked })} />
              Verified Alumni Testimonial
            </label>
            <div>
              <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">Save Testimonial</button>
            </div>
          </form>
          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {testimonials.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-4 text-sm">
                <div>
                  <p className="font-bold text-[#0f2942]">{t.person_name} <span className="text-xs font-normal text-slate-500">({t.role_or_batch})</span></p>
                  <p className="text-xs text-slate-600">“{t.quote}”</p>
                </div>
                <button type="button" onClick={() => del(`/community/testimonials/${t.id}`, 'Testimonial deleted.')} className="text-rose-600 p-1"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTACT ENQUIRIES */}
      {section === 'enquiries' && (
        <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
          {messages.map((m) => (
            <div key={m.id} className="p-5 space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-[#175969]">{m.inquiry_type}</span>
                  <h4 className="font-bold text-[#0f2942]">{m.subject}</h4>
                  <p className="text-xs text-slate-500">{m.full_name} • {m.email} {m.phone ? `• ${m.phone}` : ''}</p>
                </div>
                <StatusBadge status={m.status} />
              </div>
              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg">{m.message}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => resolveMessage(m.id, 'in_progress')} className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold">Mark In Progress</button>
                <button type="button" onClick={() => resolveMessage(m.id, 'resolved')} className="rounded bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">Mark Resolved</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

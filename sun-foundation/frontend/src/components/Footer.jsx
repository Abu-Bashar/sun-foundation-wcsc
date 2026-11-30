import { Link } from 'react-router-dom';
import { GraduationCap, Mail, MapPin, Phone, AlertCircle } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export function Footer() {
  const { contentByKey } = useSiteContent();
  const contactSection = contentByKey.institution_contact;
  const contact = contactSection?.content || {};
  const isVerified = Boolean(contactSection?.is_verified);

  return (
    <footer className="bg-[#09192b] text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {!isVerified && (
          <div className="mb-10 flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-950/30 px-4 py-3 text-xs text-amber-200">
            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <p>
              <strong>Transparency Notice:</strong> Institutional contact details, sample courses, and placeholder figures displayed on this site await official verification by an authorized Sun Foundation – WCSC administrator.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Sun Foundation</h3>
                <p className="text-xs text-slate-400">World Class Skill Centre (WCSC)</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Dedicated to practical vocational training, structured skill labs, and career readiness for learners across India.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Academics &amp; Portal
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/courses" className="hover:text-white transition-colors">Courses &amp; Programs</Link></li>
              <li><Link to="/admissions" className="hover:text-white transition-colors">Admissions &amp; Apply</Link></li>
              <li><Link to="/admissions#track" className="hover:text-white transition-colors">Track Application Status</Link></li>
              <li><Link to="/faculty" className="hover:text-white transition-colors">Faculty &amp; Trainers</Link></li>
              <li><Link to="/portal/login" className="hover:text-white transition-colors">Student &amp; Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Institution
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-white transition-colors">About Sun Foundation &amp; WCSC</Link></li>
              <li><Link to="/placements" className="hover:text-white transition-colors">Placements &amp; Careers</Link></li>
              <li><Link to="/news-events" className="hover:text-white transition-colors">News, Events &amp; Gallery</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Campus Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-1" />
                <span>
                  {contact.addressLine1 || '[Editable Campus Address Line 1]'}
                  <br />
                  {contact.addressLine2 || '[City, State, India — Editable in CMS]'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-amber-400 shrink-0" />
                <span>{contact.phone || '[Editable Reception Phone]'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                <span>{contact.email || '[Editable Institutional Email]'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Sun Foundation – World Class Skill Centre (WCSC). All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { useEffect, useState } from 'react';
import { Calendar, MapPin, Megaphone } from 'lucide-react';
import { api } from '../services/api';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export function NewsEventsPage() {
  useDocumentMeta({
    title: 'News & Events',
    description:
      'Announcements, workshops, seminars, student activities, and campus photo gallery of Sun Foundation – World Class Skill Centre (WCSC).',
  });

  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [eventType, setEventType] = useState('All');
  const [galleryCat, setGalleryCat] = useState('All');
  const [lightbox, setLightbox] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/community/announcements'),
      api.get('/community/events'),
      api.get('/community/gallery'),
    ])
      .then(([aRes, eRes, gRes]) => {
        setAnnouncements(aRes.data || []);
        setEvents(eRes.data || []);
        setGallery(gRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const eventTypes = ['All', ...new Set(events.map((e) => e.event_type))];
  const galleryCats = ['All', ...new Set(gallery.map((g) => g.category))];

  const filteredEvents =
    eventType === 'All' ? events : events.filter((e) => e.event_type === eventType);
  const filteredGallery =
    galleryCat === 'All' ? gallery : gallery.filter((g) => g.category === galleryCat);

  return (
    <div className="bg-slate-50 pb-16">
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
            Campus Updates
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#0f2942] sm:text-4xl">
            News, Announcements &amp; Institute Events
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-600">
            Stay informed about upcoming workshops, seminars, student competitions, institutional announcements, and campus activities.
          </p>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading news and events..." />
      ) : (
        <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 space-y-16">
          {/* Announcements */}
          <section>
            <h2 className="text-2xl font-bold text-[#0f2942] mb-6">Official Announcements</h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {announcements.map((a) => (
                <article key={a.id} className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f2942]">
                      <Megaphone className="h-3.5 w-3.5 text-[#b97d1d]" /> {a.category}
                    </span>
                    <span>{new Date(a.published_at).toLocaleDateString('en-IN')}</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-slate-900">{a.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{a.content}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Events */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-2xl font-bold text-[#0f2942]">Workshops, Seminars &amp; Activities</h2>
              <div className="flex flex-wrap gap-2">
                {eventTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEventType(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                      eventType === t
                        ? 'border-[#0f2942] bg-[#0f2942] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {filteredEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <img
                    src={ev.image_url || '/images/hero-campus.jpg'}
                    alt={ev.title}
                    loading="lazy"
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-5">
                    <span className="text-xs font-semibold text-[#175969]">{ev.event_type}</span>
                    <h3 className="mt-1 text-lg font-bold text-[#0f2942]">{ev.title}</h3>
                    <div className="mt-2 space-y-1 text-xs text-slate-500">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(ev.event_date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {ev.location}
                      </p>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">{ev.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Gallery */}
          <section id="gallery">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-2xl font-bold text-[#0f2942]">Institute Image Gallery</h2>
              <div className="flex flex-wrap gap-2">
                {galleryCats.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setGalleryCat(c)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                      galleryCat === c
                        ? 'border-[#0f2942] bg-[#0f2942] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredGallery.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightbox(img)}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left"
                >
                  <img
                    src={img.image_url}
                    alt={img.title}
                    loading="lazy"
                    className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="p-3.5">
                    <span className="text-[11px] font-semibold uppercase text-[#175969]">
                      {img.category}
                    </span>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">{img.title}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-3xl w-full rounded-xl bg-white overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightbox.image_url}
              alt={lightbox.title}
              className="max-h-[70vh] w-full object-contain bg-slate-900"
            />
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm font-bold text-slate-900">{lightbox.title}</p>
                {lightbox.caption && <p className="text-xs text-slate-600">{lightbox.caption}</p>}
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

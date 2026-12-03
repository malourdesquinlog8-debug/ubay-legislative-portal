import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import PageBanner from '../components/PageBanner';

const CREAM = '#fefce8';
const NAVY = '#0f172a';
const GOLD = '#facc15';

const FAQS = [
  {
    q: 'How can I request a copy of an ordinance or resolution?',
    a: 'Go to the Legislation page, find the ordinance or resolution you need, then click View / Request Copy. You can also visit the SB Office during office hours.',
  },
  {
    q: 'Where can I view the schedule of sessions?',
    a: 'All regular and special sessions are listed on the Session Calendar page with date, time, and venue.',
  },
  {
    q: 'Can I attend a Sangguniang Bayan session?',
    a: 'Yes. Regular sessions are open to the public. Please arrive before the session starts and follow session rules.',
  },
  {
    q: 'How do I propose an ordinance or raise a concern?',
    a: 'Send us a message using the form on this page, or visit the SB Office. Your concern will be routed to the proper committee.',
  },
];

export default function Contact() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const { error } = await supabase.from('contact_messages').insert({
        name: formData.full_name,
        email: formData.email,
        message: formData.subject ? formData.subject + ' - ' + formData.message : formData.message,
        status: 'Unread'
      });
      if (error) throw error;

      setIsSubmitted(true);
      setFormData({
        full_name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch {
      setError('An error occurred. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: CREAM }}>
      <PageBanner
        crumb="Contact"
        title="Contact Us"
        description="Get in touch with the Sangguniang Bayan of Ubay for inquiries, requests, and concerns."
      />

      {/* FIX LANG: MOBILE STACK, DESKTOP SIDE-BY-SIDE GIHAPON */}
      <style>{`
        .contact-grid{ display:grid; grid-template-columns:1fr; gap:20px; margin-top:20px; width:100%; }
        .contact-grid > *{ min-width:0; }
        .contact-name-grid{ display:grid; grid-template-columns:1fr; gap:14px; }
        @media (min-width: 900px){
          .contact-grid{ grid-template-columns:1fr 1.2fr; }
          .contact-name-grid{ grid-template-columns:1fr 1fr; }
        }
      `}</style>

      <div style={{ maxWidth: 1170, margin: '0 auto', padding: '24px 16px 40px', overflowX: 'hidden' }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: NAVY, margin: '8px 0 4px' }}>Get in Touch</h2>
        <p style={{ fontSize: 14, color: '#57534e', margin: 0 }}>
          We are here to assist you with your inquiries, requests, and concerns about local legislation and SB services.
        </p>

        <div className="contact-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ background: NAVY, borderRadius: 12, padding: 28, color: '#fff', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Office of the Sangguniang Bayan</h3>
                <p style={{ fontSize: 13, lineHeight: 1.6, color: '#cbd5e1', marginTop: 8 }}>
                  2nd Floor Legislative Building<br />Ubay Municipal Hall, Ubay, Bohol
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <span style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><MapPin className="w-5 h-5" /></span>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 800, margin: 0, color: GOLD }}>Address</p>
                    <p style={{ fontSize: 13, margin: '4px 0 0', lineHeight: 1.5 }}>COME AND VISIT US AT<br />2ND FLOOR LEGISLATIVE BUILDING<br />UBAY MUNICIPAL HALL<br />UBAY, BOHOL</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <span style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Phone className="w-5 h-5" /></span>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 800, margin: 0, color: GOLD }}>Phone</p>
                    <p style={{ fontSize: 13, margin: '4px 0 0' }}>(038) 000-0000</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <span style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Mail className="w-5 h-5" /></span>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 800, margin: 0, color: GOLD }}>Email</p>
                    <p style={{ fontSize: 13, margin: '4px 0 0', wordBreak: 'break-all' }}>sanggunianbayanubay@gmail.com</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <span style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Clock className="w-5 h-5" /></span>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 800, margin: 0, color: GOLD }}>Office Hours</p>
                    <p style={{ fontSize: 13, margin: '4px 0 0', lineHeight: 1.5 }}>Monday - Friday: 8:00 AM - 5:00 PM<br />Saturday - Sunday: Closed</p>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.15)' }}>
                <p style={{ fontSize: 12, fontWeight: 800, color: GOLD, margin: 0 }}>Follow Us</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <a href="#" style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', textDecoration: 'none', fontWeight: 800 }}>f</a>
                  <a href="#" style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', textDecoration: 'none', fontSize: 12 }}>▶</a>
                </div>
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e7e5e4', overflow: 'hidden' }}>
              <div style={{ height: 260, background: '#e7e5e4' }}>
                <iframe
                  src="https://maps.google.com/maps?q=Sangguniang+Bayan+Session+Hall,+Ubay+Municipal+Hall,+Poblacion,+Ubay,+Bohol&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="UBAY Municipal Hall Map"
                ></iframe>
              </div>
              <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <p style={{ fontSize: 13, color: '#57534e', margin: 0 }}>Municipal Hall, Ubay — Poblacion, Ubay, Bohol 6315</p>
                <a href="https://www.google.com/maps/search/?api=1&query=Municipal+Hall+Ubay+Bohol" target="_blank" rel="noreferrer" style={{ background: NAVY, color: '#fff', padding: '8px 16px', borderRadius: 999, fontSize: 13, fontWeight: 800, textDecoration: 'none' }}>
                  Open in Maps ↗
                </a>
              </div>
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e7e5e4', padding: 28, height: 'fit-content' }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: NAVY, margin: 0 }}>Send a Message</h3>
            <p style={{ fontSize: 13, color: '#57534e', marginTop: 6 }}>Fill out the form below and we will get back to you as soon as possible.</p>

            {isSubmitted ? (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: 32, borderRadius: 12, textAlign: 'center', marginTop: 18 }}>
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#166534', margin: 0 }}>Message Sent!</h3>
                <p style={{ color: '#15803d', marginTop: 8 }}>Thank you for reaching out. We will get back to you as soon as possible.</p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  style={{ marginTop: 16, background: 'none', border: 'none', color: NAVY, fontWeight: 800, cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 18 }} onSubmit={handleSubmit}>
                {error && (
                  <div style={{ background: '#fef2f2', color: '#dc2626', padding: 12, borderRadius: 8, fontSize: 13 }}>
                    {error}
                  </div>
                )}
                <div className="contact-name-grid">
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: NAVY }}>Full Name *</label>
                    <input
                      type="text"
                      placeholder="Juan Dela Cruz"
                      value={formData.full_name}
                      onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                      required
                      style={{ width: '100%', marginTop: 6, padding: '10px 12px', borderRadius: 8, border: '1px solid #e7e5e4', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: NAVY }}>Email Address *</label>
                    <input
                      type="email"
                      placeholder="juan@example.com"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      required
                      style={{ width: '100%', marginTop: 6, padding: '10px 12px', borderRadius: 8, border: '1px solid #e7e5e4', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: NAVY }}>Subject *</label>
                  <input
                    type="text"
                    placeholder="Inquiry about Ordinance No. 123"
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    required
                    style={{ width: '100%', marginTop: 6, padding: '10px 12px', borderRadius: 8, border: '1px solid #e7e5e4', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: NAVY }}>Message *</label>
                  <textarea
                    rows={6}
                    placeholder="How can we help you?"
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                    required
                    style={{ width: '100%', marginTop: 6, padding: '10px 12px', borderRadius: 8, border: '1px solid #e7e5e4', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }}
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ width: '100%', background: NAVY, color: '#fff', border: 'none', borderRadius: 999, padding: '12px 16px', fontSize: 14, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: isSubmitting ? 0.6 : 1 }}
                >
                  {isSubmitting ? 'Sending...' : <><Send className="w-5 h-5" /> Send Message</>}
                </button>
              </form>
            )}
          </div>
        </div>

        <h2 style={{ fontSize: 24, fontWeight: 800, color: NAVY, margin: '32px 0 4px' }}>Frequently Asked Questions</h2>
        <p style={{ fontSize: 13, color: '#57534e', margin: 0 }}>Find answers to common questions about SB services and processes.</p>

        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {FAQS.map((f, i) => {
            const open = openFaq === i
            return (
              <div key={i} style={{ background: '#fff', borderRadius: 12, border: '1px solid #e7e5e4', overflow: 'hidden' }}>
                <button onClick={() => setOpenFaq(open ? null : i)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '16px 20px', background: '#fff', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: NAVY }}>{f.q}</span>
                  <span style={{ fontSize: 14, color: NAVY }}>{open ? '▼' : '▶'}</span>
                </button>
                {open && (
                  <div style={{ padding: '0 20px 16px', fontSize: 13, lineHeight: 1.7, color: '#57534e' }}>
                    {f.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  );
}
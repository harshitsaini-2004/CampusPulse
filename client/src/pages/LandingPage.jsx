import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  FileWarning,
  Mail,
  QrCode,
  ScanLine,
  Send,
  TriangleAlert,
  Wrench,
} from 'lucide-react';
import AnimatedParticleBackground from '../components/AnimatedParticleBackground';

const features = [
  {
    icon: FileWarning,
    title: 'Smart Complaint Management',
    description: 'Submit complaints, add supporting photos, and follow resolution progress from one place.',
    status: 'Available now',
  },
  {
    icon: ClipboardCheck,
    title: 'Facility Booking',
    description: 'Resource booking is being prepared to make access to laboratories and campus spaces simpler.',
    status: 'Coming soon',
  },
  {
    icon: QrCode,
    title: 'QR-Based Equipment Reporting',
    description: 'Scan an equipment QR code to quickly open a pre-filled issue report for the right item.',
    status: 'Available now',
  },
  {
    icon: BellRing,
    title: 'Real-Time Notifications',
    description: 'Keep complaint status and action updates close at hand as your requests move forward.',
    status: 'Workspace updates',
  },
];

const steps = [
  { number: '01', title: 'Sign In', description: 'Access your campus account.' },
  { number: '02', title: 'Submit', description: 'Submit a complaint or booking request.' },
  { number: '03', title: 'Track', description: 'Monitor your request and its progress.' },
  { number: '04', title: 'Get Resolution', description: 'Receive updates until the issue is resolved.' },
];

export default function LandingPage() {
  const [contact, setContact] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactStatus, setContactStatus] = useState(null);

  const handleContactSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      setContactStatus({ type: 'error', message: 'Please complete all fields with valid information.' });
      return;
    }

    setContactStatus({
      type: 'success',
      message: 'Thanks — your message is ready in this demo. No message was sent because CampusPulse does not currently have a contact API.',
    });
    setContact({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="pb-20">
      <section id="home" className="relative -mx-4 scroll-mt-24 overflow-hidden border-b border-indigo-100/70 bg-white/80 pt-12 pb-16 sm:-mx-6 sm:pt-20 lg:-mx-8 lg:pt-24">
        <AnimatedParticleBackground />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.5)_34%,rgba(255,255,255,0.08)_72%)]" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              A clearer way to navigate campus life
            </div>
            <h1 className="text-5xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
              Your Campus,{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Better Connected.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Report campus issues, book facilities, and stay updated with a smarter, more transparent campus experience.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Explore Features
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" />Built for campus communities</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" />One place for every request</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-indigo-200/50 to-violet-200/40 blur-2xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white bg-slate-950 p-3 shadow-2xl shadow-indigo-200/60">
              <div className="rounded-2xl bg-slate-50 p-4 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><ScanLine className="h-5 w-5" /></div>
                    <div><p className="text-sm font-bold text-slate-900">Student workspace</p><p className="text-xs text-slate-500">Good afternoon, Rahul</p></div>
                  </div>
                  <div className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">ACTIVE</div>
                </div>
                <div className="grid gap-3 py-5 sm:grid-cols-3">
                  {['Open issues', 'In progress', 'Resolved'].map((label, index) => (
                    <div key={label} className={`rounded-xl border p-3 ${index === 0 ? 'border-indigo-100 bg-indigo-50' : 'border-slate-200 bg-white'}`}>
                      <p className={`text-[11px] ${index === 0 ? 'text-indigo-600' : 'text-slate-500'}`}>{label}</p>
                      <div className="mt-3 h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${index === 0 ? 'w-2/3 bg-indigo-500' : index === 1 ? 'w-1/2 bg-amber-400' : 'w-full bg-emerald-400'}`} /></div>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="mb-4 flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Recent activity</p><span className="text-xs font-semibold text-indigo-600">View all</span></div>
                  {['Projector not working · Lab 204', 'Water dispenser maintenance · Block B'].map((item, index) => (
                    <div key={item} className="flex items-center gap-3 border-t border-slate-100 py-3 first:border-t-0 first:pt-0 last:pb-0">
                      <div className={`h-2.5 w-2.5 rounded-full ${index === 0 ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                      <p className="flex-1 text-xs font-medium text-slate-700">{item}</p>
                      <span className="text-[10px] text-slate-400">{index === 0 ? 'Today' : 'Yesterday'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-xl sm:flex">
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600"><Wrench className="h-4 w-4" /></div>
              <div><p className="text-xs font-bold text-slate-800">Issue assigned</p><p className="text-[11px] text-slate-500">Maintenance team notified</p></div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-24 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Everything in one place</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Tools that keep campus moving.</h2>
          <p className="mt-4 leading-7 text-slate-600">CampusPulse brings everyday campus requests into a simple, transparent workflow for students and campus teams.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description, status }) => (
            <article key={title} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white"><Icon className="h-5 w-5" /></div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{status}</span>
              </div>
              <h3 className="mt-6 text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 rounded-3xl bg-slate-950 px-6 py-14 text-white sm:px-10 lg:px-16">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-300">How it works</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">From issue to resolution, without the runaround.</h2>
        </div>
        <div className="relative mt-12 grid gap-8 md:grid-cols-4 md:gap-4">
          <div className="absolute left-8 right-8 top-5 hidden h-px bg-slate-700 md:block" aria-hidden="true" />
          {steps.map((step) => (
            <div key={step.number} className="relative flex gap-4 md:block md:text-center">
              <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-slate-950 bg-indigo-500 text-xs font-bold text-white md:mx-auto">{step.number}</div>
              <div className="pt-1 md:pt-5"><h3 className="font-bold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-slate-400">{step.description}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 py-16">
        <div className="grid gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:p-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Support when you need it</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Contact Us</h2>
            <p className="mt-4 max-w-md leading-7 text-slate-600">Have a question about reporting an issue or using CampusPulse? Send the team a note and we’ll make sure your feedback has a clear place to go.</p>
            <div className="mt-8 inline-flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800"><Mail className="h-4 w-4" /> Campus support contact form</div>
          </div>
          <form onSubmit={handleContactSubmit} className="space-y-5" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">Name
                <input required minLength="2" value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" placeholder="Your name" />
              </label>
              <label className="text-sm font-semibold text-slate-700">Email
                <input required type="email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" placeholder="you@campus.edu" />
              </label>
            </div>
            <label className="block text-sm font-semibold text-slate-700">Subject
              <input required minLength="3" value={contact.subject} onChange={(event) => setContact({ ...contact, subject: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" placeholder="How can we help?" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">Message
              <textarea required minLength="10" rows="5" value={contact.message} onChange={(event) => setContact({ ...contact, message: event.target.value })} className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" placeholder="Tell us what you need help with..." />
            </label>
            {contactStatus && <div role="status" aria-live="polite" className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${contactStatus.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{contactStatus.type === 'success' ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />}{contactStatus.message}</div>}
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">Submit Message <Send className="h-4 w-4" /></button>
          </form>
        </div>
      </section>
    </div>
  );
}

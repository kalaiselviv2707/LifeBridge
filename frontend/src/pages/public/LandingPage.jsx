import { Link } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  ArrowRight,
  Building2,
  Clock,
  MapPin,
  ShieldAlert
} from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';

const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB]">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="bg-[#101B2D] text-white py-16 lg:py-24 px-4">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-400/30 text-red-300 text-xs font-semibold mb-5">
              Road Safety Hackathon 2027
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight tracking-tight">
              Every Second Counts After a Road Accident.
            </h1>
            <p className="mt-5 text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl">
              LifeBridge connects accident reporters, ambulance operators, trauma hospitals, and
              command centers in real time — using transparent multi-factor resource coordination to
              cut golden-hour delays.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/report-accident"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white font-semibold shadow-lg transition"
              >
                <ShieldAlert className="w-5 h-5" />
                Report an Accident Now
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold transition"
              >
                Responder / Admin Login
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-5">
              <MapPin className="w-6 h-6 text-[#DC2626] mb-3" />
              <h3 className="font-semibold text-white">Instant GPS & Map Pin</h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Capture live browser GPS or tap the map to report an incident in seconds without
                waiting.
              </p>
            </div>
            <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-5">
              <Ambulance className="w-6 h-6 text-[#2563EB] mb-3" />
              <h3 className="font-semibold text-white">Live Ambulance Tracking</h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Real-time Socket.IO location streaming and status updates from dispatch to hospital
                handoff.
              </p>
            </div>
            <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-5">
              <Building2 className="w-6 h-6 text-[#16A34A] mb-3" />
              <h3 className="font-semibold text-white">Hospital Readiness</h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Evaluates live bed availability, ICU, trauma care, and ED readiness — never
                distance alone.
              </p>
            </div>
            <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-5">
              <Activity className="w-6 h-6 text-amber-400 mb-3" />
              <h3 className="font-semibold text-white">Hotspot Analytics</h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Data-driven geographic clustering of stored reports to identify high-frequency
                accident zones.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Overview */}
      <section className="py-16 px-4 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#101B2D]">
            End-to-End Emergency Coordination Workflow
          </h2>
          <p className="mt-2 text-slate-600 text-sm sm:text-base">
            Built for rapid response, transparent decision support, and clinical accountability.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Report Incident',
              desc: 'Public or bystander submits GPS coordinates, urgency, injured count, and optional photos.'
            },
            {
              step: '02',
              title: 'Smart Scoring',
              desc: 'Coordination engine ranks nearest available ambulances and best-equipped hospitals.'
            },
            {
              step: '03',
              title: 'Dispatch & Track',
              desc: 'Authorized operators confirm dispatch and stream live GPS movement via Socket.IO.'
            },
            {
              step: '04',
              title: 'Hospital Handoff',
              desc: 'Hospital receives incoming patient alert with ETA and confirms arrival upon handoff.'
            }
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-xl p-6 shadow-sm border border-slate-200/80"
            >
              <span className="text-xs font-bold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-md">
                STEP {item.step}
              </span>
              <h3 className="mt-4 font-semibold text-lg text-[#101B2D]">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-auto bg-white border-t border-slate-200 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-medium text-slate-700">
            LifeBridge — Intelligent Post-Accident Emergency Coordination Platform
          </p>
          <p className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Decision-support platform; clinical triage remains with
            qualified professionals.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

import PublicNavbar from '../../components/PublicNavbar';
import { ShieldCheck, Cpu, Radio, AlertTriangle } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <PublicNavbar />
      <main className="max-w-5xl mx-auto px-4 py-12 space-y-8">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
          <h1 className="text-3xl font-bold text-[#101B2D]">About LifeBridge</h1>
          <p className="mt-3 text-slate-600 leading-relaxed">
            LifeBridge is an intelligent post-accident emergency coordination platform created for
            the Road Safety Hackathon 2027. Its mission is to minimize the critical delay between
            road traffic accidents and definitive medical care.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <Cpu className="w-6 h-6 text-[#2563EB] mb-3" />
            <h2 className="font-semibold text-lg text-[#101B2D]">
              Transparent Resource Scoring
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Instead of picking hospitals by distance alone, LifeBridge scores travel time,
              available beds, ICU capacity, trauma-care capability, and emergency department
              readiness using configurable weights.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <Radio className="w-6 h-6 text-[#DC2626] mb-3" />
            <h2 className="font-semibold text-lg text-[#101B2D]">Real-Time Coordination</h2>
            <p className="mt-2 text-sm text-slate-600">
              Powered by Socket.IO, every accident report, ambulance dispatch, GPS update, and
              hospital arrival confirmation propagates instantaneously across connected dashboards.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <ShieldCheck className="w-6 h-6 text-[#16A34A] mb-3" />
            <h2 className="font-semibold text-lg text-[#101B2D]">Human-in-the-Loop Safety</h2>
            <p className="mt-2 text-sm text-slate-600">
              Authorized ambulance operators and administrators review and confirm every dispatch.
              Automated urgency estimates are never presented as a medical diagnosis.
            </p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-900">
            <strong>Clinical Disclaimer:</strong> LifeBridge provides operational coordination and
            routing decision support. All medical triage, stabilization, and treatment decisions
            remain strictly with qualified emergency medical technicians and hospital physicians.
          </p>
        </div>
      </main>
    </div>
  );
};

export default AboutPage;

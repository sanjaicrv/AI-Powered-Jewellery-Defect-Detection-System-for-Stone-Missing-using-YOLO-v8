import { Link } from 'react-router-dom';
import { ArrowRight, Gem, ScanLine, ShieldCheck } from 'lucide-react';
import { useRemote } from '../services/guard';

const card = 'flex flex-col bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-[0_8px_28px_rgba(15,23,42,0.05)]';
const button = 'flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 font-semibold text-white transition-colors focus-visible:outline-offset-4';

export default function GetStartedPage() {
  const { value: access, error, reload } = useRemote<{ registration: boolean } | null>('access', null);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8">
          <Link to="/" className="inline-flex items-center gap-2.5 font-extrabold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-white">
              <Gem size={19} aria-hidden="true" />
            </span>
            <span>GemsGuard <span className="text-indigo-600">AI</span></span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-10 sm:py-20">
        <div className="mb-8 text-center sm:mb-10">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Choose your workspace</h1>
          <p className="mt-3 text-slate-600">Sign in with the account assigned to your role.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <section aria-labelledby="inspector-heading" className={card}>
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <ScanLine size={25} aria-hidden="true" />
            </div>
            <h2 id="inspector-heading" className="text-2xl font-bold tracking-tight">Inspector</h2>
            <p className="mb-7 mt-2 flex-1 leading-relaxed text-slate-600">
              Inspect images, videos or a live camera feed. Save defect images, view your dashboard and history, and generate reports.
            </p>
            <Link to="/login/inspector" className={button + ' bg-indigo-600 hover:bg-indigo-700'}>
              Inspector sign in <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <div className="mt-5 text-center text-sm text-slate-600" aria-live="polite">
              {error ? <button onClick={reload} className="text-indigo-700 underline">Retry registration check</button>
                : !access ? 'Checking registration…'
                : access.registration ? <Link className="font-semibold text-indigo-700 hover:underline" to="/register">Create an inspector account</Link>
                : 'Ask your admin for an inspector account.'}
            </div>
          </section>
          <section aria-labelledby="admin-heading" className={card}>
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-800">
              <ShieldCheck size={25} aria-hidden="true" />
            </div>
            <h2 id="admin-heading" className="text-2xl font-bold tracking-tight">Admin</h2>
            <p className="mb-7 mt-2 flex-1 leading-relaxed text-slate-600">
              Do everything an Inspector can, plus review or delete any inspection, verify defects, manage users, view system logs and configure the model.
            </p>
            <Link to="/login/admin" className={button + ' bg-slate-900 hover:bg-slate-800'}>
              Admin sign in <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <details className="mt-5 text-center text-sm text-slate-600">
              <summary className="cursor-pointer font-semibold text-slate-700">Setting up the first admin?</summary>
              <p className="mt-3 text-left leading-relaxed">
                Finish any inspections, then run <strong>Create-Admin.cmd</strong> in the Windows project folder.
                It restarts the app and prompts you to set the first admin email and password locally.
              </p>
            </details>
          </section>
        </div>
      </main>
    </div>
  );
}

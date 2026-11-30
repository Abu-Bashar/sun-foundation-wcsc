import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function TermsPage() {
  useDocumentMeta({
    title: 'Terms & Conditions',
    description: 'Terms and Conditions for Sun Foundation – World Class Skill Centre (WCSC).',
  });

  return (
    <div className="bg-white py-14">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6 text-sm leading-relaxed text-slate-600">
        <h1 className="text-3xl font-extrabold text-[#0f2942]">Terms &amp; Conditions</h1>
        <p className="text-xs text-slate-500">
          Template Institutional Terms — Customize &amp; verify with Sun Foundation administration before production launch.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0f2942]">1. Admission &amp; Program Information</h2>
          <p>
            Submitting an online application does not automatically guarantee seat allotment. Final enrollment is subject to document verification, eligibility review, and available batch capacity. Sample programmes marked unverified await official institutional confirmation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0f2942]">2. Portal Usage &amp; Conduct</h2>
          <p>
            Students and faculty must maintain confidentiality of their portal credentials, submit authentic coursework, and adhere to institutional attendance and academic integrity guidelines.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0f2942]">3. Placement Assistance</h2>
          <p>
            WCSC provides career counselling, interview readiness, and employer referrals; final hiring decisions rest independently with recruiting organizations.
          </p>
        </section>
      </div>
    </div>
  );
}

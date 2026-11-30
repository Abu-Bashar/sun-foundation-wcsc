import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function PrivacyPolicyPage() {
  useDocumentMeta({
    title: 'Privacy Policy',
    description: 'Privacy Policy for Sun Foundation – World Class Skill Centre (WCSC).',
  });

  return (
    <div className="bg-white py-14">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6 text-sm leading-relaxed text-slate-600">
        <h1 className="text-3xl font-extrabold text-[#0f2942]">Privacy Policy</h1>
        <p className="text-xs text-slate-500">
          Template Institutional Policy — Customize &amp; verify with Sun Foundation legal/compliance administration before production launch.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0f2942]">1. Information Collected</h2>
          <p>
            When prospective learners submit admission applications, contact enquiries, or register for the Student Portal, we collect necessary personal details such as name, date of birth, contact information, academic qualifications, and submitted coursework.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0f2942]">2. Purpose of Processing</h2>
          <p>
            Collected records are used solely for admission review, student academic administration, attendance tracking, competency certification, placement support, and responding to official enquiries.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0f2942]">3. Security &amp; Access Controls</h2>
          <p>
            Passwords are stored using cryptographic hashing, and administrative records are protected by role-based access control (RBAC) limited to authorized staff.
          </p>
        </section>
      </div>
    </div>
  );
}

import { Link } from '@tanstack/react-router';

export default function HomePage() {
  return (
    <div>
      {/* ===== Hero ===== */}
      <section className="relative overflow-hidden bg-gradient-hero">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-white/5 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-6 py-24 text-center sm:py-32">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
            The student knowledge hub
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Find answers.
            <br />
            <span className="text-indigo-200">Share knowledge.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-lg text-indigo-100">
            The Q&A platform built for college students. Ask questions, get answers from peers, and build your academic reputation.
          </p>

          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              to="/faqs"
              className="rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-indigo-600 shadow-lg transition-all hover:bg-indigo-50 hover:shadow-xl"
            >
              Browse FAQs
            </Link>
            <Link
              to="/faqs/ask"
              className="rounded-xl border border-white/20 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              Ask a Question
            </Link>
          </div>
        </div>

        <div className="h-8 bg-gradient-to-b from-transparent to-gray-50/50" />
      </section>

      {/* ===== Features ===== */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">How it works</h2>
          <p className="mt-2 text-gray-500">Get the help you need in three simple steps.</p>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Ask',
              desc: 'Post your question with relevant tags and category. Our community of students will help you out.',
              icon: (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              ),
            },
            {
              step: '02',
              title: 'Answer',
              desc: 'Share what you know. Help your peers by providing clear, well-explained answers to their questions.',
              icon: (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              ),
            },
            {
              step: '03',
              title: 'Earn',
              desc: 'Build your reputation with every helpful answer. Top contributors get recognized across the platform.',
              icon: (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              ),
            },
          ].map((feature) => (
            <div key={feature.step} className="group rounded-2xl border border-gray-100 bg-white p-8 shadow-card transition-all hover:shadow-card-hover hover:-translate-y-0.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-card text-indigo-600 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-indigo-500">Step {feature.step}</p>
              <h3 className="mt-2 text-lg font-bold text-gray-900">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

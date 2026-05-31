import { Link } from '@tanstack/react-router';
import type { FaqItem } from '../api/faqs';

interface Props {
  faq: FaqItem;
}

const statusColors: Record<string, string> = {
  open: 'bg-amber-50 text-amber-700 border-amber-200',
  answered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  closed: 'bg-gray-50 text-gray-500 border-gray-200',
};

export default function FAQCard({ faq }: Props) {
  const authorName = faq.isAnonymous ? 'Anonymous' : faq.author?.name || 'Unknown';
  const score = (faq.upvotes?.length || 0) - (faq.downvotes?.length || 0);

  return (
    <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-card transition-all hover:shadow-card-hover hover:-translate-y-0.5">
      <div className="flex items-start gap-5">
        <div className="flex w-14 shrink-0 flex-col items-center gap-1 rounded-xl bg-gray-50 py-2.5">
          <svg className={`h-4 w-4 ${score > 0 ? 'text-indigo-500' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span className={`text-base font-bold ${score >= 0 ? 'text-gray-800' : 'text-red-500'}`}>
            {score}
          </span>
          <svg className={`h-4 w-4 ${score < 0 ? 'text-red-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusColors[faq.status] || statusColors.open}`}>
              {faq.status}
            </span>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
              {faq.category}
            </span>
            {faq.branch && faq.semester && (
              <span className="text-[11px] text-gray-400">
                {faq.branch} · Sem {faq.semester}
              </span>
            )}
          </div>
          <Link
            to="/faqs/$id"
            params={{ id: faq._id }}
            className="mt-1.5 block text-lg font-semibold text-gray-900 transition-colors group-hover:text-indigo-600"
          >
            {faq.title}
          </Link>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-gray-500">
            {faq.description}
          </p>
          {faq.tags && faq.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {faq.tags.map((tag) => (
                <span key={tag} className="rounded-md bg-gray-50 px-2 py-0.5 text-[11px] font-medium text-gray-500 ring-1 ring-gray-100">
                  #{tag}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3 flex items-center gap-4 text-xs text-gray-400">
            <span>by <span className="font-medium text-gray-600">{authorName}</span></span>
            <span className="flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {faq.views}
            </span>
            <span className="flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {faq.answerCount || 0}
            </span>
            <span>{new Date(faq.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

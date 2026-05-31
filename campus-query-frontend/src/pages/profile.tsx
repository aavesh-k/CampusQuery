import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { fetchFaqsByUser } from '../api/faqs';
import { fetchAnswersByUser } from '../api/answers';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

type Tab = 'questions' | 'answers';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('questions');

  const { data: faqData, isLoading: faqsLoading } = useQuery({
    queryKey: ['user-faqs', user?._id],
    queryFn: () => fetchFaqsByUser(user!._id),
    enabled: !!user,
    staleTime: 0,
  });

  const { data: answers, isLoading: answersLoading } = useQuery({
    queryKey: ['user-answers', user?._id],
    queryFn: () => fetchAnswersByUser(user!._id),
    enabled: !!user,
    staleTime: 0,
  });

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <p className="text-gray-500">Please sign in to view your profile.</p>
        <Link
          to="/login"
          className="mt-4 inline-block rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'questions', label: 'Questions', count: faqData?.total || 0 },
    { key: 'answers', label: 'Answers', count: answers?.length || 0 },
  ];

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Profile Card */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-400 to-indigo-600 text-2xl font-bold text-white shadow-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-sm text-gray-500">{user.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-lg bg-indigo-50 px-2.5 py-0.5 font-medium text-indigo-700">
                  {user.role}
                </span>
                {user.branch && (
                  <span className="text-gray-400">{user.branch}</span>
                )}
                {user.semester && (
                  <>
                    <span className="text-gray-300">&middot;</span>
                    <span className="text-gray-400">Sem {user.semester}</span>
                  </>
                )}
                <span className="text-gray-300">&middot;</span>
                <span className="text-gray-400">Joined {new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            className="rounded-xl border border-red-100 px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
          >
            Sign out
          </button>
        </div>

        <div className="mt-6 flex gap-6 border-t border-gray-100 pt-5">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{user.reputation}</p>
            <p className="text-xs text-gray-400 mt-0.5">Reputation</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{faqData?.total || 0}</p>
            <p className="text-xs text-gray-400 mt-0.5">Questions</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{answers?.length || 0}</p>
            <p className="text-xs text-gray-400 mt-0.5">Answers</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8">
        <div className="flex gap-1 rounded-xl bg-gray-100 p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 rounded-lg px-5 py-2.5 text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {activeTab === 'questions' && (
            <>
              {faqsLoading && <LoadingSpinner text="Loading questions..." />}
              {!faqsLoading && (!faqData || faqData.data.length === 0) && (
                <EmptyState icon="📝" title="No questions yet" description="You haven't asked any questions." />
              )}
              {!faqsLoading &&
                faqData?.data.map((faq) => (
                  <div key={faq._id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card transition-all hover:shadow-card-hover">
                    <Link
                      to="/faqs/$id"
                      params={{ id: faq._id }}
                      className="text-base font-semibold text-gray-900 transition-colors hover:text-indigo-600"
                    >
                      {faq.title}
                    </Link>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-gray-500">{faq.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                      <span className={`rounded-full border px-2.5 py-0.5 font-medium ${
                        faq.status === 'answered' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' :
                        faq.status === 'closed' ? 'border-gray-200 bg-gray-50 text-gray-500' :
                        'border-amber-200 bg-amber-50 text-amber-700'
                      }`}>
                        {faq.status}
                      </span>
                      <span>{faq.category}</span>
                      <span className="flex items-center gap-1">
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        {faq.answerCount} answers
                      </span>
                      <span>{new Date(faq.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
            </>
          )}

          {activeTab === 'answers' && (
            <>
              {answersLoading && <LoadingSpinner text="Loading answers..." />}
              {!answersLoading && (!answers || answers.length === 0) && (
                <EmptyState icon="💬" title="No answers yet" description="You haven't posted any answers." />
              )}
              {!answersLoading &&
                answers?.map((answer) => {
                  const faqInfo = typeof answer.faqId === 'object' ? answer.faqId : null;
                  return (
                    <div key={answer._id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card transition-all hover:shadow-card-hover">
                      {faqInfo && (
                        <Link
                          to="/faqs/$id"
                          params={{ id: faqInfo._id }}
                          className="text-xs font-semibold text-indigo-600 transition-colors hover:text-indigo-500"
                        >
                          {faqInfo.title}
                        </Link>
                      )}
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-700">{answer.answerText}</p>
                      <div className="mt-3 flex items-center gap-3 text-xs text-gray-400">
                        {answer.isAccepted && (
                          <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            Accepted
                          </span>
                        )}
                        <span>Score: {(answer.upvotes?.length || 0) - (answer.downvotes?.length || 0)}</span>
                        <span>{new Date(answer.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

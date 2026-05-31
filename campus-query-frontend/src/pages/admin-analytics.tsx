import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../hooks/useAuth';
import { fetchAdminStats } from '../api/admin';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

export default function AdminAnalyticsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: fetchAdminStats,
    enabled: !!user && (user.role === 'admin' || user.role === 'moderator'),
  });

  if (authLoading) return <LoadingSpinner />;

  if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-3xl">
          🔒
        </div>
        <h2 className="mt-4 text-xl font-bold text-gray-900">Access Denied</h2>
        <p className="mt-1 text-sm text-gray-500">You need admin or moderator privileges to view this page.</p>
        <button
          onClick={() => navigate({ to: '/' })}
          className="mt-6 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-600 hover:to-indigo-700"
        >
          Go home
        </button>
      </div>
    );
  }

  if (isLoading) return <LoadingSpinner text="Loading analytics..." />;

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-8">
        <ErrorState
          message={(error as any)?.response?.data?.message || 'Failed to load analytics'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const statCards = [
    { label: 'Total FAQs', value: data?.totalFaqs || 0, icon: '📋', gradient: 'from-indigo-400 to-indigo-600' },
    { label: 'Total Answers', value: data?.totalAnswers || 0, icon: '💬', gradient: 'from-emerald-400 to-emerald-600' },
    { label: 'Unanswered', value: data?.unansweredCount || 0, icon: '❓', gradient: 'from-amber-400 to-amber-600' },
    { label: 'Total Users', value: data?.totalUsers || 0, icon: '👥', gradient: 'from-purple-400 to-purple-600' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="mt-0.5 text-sm text-gray-500">Overview of the CampusQuery platform</p>
        </div>
        <span className="rounded-xl bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700">
          {user.role}
        </span>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-card transition-all hover:shadow-card-hover">
            <div className={`absolute right-0 top-0 h-24 w-24 -translate-y-6 translate-x-6 rounded-full bg-gradient-to-br ${card.gradient} opacity-5`} />
            <span className="text-2xl">{card.icon}</span>
            <p className="mt-3 text-3xl font-bold text-gray-900">{card.value.toLocaleString()}</p>
            <p className="mt-1 text-sm text-gray-500">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Top Categories */}
      <div className="mt-10">
        <h2 className="text-lg font-bold text-gray-900">Top Categories</h2>
        {data?.topCategories && data.topCategories.length > 0 ? (
          <div className="mt-4 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-card">
            {data.topCategories.map((cat, idx) => {
              const maxCount = data.topCategories[0]?.count || 1;
              const percentage = (cat.count / maxCount) * 100;
              return (
                <div
                  key={cat.category}
                  className={`flex items-center gap-4 px-6 py-4 ${
                    idx < data.topCategories.length - 1 ? 'border-b border-gray-50' : ''
                  }`}
                >
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                    idx === 0 ? 'bg-amber-100 text-amber-700' :
                    idx === 1 ? 'bg-gray-100 text-gray-600' :
                    idx === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-gray-50 text-gray-400'
                  }`}>
                    {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium text-gray-900">{cat.category}</span>
                  <span className="text-sm font-semibold text-gray-700">{cat.count}</span>
                  <div className="h-2.5 w-32 rounded-full bg-gray-100">
                    <div
                      className="h-2.5 rounded-full bg-gradient-to-r from-indigo-400 to-indigo-600 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-400">No category data available.</p>
        )}
      </div>
    </div>
  );
}

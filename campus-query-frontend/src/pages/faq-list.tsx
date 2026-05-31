import { useState, useMemo } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { fetchFaqs, type FaqFilters } from '../api/faqs';
import { FAQ_CATEGORIES, FAQ_SORT_OPTIONS } from '../constants';
import { useDebounce } from '../hooks/useDebounce';
import FAQCard from '../components/FAQCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

export default function FaqListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState('');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const filters: FaqFilters = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      category: category || undefined,
      branch: branch || undefined,
      semester: semester ? Number(semester) : undefined,
      sort: sort || undefined,
      page,
      limit: 10,
    }),
    [debouncedSearch, category, branch, semester, sort, page],
  );

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['faqs', filters],
    queryFn: () => fetchFaqs(filters),
  });

  const { data: unansweredData } = useQuery({
    queryKey: ['faqs', 'unanswered'],
    queryFn: () => fetchFaqs({ sort: 'unanswered', limit: 5 }),
    staleTime: 1000 * 60 * 2,
  });

  function clearFilters() {
    setSearch('');
    setCategory('');
    setBranch('');
    setSemester('');
    setSort('latest');
    setPage(1);
  }

  const hasActiveFilters = !!(search || category || branch || semester);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      {/* ===== Top Bar ===== */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Browse Questions</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {data?.total || 0} question{(data?.total || 0) !== 1 ? 's' : ''} across the campus
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors lg:hidden ${
              showFilters || hasActiveFilters
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters
            {hasActiveFilters && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] text-white">!</span>}
          </button>
          <Link
            to="/faqs/ask"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-600 hover:to-indigo-700 hover:shadow-md"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Ask Question
          </Link>
        </div>
      </div>

      <div className="mt-6 flex gap-8">
        {/* ===== Sidebar Filters ===== */}
        <aside className={`shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block w-64`}>
          <div className="sticky top-24 space-y-6">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                <svg className="h-4 w-4 text-indigo-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filters
              </h3>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Category</label>
                  <select
                    value={category}
                    onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                    className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Categories</option>
                    {FAQ_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Branch</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => { setBranch(e.target.value); setPage(1); }}
                    placeholder="e.g. CSE"
                    className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => { setSemester(e.target.value); setPage(1); }}
                    className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Semesters</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>Semester {s}</option>
                    ))}
                  </select>
                </div>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
              <h3 className="text-sm font-semibold text-gray-900">Unanswered</h3>
              {!unansweredData ? (
                <p className="mt-3 text-xs text-gray-400">Loading...</p>
              ) : unansweredData.data.length === 0 ? (
                <p className="mt-3 text-xs text-gray-400">All caught up!</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {unansweredData.data.map((faq) => (
                    <li key={faq._id}>
                      <Link
                        to="/faqs/$id"
                        params={{ id: faq._id }}
                        className="block rounded-lg px-2 py-1.5 text-sm text-gray-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <span className="line-clamp-2">{faq.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>

        {/* ===== Main Feed ===== */}
        <section className="min-w-0 flex-1">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <svg className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search questions..."
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500 shadow-soft"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-indigo-500 sm:w-44 shadow-soft"
            >
              {FAQ_SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div className="mt-5 space-y-4">
            {isLoading && <LoadingSpinner text="Loading FAQs..." />}

            {isError && (
              <ErrorState
                message={(error as any)?.response?.data?.message || 'Failed to load FAQs'}
                onRetry={() => refetch()}
              />
            )}

            {!isLoading && !isError && data && data.data.length === 0 && (
              <EmptyState
                icon="🔍"
                title="No FAQs found"
                description={hasActiveFilters ? 'Try adjusting your filters.' : 'Be the first to ask a question!'}
                action={
                  <Link
                    to="/faqs/ask"
                    className="inline-block rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-indigo-600 hover:to-indigo-700"
                  >
                    Ask a Question
                  </Link>
                }
              />
            )}

            {!isLoading && !isError && data && data.data.map((faq) => (
              <FAQCard key={faq._id} faq={faq} />
            ))}
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-40"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                Prev
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(data.totalPages, 5) }, (_, i) => {
                  const start = Math.max(1, page - 2);
                  const p = start + i;
                  if (p > data.totalPages) return null;
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`min-w-[2.25rem] rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                        p === page
                          ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-sm'
                          : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={page >= data.totalPages}
                className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-40"
              >
                Next
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

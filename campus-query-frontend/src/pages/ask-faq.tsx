import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createFaq, fetchSimilarFaqs } from '../api/faqs';
import { FAQ_CATEGORIES } from '../constants';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../hooks/useAuth';
import TagInput from '../components/TagInput';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AskFaqPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [error, setError] = useState('');

  const debouncedTitle = useDebounce(title, 500);

  const { data: similar, isLoading: similarLoading } = useQuery({
    queryKey: ['faqs', 'similar', debouncedTitle],
    queryFn: () => fetchSimilarFaqs(debouncedTitle),
    enabled: debouncedTitle.trim().length >= 3,
    staleTime: 1000 * 30,
  });

  const mutation = useMutation({
    mutationFn: createFaq,
    onSuccess: (faq) => {
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
      navigate({ to: '/faqs/$id', params: { id: faq._id } });
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || 'Failed to create FAQ');
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!title.trim()) { setError('Title is required'); return; }
    if (title.trim().length < 10) { setError('Title must be at least 10 characters'); return; }
    if (!description.trim()) { setError('Description is required'); return; }
    if (description.trim().length < 20) { setError('Description must be at least 20 characters'); return; }
    if (!category) { setError('Please select a category'); return; }

    mutation.mutate({
      title: title.trim(),
      description: description.trim(),
      category,
      tags,
      isAnonymous,
    });
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Ask a Question</h1>
        <p className="mt-1 text-sm text-gray-500">
          Describe your college-related query clearly so others can help.
        </p>
      </div>

      {/* Similar Questions */}
      {similar && similar.length > 0 && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-2 text-amber-800">
            <span className="text-lg">💡</span>
            <p className="text-sm font-semibold">
              Similar questions found — your question may already be answered
            </p>
          </div>
          <ul className="mt-4 space-y-2.5">
            {similar.map((faq) => (
              <li key={faq._id}>
                <Link
                  to="/faqs/$id"
                  params={{ id: faq._id }}
                  className="block rounded-xl bg-white px-4 py-3 text-sm font-medium text-indigo-600 shadow-soft transition-colors hover:bg-indigo-50"
                >
                  {faq.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {similarLoading && (
        <p className="mb-4 text-xs text-gray-400">Checking for similar questions...</p>
      )}

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-card">
          <div>
            <label htmlFor="title" className="text-sm font-semibold text-gray-900">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How do I apply for the library membership?"
              className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
            <p className="mt-1.5 text-xs text-gray-400">{title.length}/200 characters</p>
          </div>

          <div className="mt-5">
            <label htmlFor="description" className="text-sm font-semibold text-gray-900">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide details about your question. Include what you've tried or what specifically you need help with."
              className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500 resize-y"
            />
            <p className="mt-1.5 text-xs text-gray-400">{description.length}/5000 characters</p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="text-sm font-semibold text-gray-900">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select a category</option>
                {FAQ_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tags" className="text-sm font-semibold text-gray-900">
                Tags
              </label>
              <TagInput tags={tags} onChange={setTags} placeholder="Add tags and press Enter" />
              <p className="mt-1.5 text-xs text-gray-400">
                Press Enter to add each tag
              </p>
            </div>
          </div>

          {user && (
            <div className="mt-5 border-t border-gray-100 pt-4">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                Post anonymously
              </label>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-600 hover:to-indigo-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? 'Submitting...' : 'Submit Question'}
          </button>
          <Link
            to="/faqs"
            className="rounded-xl px-4 py-3 text-sm font-medium text-gray-500 transition-colors hover:text-gray-700"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

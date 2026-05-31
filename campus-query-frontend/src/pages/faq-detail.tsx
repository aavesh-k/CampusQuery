import { useState, useEffect, type FormEvent } from 'react';
import { useParams, useNavigate, Link } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchFaqById, upvoteFaq, downvoteFaq, generateFaqSummary, recordFaqView, updateFaq, deleteFaq } from '../api/faqs';
import { fetchAnswersByFaq, createAnswer, acceptAnswer, upvoteAnswer, downvoteAnswer, updateAnswer, deleteAnswer } from '../api/answers';
import { fetchCommentsByAnswer, createComment } from '../api/comments';
import { useAuth } from '../hooks/useAuth';
import VoteButtons from '../components/VoteButtons';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

const statusBadge: Record<string, { bg: string; dot: string }> = {
  open: { bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-400' },
  answered: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-400' },
  closed: { bg: 'bg-gray-50 text-gray-500 border-gray-200', dot: 'bg-gray-400' },
};

/* -------- Comment Section -------- */
function CommentSection({ answerId }: { answerId: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');

  const { data: comments, isLoading } = useQuery({
    queryKey: ['comments', answerId],
    queryFn: () => fetchCommentsByAnswer(answerId),
  });

  const mutation = useMutation({
    mutationFn: (body: string) => createComment(answerId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', answerId] });
      setText('');
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    mutation.mutate(text.trim());
  }

  return (
    <div className="mt-5 border-t border-gray-100 pt-4">
      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        Comments
      </div>

      {isLoading ? (
        <p className="mt-2 text-xs text-gray-400">Loading...</p>
      ) : comments && comments.length > 0 ? (
        <div className="mt-3 space-y-3">
          {comments.map((c) => (
            <div key={c._id} className="rounded-lg bg-gray-50 px-3 py-2.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-gray-900">{c.author?.name || 'Unknown'}</span>
                <span className="text-gray-300">&middot;</span>
                <span className="text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="mt-0.5 text-sm text-gray-700">{c.text}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-xs text-gray-400">No comments yet.</p>
      )}

      {user && (
        <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment..."
            className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={mutation.isPending || !text.trim()}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            {mutation.isPending ? '...' : 'Post'}
          </button>
        </form>
      )}
    </div>
  );
}

/* -------- Single Answer -------- */
function AnswerCard({
  answer,
  faqAuthorId,
  faqStatus,
}: {
  answer: any;
  faqAuthorId: string;
  faqStatus: string;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(answer.answerText);

  const acceptMutation = useMutation({
    mutationFn: () => acceptAnswer(answer._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faq', answer.faqId] });
      queryClient.invalidateQueries({ queryKey: ['answers', answer.faqId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (text: string) => updateAnswer(answer._id, { answerText: text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['answers', answer.faqId] });
      setEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAnswer(answer._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['answers', answer.faqId] });
      queryClient.invalidateQueries({ queryKey: ['faq', answer.faqId] });
    },
  });

  const answerUpvoteMutation = useMutation({
    mutationFn: () => upvoteAnswer(answer._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['answers', answer.faqId] });
    },
  });

  const answerDownvoteMutation = useMutation({
    mutationFn: () => downvoteAnswer(answer._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['answers', answer.faqId] });
    },
  });

  const canAccept =
    user &&
    (user._id === faqAuthorId || user.role === 'admin' || user.role === 'moderator') &&
    !answer.isAccepted &&
    faqStatus !== 'closed';

  const isOwner = user && (user._id === answer.author?._id || user.role === 'admin' || user.role === 'moderator');
  const authorName = answer.isAnonymous ? 'Anonymous' : answer.author?.name || 'Unknown';

  return (
    <div className={`rounded-2xl border p-6 transition-all ${
      answer.isAccepted
        ? 'border-emerald-200 bg-emerald-50/50 shadow-card'
        : 'border-gray-100 bg-white shadow-card hover:shadow-card-hover'
    }`}>
      <div className="flex items-start gap-5">
          <VoteButtons
            upvotes={answer.upvotes?.length || 0}
            downvotes={answer.downvotes?.length || 0}
            onUpvote={() => answerUpvoteMutation.mutate()}
            onDownvote={() => answerDownvoteMutation.mutate()}
          />
        <div className="min-w-0 flex-1">
          {editing ? (
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500 resize-y"
              rows={4}
            />
          ) : (
            <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-wrap">{answer.answerText}</p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 text-[9px] font-bold text-white">
                  {authorName.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium text-gray-600">{authorName}</span>
              </div>
              <span>&middot;</span>
              <span>{new Date(answer.createdAt).toLocaleDateString()}</span>
              {answer.isAccepted && (
                <>
                  <span>&middot;</span>
                  <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Accepted
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              {canAccept && (
                <button
                  onClick={() => acceptMutation.mutate()}
                  disabled={acceptMutation.isPending}
                  className="flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-50 disabled:opacity-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  {acceptMutation.isPending ? '...' : 'Accept'}
                </button>
              )}
              {isOwner && !editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
                >
                  Edit
                </button>
              )}
              {isOwner && !editing && (
                <button
                  onClick={() => { if (confirm('Delete this answer?')) deleteMutation.mutate(); }}
                  disabled={deleteMutation.isPending}
                  className="rounded-xl border border-red-100 bg-white px-3 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  {deleteMutation.isPending ? '...' : 'Delete'}
                </button>
              )}
              {editing && (
                <>
                  <button
                    onClick={() => updateMutation.mutate(editText)}
                    disabled={updateMutation.isPending || editText.trim().length < 10}
                    className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {updateMutation.isPending ? '...' : 'Save'}
                  </button>
                  <button
                    onClick={() => { setEditing(false); setEditText(answer.answerText); }}
                    className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
          <CommentSection answerId={answer._id} />
        </div>
      </div>
    </div>
  );
}

/* -------- Main Detail Page -------- */
export default function FaqDetailPage() {
  const { id } = useParams({ from: '/faqs/$id' });
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editingFaq, setEditingFaq] = useState(false);
  const [editFaqTitle, setEditFaqTitle] = useState('');
  const [editFaqDesc, setEditFaqDesc] = useState('');

  useEffect(() => {
    if (!id) return;
    const key = `viewed_faq_${id}`;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      recordFaqView(id);
    }
  }, [id]);

  const [answerText, setAnswerText] = useState('');
  const [answerAnonymous, setAnswerAnonymous] = useState(false);

  const {
    data: faq,
    isLoading: faqLoading,
    isError: faqError,
    refetch: refetchFaq,
  } = useQuery({
    queryKey: ['faq', id],
    queryFn: () => fetchFaqById(id),
    enabled: !!id,
  });

  const {
    data: answers,
    isLoading: answersLoading,
  } = useQuery({
    queryKey: ['answers', id],
    queryFn: () => fetchAnswersByFaq(id),
    enabled: !!id,
  });

  const answerMutation = useMutation({
    mutationFn: (body: string) =>
      createAnswer(id, { answerText: body, isAnonymous: answerAnonymous }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['answers', id] });
      queryClient.invalidateQueries({ queryKey: ['faq', id] });
      setAnswerText('');
      setAnswerAnonymous(false);
    },
  });

  const faqUpvoteMutation = useMutation({
    mutationFn: () => upvoteFaq(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faq', id] });
    },
  });

  const faqDownvoteMutation = useMutation({
    mutationFn: () => downvoteFaq(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faq', id] });
    },
  });

  const summaryMutation = useMutation({
    mutationFn: () => generateFaqSummary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faq', id] });
    },
  });

  const updateFaqMutation = useMutation({
    mutationFn: (dto: { title: string; description: string }) => updateFaq(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faq', id] });
      setEditingFaq(false);
    },
  });

  function handleAnswerSubmit(e: FormEvent) {
    e.preventDefault();
    if (!answerText.trim() || answerText.trim().length < 10) return;
    answerMutation.mutate(answerText.trim());
  }

  if (faqLoading) return <LoadingSpinner text="Loading FAQ..." />;
  if (faqError) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-8">
        <ErrorState message="Failed to load FAQ" onRetry={() => refetchFaq()} />
      </div>
    );
  }
  if (!faq) return null;

  const authorName = faq.isAnonymous ? 'Anonymous' : faq.author?.name || 'Unknown';
  const score = (faq.upvotes?.length || 0) - (faq.downvotes?.length || 0);
  const sortedAnswers = [...(answers || [])].sort((a, b) => {
    if (a.isAccepted && !b.isAccepted) return -1;
    if (!a.isAccepted && b.isAccepted) return 1;
    return 0;
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-400">
        <Link to="/faqs" className="transition-colors hover:text-indigo-600">FAQs</Link>
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-700 truncate">{faq.title.slice(0, 40)}...</span>
      </nav>

      {/* FAQ Content */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-card sm:p-8">
        <div className="flex items-start gap-5 sm:gap-6">
          <VoteButtons
            upvotes={faq.upvotes?.length || 0}
            downvotes={faq.downvotes?.length || 0}
            onUpvote={() => faqUpvoteMutation.mutate()}
            onDownvote={() => faqDownvoteMutation.mutate()}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-3 py-0.5 text-xs font-medium ${statusBadge[faq.status]?.bg || statusBadge.open.bg}`}>
                <span className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${statusBadge[faq.status]?.dot || statusBadge.open.dot}`} />
                {faq.status}
              </span>
              <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-medium text-indigo-700">
                {faq.category}
              </span>
              {faq.branch && faq.semester && (
                <span className="text-xs text-gray-400">
                  {faq.branch} · Sem {faq.semester}
                </span>
              )}
            </div>

            {editingFaq ? (
              <div className="mt-4 space-y-4">
                <input
                  type="text"
                  value={editFaqTitle}
                  onChange={(e) => setEditFaqTitle(e.target.value)}
                  placeholder="Title"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-xl font-bold outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500"
                />
                <textarea
                  value={editFaqDesc}
                  onChange={(e) => setEditFaqDesc(e.target.value)}
                  placeholder="Description"
                  rows={5}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500 resize-y"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => updateFaqMutation.mutate({ title: editFaqTitle, description: editFaqDesc })}
                    disabled={updateFaqMutation.isPending || !editFaqTitle.trim() || !editFaqDesc.trim()}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {updateFaqMutation.isPending ? '...' : 'Save'}
                  </button>
                  <button
                    onClick={() => setEditingFaq(false)}
                    className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">{faq.title}</h1>
                <p className="mt-4 text-sm leading-relaxed text-gray-700 whitespace-pre-wrap">{faq.description}</p>
              </>
            )}

            {faq.tags && faq.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {faq.tags.map((tag: string) => (
                  <span key={tag} className="rounded-lg bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-500 ring-1 ring-gray-100">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 text-[9px] font-bold text-white">
                    {authorName.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium text-gray-600">{authorName}</span>
                </div>
                <span>&middot;</span>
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
              {user && (user._id === faq.author?._id || user.role === 'admin' || user.role === 'moderator') && (
                <div className="flex items-center gap-2">
                  {!editingFaq && (
                    <button
                      onClick={() => { setEditFaqTitle(faq.title); setEditFaqDesc(faq.description); setEditingFaq(true); }}
                      className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
                    >
                      Edit
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (confirm('Delete this FAQ? This will also delete all answers.')) {
                        deleteFaq(faq._id).then(() => navigate({ to: '/faqs' }));
                      }
                    }}
                    className="rounded-xl border border-red-100 bg-white px-3 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Summary */}
      {faq.summary && (
        <div className="mt-6 rounded-2xl border border-indigo-100 bg-gradient-card p-5 shadow-soft">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-sm">
              ✨
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">AI Summary</p>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-700">{faq.summary}</p>
            </div>
          </div>
        </div>
      )}

      {user && faq.answerCount > 0 && !faq.summary && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={() => summaryMutation.mutate()}
            disabled={summaryMutation.isPending}
            className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-2.5 text-sm font-medium text-indigo-600 shadow-soft transition-all hover:bg-indigo-50 disabled:opacity-60"
          >
            {summaryMutation.isPending ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                Generating...
              </>
            ) : (
              <>
                <span>✨</span>
                Generate AI Summary
              </>
            )}
          </button>
        </div>
      )}

      {summaryMutation.isError && (
        <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {(summaryMutation.error as any)?.response?.data?.message || 'Failed to generate summary'}
        </div>
      )}

      {/* Answers Section */}
      <section className="mt-10">
        <div className="flex items-center gap-3 mb-6">
          <h2 className="text-lg font-bold text-gray-900">Answers</h2>
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
            {faq.answerCount || 0}
          </span>
        </div>

        <div className="space-y-5">
          {answersLoading && <LoadingSpinner text="Loading answers..." />}

          {!answersLoading && sortedAnswers.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
              <svg className="mx-auto h-10 w-10 text-gray-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
              </svg>
              <p className="mt-3 text-sm text-gray-500">No answers yet. Be the first to answer!</p>
            </div>
          )}

          {!answersLoading &&
            sortedAnswers.map((answer) => (
              <AnswerCard
                key={answer._id}
                answer={answer}
                faqAuthorId={faq.author?._id || ''}
                faqStatus={faq.status}
              />
            ))}
        </div>
      </section>

      {/* Post Answer Form */}
      {user && faq.status !== 'closed' && (
        <section className="mt-8">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-card sm:p-8">
            <h3 className="text-base font-bold text-gray-900">Your Answer</h3>
            <form onSubmit={handleAnswerSubmit} className="mt-4 space-y-4">
              <textarea
                rows={5}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Write a helpful answer..."
                className="block w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:bg-white focus:ring-2 focus:ring-indigo-500 resize-y"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={answerAnonymous}
                    onChange={(e) => setAnswerAnonymous(e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Post anonymously
                </label>
                <button
                  type="submit"
                  disabled={answerMutation.isPending || answerText.trim().length < 10}
                  className="rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-600 hover:to-indigo-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {answerMutation.isPending ? 'Posting...' : 'Post Answer'}
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {!user && (
        <section className="mt-8 rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
          <p className="text-sm text-gray-500">
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Sign in
            </Link>{' '}
            to post an answer.
          </p>
        </section>
      )}
    </div>
  );
}

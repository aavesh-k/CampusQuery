interface Props {
  upvotes: number;
  downvotes: number;
  onUpvote: () => void;
  onDownvote: () => void;
}

export default function VoteButtons({ upvotes, downvotes, onUpvote, onDownvote }: Props) {
  const score = upvotes - downvotes;

  return (
    <div className="flex flex-col items-center gap-0.5 rounded-xl bg-gray-50 px-2 py-2.5">
      <button
        onClick={onUpvote}
        className="rounded-lg p-1 text-gray-300 transition-all hover:bg-indigo-100 hover:text-indigo-500"
        title="Upvote"
      >
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
        </svg>
      </button>
      <span className={`min-w-[2ch] text-center text-sm font-bold ${score >= 0 ? 'text-gray-800' : 'text-red-500'}`}>
        {score}
      </span>
      <button
        onClick={onDownvote}
        className="rounded-lg p-1 text-gray-300 transition-all hover:bg-red-100 hover:text-red-400"
        title="Downvote"
      >
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
    </div>
  );
}

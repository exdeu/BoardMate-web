import UserProfileLink from "./UserProfileLink"

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={`w-3.5 h-3.5 ${filled ? "fill-blue-500" : "fill-gray-200"}`} aria-hidden="true">
      <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
    </svg>
  );
}

type ReviewCardProps = {
  name: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  label?: string;
  userId?: number;
};

export default function ReviewCard({ name, rating, comment, createdAt, label = "Reviewer", userId }: ReviewCardProps) {
  const date = new Date(createdAt);
  const dateLabel = Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString();
  const initials = name.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "U";
  const stars = Math.round(Number(rating) || 0);

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 shrink-0 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-xs font-bold">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 truncate">
              {userId ? (
                <UserProfileLink
                  userId={userId}
                  className="hover:text-blue-600 hover:underline"
                >
                  {name}
                </UserProfileLink>
              ) : (
                name
              )}
            </p>
            <p className="text-xs text-gray-400 truncate">
              {label}{dateLabel ? ` · ${dateLabel}` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} filled={star <= stars} />)}
          <span className="ml-1 text-sm font-semibold text-gray-800">{rating}</span>
        </div>
      </div>
      {comment ? (
        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{comment}</p>
      ) : (
        <p className="text-sm text-gray-400 italic">No written comment.</p>
      )}
    </div>
  );
}

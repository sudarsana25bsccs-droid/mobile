import { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  onChange?: (rating: number) => void;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

const RATING_LABELS: Record<number, string> = {
  1: '1/5 • Okay',
  2: '2/5 • Fair',
  3: '3/5 • Good',
  4: '4/5 • Great!',
  5: '5/5 • Loved it!',
};

export function StarRating({
  rating,
  onChange,
  size = 'sm',
  showLabel = false,
}: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const display = hovered ?? rating;
  const starSize = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <div className="inline-flex items-center gap-1.5">
      <div
        className="inline-flex items-center gap-0.5"
        onMouseLeave={() => setHovered(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = display >= star;
          return (
            <button
              key={star}
              type="button"
              disabled={!onChange}
              onMouseEnter={() => onChange && setHovered(star)}
              onClick={() => onChange?.(star)}
              title={`Rate ${star} of 5 stars`}
              className={`transition-transform ${
                onChange
                  ? 'cursor-pointer hover:scale-115 active:scale-95'
                  : 'cursor-default'
              }`}
            >
              <Star
                className={`${starSize} transition-colors ${
                  filled
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300'
                }`}
              />
            </button>
          );
        })}
      </div>
      {showLabel && display > 0 && (
        <span className="text-[11px] font-bold text-amber-700">
          {RATING_LABELS[display]}
        </span>
      )}
    </div>
  );
}

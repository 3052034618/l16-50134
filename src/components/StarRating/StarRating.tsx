import { Star } from 'lucide-react';

interface StarRatingProps {
  score: number;
  maxScore?: number;
  size?: number;
  interactive?: boolean;
  onRate?: (score: number) => void;
  showValue?: boolean;
}

export const StarRating = ({
  score,
  maxScore = 5,
  size = 16,
  interactive = false,
  onRate,
  showValue = false,
}: StarRatingProps) => {
  const handleClick = (index: number) => {
    if (interactive && onRate) {
      onRate(index + 1);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {[...Array(maxScore)].map((_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => handleClick(index)}
          className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
          disabled={!interactive}
        >
          <Star
            size={size}
            className={`${
              index < Math.floor(score)
                ? 'text-accent-500 fill-accent-500'
                : index < score
                ? 'text-accent-500 fill-accent-500/50'
                : 'text-gray-300'
            } transition-colors`}
          />
        </button>
      ))}
      {showValue && (
        <span className="ml-1 text-sm font-medium text-gray-700">{score.toFixed(1)}</span>
      )}
    </div>
  );
};

export default StarRating;

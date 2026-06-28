import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export default function StarRating({ rating, size = 16, interactive = false, onChange }: StarRatingProps) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type={interactive ? "button" : undefined}
          onClick={interactive && onChange ? () => onChange(i) : undefined}
          className={interactive ? "transition-transform hover:scale-110" : ""}
          data-testid={interactive ? `star-${i}` : undefined}
        >
          <Star
            size={size}
            className={i <= rating ? "fill-primary text-primary" : "fill-gray-200 text-gray-200"}
          />
        </button>
      ))}
    </div>
  );
}

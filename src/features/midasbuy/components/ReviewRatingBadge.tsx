import { useNavigate } from "@/lib/source-navigation";
import reviewStarsAsset from "@/features/midasbuy/assets/review-stars.png.asset.json";
const reviewStars = reviewStarsAsset.url;

interface ReviewRatingBadgeProps {
  rating?: number;
  reviewCount?: number;
  className?: string;
}

const ReviewRatingBadge = ({
  rating = 4.9,
  reviewCount = 80837,
  className = "",
}: ReviewRatingBadgeProps) => {
  const navigate = useNavigate();

  const formatReviewCount = (count: number) => {
    return count.toLocaleString();
  };

  return (
    <button
      onClick={() => navigate('/customer-reviews')}
      className={`flex flex-col items-center gap-1 cursor-pointer group ${className}`}
    >
      {/* Star Image */}
      <img 
        src={reviewStars} 
        alt="Review Stars" 
        className="h-5 w-auto object-contain"
      />

      {/* Verified Reviews Text - same color as Payment Channels text */}
      <span className="text-xs text-white group-hover:text-gray-200 transition-colors">
        {formatReviewCount(reviewCount)} verified reviews
      </span>
    </button>
  );
};

export default ReviewRatingBadge;

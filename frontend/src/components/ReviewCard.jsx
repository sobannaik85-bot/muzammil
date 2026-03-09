import { useState } from 'react';
import { ThumbsUp, MessageSquare } from 'lucide-react';
import StarRating from './StarRating';
import { reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ReviewCard = ({ review }) => {
  const { user } = useAuth();
  const [helpfulCount, setHelpfulCount] = useState(review.helpful?.length || 0);
  const [isHelpful, setIsHelpful] = useState(review.helpful?.includes(user?._id));

  const handleHelpful = async () => {
    if (!user) return;
    try {
      const { data } = await reviewAPI.toggleHelpful(review._id);
      setHelpfulCount(data.helpfulCount);
      setIsHelpful(!isHelpful);
    } catch (error) {
      console.error('Error toggling helpful:', error);
    }
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo ago`;
    return `${Math.floor(months / 12)}y ago`;
  };

  return (
    <div className="review-card">
      <div className="review-header">
        <div className="reviewer-info">
          <div className="reviewer-avatar">
            {review.user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 className="reviewer-name">{review.user?.name}</h4>
            <span className="reviewer-stats">{review.user?.reviewCount || 0} reviews</span>
          </div>
        </div>
        <span className="review-date">{timeAgo(review.createdAt)}</span>
      </div>

      <div className="review-rating">
        <StarRating rating={review.rating} size={16} showNumber={false} />
      </div>

      <h4 className="review-title">{review.title}</h4>
      <p className="review-text">{review.text}</p>

      {review.images && review.images.length > 0 && (
        <div className="review-images">
          {review.images.map((img, idx) => (
            <img key={idx} src={img.url} alt="Review" className="review-image" />
          ))}
        </div>
      )}

      {review.response && (
        <div className="owner-response">
          <div className="response-header">
            <MessageSquare size={16} />
            <strong>Business Owner Response</strong>
          </div>
          <p>{review.response.text}</p>
        </div>
      )}

      <div className="review-actions">
        <button
          className={`helpful-btn ${isHelpful ? 'active' : ''}`}
          onClick={handleHelpful}
        >
          <ThumbsUp size={14} />
          Helpful ({helpfulCount})
        </button>
      </div>
    </div>
  );
};

export default ReviewCard;

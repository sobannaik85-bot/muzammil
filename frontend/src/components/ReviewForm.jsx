import { useState } from 'react';
import { Star } from 'lucide-react';
import { reviewAPI } from '../services/api';
import { toast } from 'react-toastify';

const ReviewForm = ({ businessId, onReviewAdded }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('businessId', businessId);
      formData.append('rating', rating);
      formData.append('title', title);
      formData.append('text', text);

      const { data } = await reviewAPI.create(formData);
      toast.success('Review posted!');
      setRating(0);
      setTitle('');
      setText('');
      if (onReviewAdded) onReviewAdded(data.review);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to post review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <h3>Write a Review</h3>

      <div className="rating-select">
        <span className="rating-label">Your Rating:</span>
        <div className="stars-input">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={28}
              className={`star-input ${star <= (hoverRating || rating) ? 'filled' : 'empty'}`}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
            />
          ))}
        </div>
        {rating > 0 && (
          <span className="rating-text">
            {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
          </span>
        )}
      </div>

      <input
        type="text"
        placeholder="Review title (e.g., 'Great food and atmosphere!')"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        maxLength={100}
        className="form-input"
      />

      <textarea
        placeholder="Share your experience... What did you like or dislike? Would you recommend this place?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        required
        minLength={10}
        maxLength={2000}
        rows={5}
        className="form-textarea"
      />

      <div className="form-footer">
        <span className="char-count">{text.length}/2000</span>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Posting...' : 'Post Review'}
        </button>
      </div>
    </form>
  );
};

export default ReviewForm;

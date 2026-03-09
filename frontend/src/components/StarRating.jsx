import { Star, StarHalf } from 'lucide-react';

const StarRating = ({ rating, size = 18, showNumber = true }) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(<Star key={i} size={size} className="star filled" />);
    } else if (i === fullStars && hasHalf) {
      stars.push(<StarHalf key={i} size={size} className="star filled" />);
    } else {
      stars.push(<Star key={i} size={size} className="star empty" />);
    }
  }

  return (
    <div className="star-rating">
      <div className="stars">{stars}</div>
      {showNumber && <span className="rating-number">{rating > 0 ? rating.toFixed(1) : 'New'}</span>}
    </div>
  );
};

export default StarRating;

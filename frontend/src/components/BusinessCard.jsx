import { Link } from 'react-router-dom';
import { MapPin, DollarSign } from 'lucide-react';
import StarRating from './StarRating';

const BusinessCard = ({ business }) => {
  const priceSymbol = '$'.repeat(business.priceRange || 1);
  const mainImage = business.images?.[0]?.url || 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=400';

  return (
    <Link to={`/business/${business.slug}`} className="business-card">
      <div className="card-image">
        <img src={mainImage} alt={business.name} loading="lazy" />
        <span className="card-category">{business.category}</span>
        {business.featured && <span className="card-featured">Featured</span>}
      </div>
      <div className="card-content">
        <h3 className="card-title">{business.name}</h3>
        <div className="card-rating">
          <StarRating rating={business.averageRating} size={16} />
          <span className="review-count">({business.totalReviews} reviews)</span>
        </div>
        <div className="card-info">
          <span className="card-price">{priceSymbol}</span>
          <span className="card-dot">·</span>
          <span className="card-subcategory">{business.category}</span>
        </div>
        <div className="card-location">
          <MapPin size={14} />
          <span>{business.address?.city}, {business.address?.state}</span>
        </div>
        <p className="card-description">
          {business.description?.substring(0, 120)}...
        </p>
      </div>
    </Link>
  );
};

export default BusinessCard;

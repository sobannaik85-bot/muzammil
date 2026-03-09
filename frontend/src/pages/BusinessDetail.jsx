import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin, Phone, Globe, Mail, Clock, DollarSign,
  Star, Bookmark, BookmarkCheck, Share2, CheckCircle,
  ChevronLeft, ChevronRight, Wifi, Car, ExternalLink,
} from 'lucide-react';
import { businessAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ReviewCard from '../components/ReviewCard';
import ReviewForm from '../components/ReviewForm';
import MapView from '../components/MapView';
import { toast } from 'react-toastify';

const BusinessDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const [business, setBusiness] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [ratingDist, setRatingDist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);

  useEffect(() => {
    fetchBusiness();
  }, [slug]);

  const fetchBusiness = async () => {
    try {
      const { data } = await businessAPI.getBySlug(slug);
      setBusiness(data.business);
      setReviews(data.reviews);
      setRatingDist(data.ratingDistribution);
      setIsBookmarked(user?.bookmarks?.includes(data.business._id));
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      toast.info('Please login to bookmark');
      return;
    }
    try {
      await businessAPI.toggleBookmark(business._id);
      setIsBookmarked(!isBookmarked);
      toast.success(isBookmarked ? 'Removed from bookmarks' : 'Added to bookmarks');
    } catch (error) {
      toast.error('Error updating bookmark');
    }
  };

  const handleReviewAdded = (newReview) => {
    setReviews([newReview, ...reviews]);
    setShowReviewForm(false);
    fetchBusiness(); // Refresh ratings
  };

  const getDayName = () => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date().getDay()];
  };

  const isOpenNow = () => {
    if (!business?.hours) return null;
    const today = getDayName();
    const todayHours = business.hours[today];
    if (!todayHours || todayHours.closed) return false;
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return currentTime >= todayHours.open && currentTime <= todayHours.close;
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
        <p>Loading business...</p>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="not-found-page">
        <h2>Business Not Found</h2>
        <Link to="/search" className="btn btn-primary">Browse Businesses</Link>
      </div>
    );
  }

  const priceSymbol = '$'.repeat(business.priceRange || 1);
  const openStatus = isOpenNow();

  return (
    <div className="business-detail-page">
      {/* Image Gallery */}
      <div className="gallery">
        {business.images && business.images.length > 0 ? (
          <div className="gallery-slider">
            <img
              src={business.images[currentImage]?.url}
              alt={business.name}
              className="gallery-image"
            />
            {business.images.length > 1 && (
              <>
                <button
                  className="gallery-nav prev"
                  onClick={() => setCurrentImage((prev) => (prev === 0 ? business.images.length - 1 : prev - 1))}
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  className="gallery-nav next"
                  onClick={() => setCurrentImage((prev) => (prev === business.images.length - 1 ? 0 : prev + 1))}
                >
                  <ChevronRight size={24} />
                </button>
                <div className="gallery-dots">
                  {business.images.map((_, i) => (
                    <button
                      key={i}
                      className={`dot ${i === currentImage ? 'active' : ''}`}
                      onClick={() => setCurrentImage(i)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="gallery-placeholder">
            <img src="https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200" alt="Placeholder" className="gallery-image" />
          </div>
        )}
      </div>

      <div className="container detail-layout">
        {/* Main Content */}
        <div className="detail-main">
          <div className="detail-header">
            <div className="header-top">
              <h1>{business.name}</h1>
              {business.isVerified && (
                <span className="verified-badge">
                  <CheckCircle size={18} /> Verified
                </span>
              )}
            </div>

            <div className="header-meta">
              <StarRating rating={business.averageRating} size={20} />
              <span className="total-reviews">{business.totalReviews} reviews</span>
              <span className="meta-dot">·</span>
              <span className="price-range">{priceSymbol}</span>
              <span className="meta-dot">·</span>
              <span className="business-category">{business.category}</span>
              {openStatus !== null && (
                <>
                  <span className="meta-dot">·</span>
                  <span className={`open-status ${openStatus ? 'open' : 'closed'}`}>
                    {openStatus ? 'Open Now' : 'Closed'}
                  </span>
                </>
              )}
            </div>

            <div className="header-actions">
              <button className="action-btn" onClick={() => setShowReviewForm(!showReviewForm)}>
                <Star size={16} /> Write Review
              </button>
              <button className={`action-btn ${isBookmarked ? 'bookmarked' : ''}`} onClick={handleBookmark}>
                {isBookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                {isBookmarked ? 'Saved' : 'Save'}
              </button>
              <button className="action-btn" onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success('Link copied!');
              }}>
                <Share2 size={16} /> Share
              </button>
            </div>
          </div>

          {/* Review Form */}
          {showReviewForm && user && (
            <ReviewForm businessId={business._id} onReviewAdded={handleReviewAdded} />
          )}
          {showReviewForm && !user && (
            <div className="login-prompt">
              <p>Please <Link to="/login">log in</Link> to write a review.</p>
            </div>
          )}

          {/* Description */}
          <section className="detail-section">
            <h2>About This Business</h2>
            <p className="business-description">{business.description}</p>

            {business.amenities && business.amenities.length > 0 && (
              <div className="amenities">
                <h3>Amenities</h3>
                <div className="amenity-tags">
                  {business.amenities.map((a) => (
                    <span key={a} className="amenity-tag">
                      <CheckCircle size={14} /> {a}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Rating Distribution */}
          <section className="detail-section">
            <h2>Rating Distribution</h2>
            <div className="rating-distribution">
              {[5, 4, 3, 2, 1].map((star) => {
                const found = ratingDist.find((r) => r._id === star);
                const count = found?.count || 0;
                const percentage = business.totalReviews ? (count / business.totalReviews) * 100 : 0;
                return (
                  <div key={star} className="rating-bar">
                    <span className="bar-label">{star} ★</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${percentage}%` }}></div>
                    </div>
                    <span className="bar-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Reviews */}
          <section className="detail-section">
            <h2>Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="no-reviews">No reviews yet. Be the first to review!</p>
            ) : (
              <div className="reviews-list">
                {reviews.map((review) => (
                  <ReviewCard key={review._id} review={review} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="detail-sidebar">
          {/* Contact Card */}
          <div className="sidebar-card">
            <h3>Contact & Info</h3>
            {business.contact?.phone && (
              <a href={`tel:${business.contact.phone}`} className="contact-item">
                <Phone size={16} />
                <span>{business.contact.phone}</span>
              </a>
            )}
            {business.contact?.website && (
              <a href={business.contact.website} target="_blank" rel="noopener noreferrer" className="contact-item">
                <Globe size={16} />
                <span>Visit Website <ExternalLink size={12} /></span>
              </a>
            )}
            {business.contact?.email && (
              <a href={`mailto:${business.contact.email}`} className="contact-item">
                <Mail size={16} />
                <span>{business.contact.email}</span>
              </a>
            )}
            <div className="contact-item">
              <MapPin size={16} />
              <span>
                {business.address?.street}<br />
                {business.address?.city}, {business.address?.state} {business.address?.zipCode}
              </span>
            </div>
          </div>

          {/* Hours */}
          {business.hours && (
            <div className="sidebar-card">
              <h3><Clock size={16} /> Business Hours</h3>
              <div className="hours-list">
                {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => {
                  const h = business.hours[day];
                  const isToday = getDayName() === day;
                  return (
                    <div key={day} className={`hours-row ${isToday ? 'today' : ''}`}>
                      <span className="day-name">{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                      <span className="day-hours">
                        {h?.closed ? 'Closed' : h?.open && h?.close ? `${h.open} - ${h.close}` : 'Not set'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Map */}
          {business.location?.coordinates && (
            <div className="sidebar-card map-card">
              <h3><MapPin size={16} /> Location</h3>
              <MapView singleBusiness={business} zoom={15} />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default BusinessDetail;

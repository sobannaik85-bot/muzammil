import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Edit3, Bookmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI, userAPI } from '../services/api';
import StarRating from '../components/StarRating';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('reviews');
  const [reviews, setReviews] = useState([]);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchUserData();
  }, [user]);

  const fetchUserData = async () => {
    try {
      const { data } = await userAPI.getProfile(user._id);
      setReviews(data.reviews || []);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const { data } = await authAPI.updateProfile(editForm);
      updateUser(data.user);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (!user) return null;

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-layout">
          {/* Profile Card */}
          <div className="profile-card">
            <div className="profile-avatar-large">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            {editing ? (
              <div className="edit-profile-form">
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="form-input"
                  placeholder="Your name"
                />
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="form-textarea"
                  placeholder="Tell us about yourself..."
                  rows={3}
                  maxLength={300}
                />
                <div className="btn-group">
                  <button className="btn btn-primary" onClick={handleUpdateProfile}>Save</button>
                  <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <h2>{user.name}</h2>
                <p className="profile-role">{user.role === 'business_owner' ? 'Business Owner' : user.role === 'admin' ? 'Admin' : 'Member'}</p>
                {user.bio && <p className="profile-bio">{user.bio}</p>}
                <div className="profile-stats">
                  <div className="stat">
                    <strong>{user.reviewCount || 0}</strong>
                    <span>Reviews</span>
                  </div>
                  <div className="stat">
                    <strong>{user.bookmarks?.length || 0}</strong>
                    <span>Bookmarks</span>
                  </div>
                </div>
                <button className="btn btn-secondary" onClick={() => setEditing(true)}>
                  <Edit3 size={16} /> Edit Profile
                </button>
              </>
            )}
            <button className="btn btn-outline logout-profile-btn" onClick={() => { logout(); navigate('/'); }}>
              Logout
            </button>
          </div>

          {/* Content Area */}
          <div className="profile-content">
            <div className="tabs">
              <button className={`tab ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
                My Reviews ({reviews.length})
              </button>
              <button className={`tab ${activeTab === 'bookmarks' ? 'active' : ''}`} onClick={() => setActiveTab('bookmarks')}>
                <Bookmark size={16} /> Bookmarks
              </button>
            </div>

            {activeTab === 'reviews' && (
              <div className="profile-reviews">
                {reviews.length === 0 ? (
                  <div className="empty-state">
                    <p>You haven't written any reviews yet.</p>
                    <button className="btn btn-primary" onClick={() => navigate('/search')}>
                      Discover Businesses
                    </button>
                  </div>
                ) : (
                  reviews.map((review) => (
                    <div key={review._id} className="profile-review-card">
                      <div className="review-business-link" onClick={() => navigate(`/business/${review.business?.slug}`)}>
                        {review.business?.images?.[0] && (
                          <img src={review.business.images[0].url} alt="" className="mini-biz-img" />
                        )}
                        <div>
                          <h4>{review.business?.name}</h4>
                          <span className="mini-category">{review.business?.category}</span>
                        </div>
                      </div>
                      <StarRating rating={review.rating} size={14} />
                      <h4>{review.title}</h4>
                      <p>{review.text}</p>
                      <span className="review-date">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'bookmarks' && (
              <div className="empty-state">
                <Bookmark size={48} />
                <p>Your bookmarked businesses will appear here</p>
                <button className="btn btn-primary" onClick={() => navigate('/search')}>
                  Explore Businesses
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

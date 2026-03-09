import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Utensils, Coffee, ShoppingBag, Dumbbell, Sparkles, Car, Star, TrendingUp, Shield, Navigation, X } from 'lucide-react';
import { businessAPI } from '../services/api';
import BusinessCard from '../components/BusinessCard';

const categories = [
  { name: 'Restaurants', icon: Utensils, color: '#e74c3c' },
  { name: 'Cafes', icon: Coffee, color: '#8e44ad' },
  { name: 'Shopping', icon: ShoppingBag, color: '#2980b9' },
  { name: 'Fitness & Gym', icon: Dumbbell, color: '#27ae60' },
  { name: 'Beauty & Spa', icon: Sparkles, color: '#e91e63' },
  { name: 'Automotive', icon: Car, color: '#f39c12' },
];

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nearbyBusinesses, setNearbyBusinesses] = useState([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [userCity, setUserCity] = useState('');
  const [locationBanner, setLocationBanner] = useState(true); // show prompt banner
  const [locationGranted, setLocationGranted] = useState(false);
  const askedRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await businessAPI.getFeatured();
        setFeatured(data.businesses);
      } catch (error) {
        console.error('Error fetching featured:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
    // Auto-ask for location once
    if (!askedRef.current && navigator.geolocation) {
      askedRef.current = true;
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocationGranted(true);
          setLocationBanner(false);
          fetchNearby(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          // Permission denied — keep banner visible so user can manually click
        },
      );
    }
  }, []);

  const fetchNearby = async (lat, lng) => {
    setNearbyLoading(true);
    try {
      // Reverse geocode city name using free Nominatim API
      const geo = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      ).then((r) => r.json());
      const city = geo.address?.city || geo.address?.town || geo.address?.state_district || '';
      setUserCity(city);
      // Fetch businesses within 15 km
      const { data } = await businessAPI.getAll({ lat, lng, radius: 15, limit: 6 });
      setNearbyBusinesses(data.businesses || []);
    } catch (err) {
      console.error('Nearby fetch error:', err);
    } finally {
      setNearbyLoading(false);
    }
  };

  const handleAllowLocation = () => {
    if (!navigator.geolocation) return;
    setLocationBanner(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationGranted(true);
        fetchNearby(pos.coords.latitude, pos.coords.longitude);
      },
    );
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/search?${params.toString()}`);
  };

  const handleCategoryClick = (category) => {
    navigate(`/search?category=${encodeURIComponent(category)}`);
  };

  return (
    <div className="home-page">
      {/* Location Permission Banner */}
      {locationBanner && !locationGranted && (
        <div className="location-banner">
          <Navigation size={18} />
          <span>Allow location access to see businesses near you</span>
          <button className="location-banner-allow" onClick={handleAllowLocation}>
            Allow Location
          </button>
          <button className="location-banner-dismiss" onClick={() => setLocationBanner(false)}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>Discover the Best Local Businesses</h1>
          <p>Read reviews, find great places, and get insider info on local gems</p>

          <form className="hero-search" onSubmit={handleSearch}>
            <div className="hero-search-inputs">
              <div className="search-field">
                <Search size={20} />
                <input
                  type="text"
                  placeholder="Restaurants, cafes, services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="search-field location-field">
                <MapPin size={20} />
                <input
                  type="text"
                  placeholder="City — e.g. Mumbai, Delhi..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <button type="submit" className="hero-search-btn">
                <Search size={20} />
              </button>
            </div>
          </form>

          {/* Quick city shortcuts */}
          <div className="hero-cities">
            <span>Explore by city:</span>
            {['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Goa'].map((city) => (
              <button
                key={city}
                className="hero-city-pill"
                onClick={() => navigate(`/search?location=${city}`)}
              >
                <MapPin size={12} /> {city}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section categories-section">
        <div className="container">
          <h2 className="section-title">Browse Categories</h2>
          <div className="categories-grid">
            {categories.map((cat) => (
              <button
                key={cat.name}
                className="category-card"
                onClick={() => handleCategoryClick(cat.name)}
              >
                <div className="category-icon" style={{ backgroundColor: cat.color + '15', color: cat.color }}>
                  <cat.icon size={32} />
                </div>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Near You Section */}
      {(locationGranted || nearbyLoading) && (
        <section className="section nearby-section">
          <div className="container">
            <h2 className="section-title">
              <Navigation size={22} />
              {userCity ? `Near You in ${userCity}` : 'Near You'}
              <button
                className="see-all-link"
                onClick={() => navigate('/search?nearme=1')}
              >
                See all on map →
              </button>
            </h2>
            {nearbyLoading ? (
              <div className="loading-grid">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="skeleton-card">
                    <div className="skeleton-image"></div>
                    <div className="skeleton-text"></div>
                    <div className="skeleton-text short"></div>
                  </div>
                ))}
              </div>
            ) : nearbyBusinesses.length === 0 ? (
              <p style={{ color: '#666' }}>No businesses found within 15 km of your location.</p>
            ) : (
              <div className="business-grid">
                {nearbyBusinesses.map((business) => (
                  <BusinessCard key={business._id} business={business} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Featured Section */}
      <section className="section featured-section">
        <div className="container">
          <h2 className="section-title">
            <TrendingUp size={24} /> Featured Businesses
          </h2>
          {loading ? (
            <div className="loading-grid">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton-image"></div>
                  <div className="skeleton-text"></div>
                  <div className="skeleton-text short"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="business-grid">
              {featured.map((business) => (
                <BusinessCard key={business._id} business={business} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="section stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <Star size={40} className="stat-icon" />
              <h3>Honest Reviews</h3>
              <p>Real reviews from real people help you make the best choices</p>
            </div>
            <div className="stat-card">
              <MapPin size={40} className="stat-icon" />
              <h3>Local Discovery</h3>
              <p>Find hidden gems and popular spots near you with our map feature</p>
            </div>
            <div className="stat-card">
              <Shield size={40} className="stat-icon" />
              <h3>Verified Businesses</h3>
              <p>We verify business information to ensure accuracy and trust</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

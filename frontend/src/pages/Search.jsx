import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, MapPin, Grid, Navigation, ChevronDown } from 'lucide-react';
import { businessAPI } from '../services/api';
import BusinessCard from '../components/BusinessCard';
import MapView from '../components/MapView';

const allCategories = [
  'Restaurants', 'Cafes', 'Shopping', 'Hotels', 'Health & Medical',
  'Beauty & Spa', 'Automotive', 'Home Services', 'Education',
  'Entertainment', 'Fitness & Gym', 'Nightlife', 'Groceries', 'Pet Services',
];

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [showMap, setShowMap] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [nearMe, setNearMe] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [radius, setRadius] = useState('10');

  // Filters
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [priceRange, setPriceRange] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('-createdAt');

  const query = searchParams.get('q') || '';
  const locationParam = searchParams.get('location') || '';

  // Auto-open map when a city location is searched
  useEffect(() => {
    if (locationParam) {
      setShowMap(true);
    }
  }, [locationParam]);

  // Auto-trigger Near Me if URL has nearme=1
  useEffect(() => {
    if (searchParams.get('nearme') === '1') {
      setShowMap(true);
      handleNearMe();
    }
  }, []);

  useEffect(() => {
    fetchBusinesses();
  }, [searchParams, category, priceRange, minRating, sortBy, nearMe, userCoords, radius]);

  const fetchBusinesses = async (page = 1) => {
    setLoading(true);
    try {
      // When filtering by city, fetch ALL results so every pin appears on the map
      const pageLimit = locationParam ? 100 : 12;
      const params = { page, limit: pageLimit, sort: sortBy };
      if (query) params.search = query;
      if (category) params.category = category;
      if (priceRange) params.priceRange = priceRange;
      if (minRating) params.rating = minRating;
      // City / location name filter
      if (locationParam) params.location = locationParam;
      if (nearMe && userCoords) {
        params.lat = userCoords.lat;
        params.lng = userCoords.lng;
        params.radius = radius;
      }

      const { data } = await businessAPI.getAll(params);
      setBusinesses(data.businesses);
      setPagination(data.pagination);
    } catch (error) {
      console.error('Error fetching businesses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNearMe = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setNearMe(true);
        setShowMap(true);
      },
      () => {
        setLocationError('Unable to get your location. Please allow location access.');
      },
    );
  };

  const handlePageChange = (page) => {
    fetchBusinesses(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilters = () => {
    setCategory('');
    setPriceRange('');
    setMinRating('');
    setSortBy('-createdAt');
    setNearMe(false);
    setUserCoords(null);
    setSearchParams({});
  };

  return (
    <div className="search-page">
      {/* Search Header */}
      <div className="search-header">
        <div className="container">
          <h1>
            {query ? `Results for "${query}"` :
              locationParam ? `Businesses in ${locationParam}` :
              category ? category : 'All Businesses'}
          </h1>
          <p>{pagination.total || 0} businesses found</p>
        </div>
      </div>

      <div className="container search-layout">
        {/* Filter Sidebar */}
        <aside className={`filter-sidebar ${showFilters ? 'open' : ''}`}>
          <div className="filter-header">
            <h3><Filter size={18} /> Filters</h3>
            <button className="clear-filters" onClick={clearFilters}>Clear All</button>
          </div>

          {/* Active city filter pill */}
          {locationParam && (
            <div className="filter-group">
              <div className="active-city-pill">
                <MapPin size={13} /> {locationParam}
                <button onClick={() => {
                  const p = new URLSearchParams(searchParams);
                  p.delete('location');
                  setSearchParams(p);
                }}>×</button>
              </div>
            </div>
          )}

          {/* Near Me */}
          <div className="filter-group">
            <h4>Location</h4>
            <button
              className={`near-me-btn ${nearMe ? 'active' : ''}`}
              onClick={nearMe ? () => { setNearMe(false); setUserCoords(null); } : handleNearMe}
            >
              <Navigation size={15} />
              {nearMe ? 'Near Me (ON)' : 'Near Me'}
            </button>
            {locationError && <p style={{ color: 'red', fontSize: 12, marginTop: 6 }}>{locationError}</p>}
            {nearMe && (
              <div style={{ marginTop: 8 }}>
                <label style={{ fontSize: 12, color: '#666' }}>Radius: {radius} km</label>
                <input
                  type="range" min="1" max="50" value={radius}
                  onChange={(e) => setRadius(e.target.value)}
                  style={{ width: '100%', marginTop: 4 }}
                />
              </div>
            )}
          </div>

          <div className="filter-group">
            <h4>Category</h4>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="filter-select">
              <option value="">All Categories</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <h4>Price Range</h4>
            <div className="price-filters">
              {[1, 2, 3, 4].map((p) => (
                <button
                  key={p}
                  className={`price-btn ${priceRange === String(p) ? 'active' : ''}`}
                  onClick={() => setPriceRange(priceRange === String(p) ? '' : String(p))}
                >
                  {'$'.repeat(p)}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Minimum Rating</h4>
            <div className="rating-filters">
              {[4, 3, 2].map((r) => (
                <button
                  key={r}
                  className={`rating-filter-btn ${minRating === String(r) ? 'active' : ''}`}
                  onClick={() => setMinRating(minRating === String(r) ? '' : String(r))}
                >
                  {'★'.repeat(r)} & up
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Sort By</h4>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select">
              <option value="-createdAt">Newest First</option>
              <option value="-averageRating">Highest Rated</option>
              <option value="-totalReviews">Most Reviewed</option>
              <option value="priceRange">Price: Low to High</option>
              <option value="-priceRange">Price: High to Low</option>
            </select>
          </div>
        </aside>

        {/* Results */}
        <div className="search-results">
          <div className="results-toolbar">
            <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
              <Filter size={16} /> Filters <ChevronDown size={14} />
            </button>
            {nearMe && userCoords && (
              <span style={{ fontSize: 13, color: '#27ae60', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Navigation size={14} /> Showing within {radius} km
              </span>
            )}
            <div className="view-toggle">
              <button className={!showMap ? 'active' : ''} onClick={() => setShowMap(false)}>
                <Grid size={16} /> Grid
              </button>
              <button className={showMap ? 'active' : ''} onClick={() => setShowMap(true)}>
                <MapPin size={16} /> Map
              </button>
            </div>
          </div>

          {showMap ? (
            <div className="map-results">
              <MapView businesses={businesses} userCoords={userCoords} />
            </div>
          ) : loading ? (
            <div className="loading-grid">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton-image"></div>
                  <div className="skeleton-text"></div>
                  <div className="skeleton-text short"></div>
                </div>
              ))}
            </div>
          ) : businesses.length === 0 ? (
            <div className="no-results">
              <h3>No businesses found</h3>
              <p>Try adjusting your search or filters</p>
              <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="business-grid">
                {businesses.map((business) => (
                  <BusinessCard key={business._id} business={business} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="pagination">
                  {Array.from({ length: pagination.pages }, (_, i) => (
                    <button
                      key={i + 1}
                      className={`page-btn ${pagination.current === i + 1 ? 'active' : ''}`}
                      onClick={() => handlePageChange(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Search;

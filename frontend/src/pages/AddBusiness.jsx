import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { businessAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const allCategories = [
  'Restaurants', 'Cafes', 'Shopping', 'Hotels', 'Health & Medical',
  'Beauty & Spa', 'Automotive', 'Home Services', 'Education',
  'Entertainment', 'Fitness & Gym', 'Nightlife', 'Groceries', 'Pet Services', 'Other',
];

const amenitiesList = [
  'Wi-Fi', 'Parking', 'Outdoor Seating', 'Delivery', 'Takeout',
  'Reservations', 'Wheelchair Accessible', 'Pet Friendly', 'Live Music',
  'Happy Hour', 'Credit Cards', 'Air Conditioning',
];

const AddBusiness = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    phone: '',
    email: '',
    website: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    latitude: '',
    longitude: '',
    priceRange: 2,
    amenities: [],
    images: [],
  });

  const [hours, setHours] = useState({
    monday: { open: '09:00', close: '17:00', closed: false },
    tuesday: { open: '09:00', close: '17:00', closed: false },
    wednesday: { open: '09:00', close: '17:00', closed: false },
    thursday: { open: '09:00', close: '17:00', closed: false },
    friday: { open: '09:00', close: '17:00', closed: false },
    saturday: { open: '10:00', close: '16:00', closed: false },
    sunday: { open: '', close: '', closed: true },
  });

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    setForm((prev) => ({ ...prev, images: files }));
  };

  const handleHoursChange = (day, field, value) => {
    setHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: field === 'closed' ? !prev[day].closed : value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('category', form.category);
      formData.append('contact[phone]', form.phone);
      formData.append('contact[email]', form.email);
      formData.append('contact[website]', form.website);
      formData.append('address[street]', form.street);
      formData.append('address[city]', form.city);
      formData.append('address[state]', form.state);
      formData.append('address[zipCode]', form.zipCode);
      formData.append('latitude', form.latitude || '40.7128');
      formData.append('longitude', form.longitude || '-74.0060');
      formData.append('priceRange', form.priceRange);

      form.amenities.forEach((a) => formData.append('amenities', a));

      // Add hours as JSON
      formData.append('hours', JSON.stringify(hours));

      form.images.forEach((img) => formData.append('images', img));

      const { data } = await businessAPI.create(formData);
      toast.success('Business created successfully!');
      navigate(`/business/${data.business.slug}`);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create business');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-business-page">
      <div className="container">
        <div className="add-business-card">
          <h1>Add Your Business</h1>
          <p className="subtitle">Get discovered by thousands of potential customers</p>

          {/* Steps indicator */}
          <div className="steps">
            <div className={`step ${step >= 1 ? 'active' : ''}`}><span>1</span> Basic Info</div>
            <div className={`step ${step >= 2 ? 'active' : ''}`}><span>2</span> Location & Contact</div>
            <div className={`step ${step >= 3 ? 'active' : ''}`}><span>3</span> Details & Photos</div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="form-step">
                <div className="form-group">
                  <label>Business Name *</label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="e.g., The Golden Fork" className="form-input" />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} required className="form-input">
                    <option value="">Select a category</option>
                    {allCategories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Description *</label>
                  <textarea name="description" value={form.description} onChange={handleChange} required rows={4} placeholder="Describe your business..." className="form-textarea" maxLength={2000} />
                </div>
                <div className="form-group">
                  <label>Price Range</label>
                  <div className="price-selector">
                    {[1, 2, 3, 4].map((p) => (
                      <button key={p} type="button" className={`price-option ${form.priceRange === p ? 'active' : ''}`} onClick={() => setForm({ ...form, priceRange: p })}>
                        {'$'.repeat(p)}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>Next</button>
              </div>
            )}

            {/* Step 2: Location & Contact */}
            {step === 2 && (
              <div className="form-step">
                <div className="form-row">
                  <div className="form-group">
                    <label>Street Address *</label>
                    <input type="text" name="street" value={form.street} onChange={handleChange} required className="form-input" />
                  </div>
                </div>
                <div className="form-row three-col">
                  <div className="form-group">
                    <label>City *</label>
                    <input type="text" name="city" value={form.city} onChange={handleChange} required className="form-input" />
                  </div>
                  <div className="form-group">
                    <label>State *</label>
                    <input type="text" name="state" value={form.state} onChange={handleChange} required className="form-input" />
                  </div>
                  <div className="form-group">
                    <label>Zip Code *</label>
                    <input type="text" name="zipCode" value={form.zipCode} onChange={handleChange} required className="form-input" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone</label>
                    <input type="tel" name="phone" value={form.phone} onChange={handleChange} className="form-input" placeholder="(555) 123-4567" />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" name="email" value={form.email} onChange={handleChange} className="form-input" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Website</label>
                  <input type="url" name="website" value={form.website} onChange={handleChange} className="form-input" placeholder="https://" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Latitude (optional)</label>
                    <input type="text" name="latitude" value={form.latitude} onChange={handleChange} className="form-input" placeholder="40.7128" />
                  </div>
                  <div className="form-group">
                    <label>Longitude (optional)</label>
                    <input type="text" name="longitude" value={form.longitude} onChange={handleChange} className="form-input" placeholder="-74.0060" />
                  </div>
                </div>
                <div className="btn-group">
                  <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
                  <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>Next</button>
                </div>
              </div>
            )}

            {/* Step 3: Details & Photos */}
            {step === 3 && (
              <div className="form-step">
                <div className="form-group">
                  <label>Business Hours</label>
                  <div className="hours-editor">
                    {Object.entries(hours).map(([day, h]) => (
                      <div key={day} className="hours-edit-row">
                        <span className="day-label">{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                        <label className="closed-toggle">
                          <input type="checkbox" checked={h.closed} onChange={() => handleHoursChange(day, 'closed')} />
                          Closed
                        </label>
                        {!h.closed && (
                          <>
                            <input type="time" value={h.open} onChange={(e) => handleHoursChange(day, 'open', e.target.value)} />
                            <span>to</span>
                            <input type="time" value={h.close} onChange={(e) => handleHoursChange(day, 'close', e.target.value)} />
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Amenities</label>
                  <div className="amenity-grid">
                    {amenitiesList.map((a) => (
                      <button key={a} type="button" className={`amenity-option ${form.amenities.includes(a) ? 'active' : ''}`} onClick={() => toggleAmenity(a)}>
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Photos (up to 5)</label>
                  <input type="file" multiple accept="image/*" onChange={handleImageChange} className="file-input" />
                  {form.images.length > 0 && (
                    <div className="image-preview">
                      {form.images.map((img, i) => (
                        <div key={i} className="preview-thumb">
                          <img src={URL.createObjectURL(img)} alt="Preview" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="btn-group">
                  <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Business'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddBusiness;

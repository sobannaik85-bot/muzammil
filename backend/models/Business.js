const mongoose = require('mongoose');
const slugify = require('slugify');

const businessSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Business name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  slug: {
    type: String,
    unique: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Restaurants',
      'Cafes',
      'Shopping',
      'Hotels',
      'Health & Medical',
      'Beauty & Spa',
      'Automotive',
      'Home Services',
      'Education',
      'Entertainment',
      'Fitness & Gym',
      'Nightlife',
      'Groceries',
      'Pet Services',
      'Other',
    ],
  },
  subcategory: {
    type: String,
    default: '',
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  contact: {
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    website: { type: String, default: '' },
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, default: 'US' },
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere',
    },
  },
  images: [{
    url: { type: String, required: true },
    publicId: { type: String },
    caption: { type: String, default: '' },
  }],
  hours: {
    monday: { open: String, close: String, closed: { type: Boolean, default: false } },
    tuesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    wednesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    thursday: { open: String, close: String, closed: { type: Boolean, default: false } },
    friday: { open: String, close: String, closed: { type: Boolean, default: false } },
    saturday: { open: String, close: String, closed: { type: Boolean, default: false } },
    sunday: { open: String, close: String, closed: { type: Boolean, default: true } },
  },
  priceRange: {
    type: Number,
    min: 1,
    max: 4,
    default: 2, // 1=$, 2=$$, 3=$$$, 4=$$$$
  },
  amenities: [{
    type: String,
    enum: [
      'Wi-Fi',
      'Parking',
      'Outdoor Seating',
      'Delivery',
      'Takeout',
      'Reservations',
      'Wheelchair Accessible',
      'Pet Friendly',
      'Live Music',
      'Happy Hour',
      'Credit Cards',
      'Air Conditioning',
    ],
  }],
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  totalReviews: {
    type: Number,
    default: 0,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  featured: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Generate slug before saving
businessSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + this._id.toString().slice(-6);
  }
  next();
});

// Geospatial index for nearby search
businessSchema.index({ location: '2dsphere' });

// Text index for search
businessSchema.index({ name: 'text', description: 'text', category: 'text' });

// Virtual for reviews
businessSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'business',
});

module.exports = mongoose.model('Business', businessSchema);

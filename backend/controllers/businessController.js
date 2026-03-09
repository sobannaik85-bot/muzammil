const { validationResult } = require('express-validator');
const Business = require('../models/Business');
const Review = require('../models/Review');

// @route   GET /api/businesses
exports.getBusinesses = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      location,   // city name filter
      priceRange,
      rating,
      sort = '-createdAt',
      lat,
      lng,
      radius = 10, // km
    } = req.query;

    const query = { isActive: true };

    // Category filter
    if (category) query.category = category;

    // City / location name filter (case-insensitive)
    if (location) query['address.city'] = { $regex: location, $options: 'i' };

    // Price range filter
    if (priceRange) query.priceRange = { $lte: parseInt(priceRange) };

    // Minimum rating filter
    if (rating) query.averageRating = { $gte: parseFloat(rating) };

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Geospatial search (takes priority over city filter when coords provided)
    if (lat && lng) {
      // Remove city filter so geo query works cleanly
      delete query['address.city'];
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseInt(radius) * 1000,
        },
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // $near cannot be used with countDocuments, so if geo sort is active skip count
    let businesses, total;
    if (lat && lng) {
      businesses = await Business.find(query)
        .populate('owner', 'name avatar')
        .skip(skip)
        .limit(parseInt(limit))
        .lean();
      total = businesses.length + skip; // approx
    } else {
      [businesses, total] = await Promise.all([
        Business.find(query)
          .populate('owner', 'name avatar')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Business.countDocuments(query),
      ]);
    }

    res.json({
      businesses,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)) || 1,
        total,
        hasMore: skip + businesses.length < total,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching businesses' });
  }
};

// @route   GET /api/businesses/featured
exports.getFeatured = async (req, res) => {
  try {
    const businesses = await Business.find({ featured: true, isActive: true })
      .populate('owner', 'name avatar')
      .sort('-averageRating')
      .limit(6)
      .lean();

    res.json({ businesses });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @route   GET /api/businesses/categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Business.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ categories });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @route   GET /api/businesses/:slug
exports.getBusiness = async (req, res) => {
  try {
    const business = await Business.findOne({ slug: req.params.slug, isActive: true })
      .populate('owner', 'name avatar email');

    if (!business) {
      return res.status(404).json({ error: 'Business not found' });
    }

    // Get reviews for this business
    const reviews = await Review.find({ business: business._id })
      .populate('user', 'name avatar reviewCount')
      .sort('-createdAt')
      .limit(10);

    // Rating distribution
    const ratingDistribution = await Review.aggregate([
      { $match: { business: business._id } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);

    res.json({ business, reviews, ratingDistribution });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @route   POST /api/businesses
exports.createBusiness = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const businessData = {
      ...req.body,
      owner: req.user._id,
    };

    // Parse location coordinates
    if (req.body.latitude && req.body.longitude) {
      businessData.location = {
        type: 'Point',
        coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)],
      };
    }

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      businessData.images = req.files.map(file => ({
        url: file.path,
        publicId: file.filename,
      }));
    }

    const business = await Business.create(businessData);
    await business.save(); // Trigger slug generation

    // Update user role to business_owner
    if (req.user.role === 'user') {
      req.user.role = 'business_owner';
      await req.user.save();
    }

    res.status(201).json({ business });
  } catch (error) {
    res.status(500).json({ error: 'Server error creating business' });
  }
};

// @route   PUT /api/businesses/:id
exports.updateBusiness = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);

    if (!business) {
      return res.status(404).json({ error: 'Business not found' });
    }

    // Only owner or admin can update
    if (business.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this business' });
    }

    const updates = { ...req.body };

    if (req.body.latitude && req.body.longitude) {
      updates.location = {
        type: 'Point',
        coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)],
      };
    }

    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => ({
        url: file.path,
        publicId: file.filename,
      }));
      updates.images = [...(business.images || []), ...newImages];
    }

    const updated = await Business.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('owner', 'name avatar');

    res.json({ business: updated });
  } catch (error) {
    res.status(500).json({ error: 'Server error updating business' });
  }
};

// @route   DELETE /api/businesses/:id
exports.deleteBusiness = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);

    if (!business) {
      return res.status(404).json({ error: 'Business not found' });
    }

    if (business.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this business' });
    }

    // Soft delete
    business.isActive = false;
    await business.save();

    res.json({ message: 'Business removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @route   POST /api/businesses/:id/bookmark
exports.toggleBookmark = async (req, res) => {
  try {
    const user = req.user;
    const businessId = req.params.id;

    const index = user.bookmarks.indexOf(businessId);
    if (index > -1) {
      user.bookmarks.splice(index, 1);
    } else {
      user.bookmarks.push(businessId);
    }

    await user.save();
    res.json({ bookmarks: user.bookmarks });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

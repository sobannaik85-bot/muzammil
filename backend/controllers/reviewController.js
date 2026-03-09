const { validationResult } = require('express-validator');
const Review = require('../models/Review');
const Business = require('../models/Business');
const User = require('../models/User');

// @route   POST /api/reviews
exports.createReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { businessId, rating, title, text } = req.body;

    // Check business exists
    const business = await Business.findById(businessId);
    if (!business) {
      return res.status(404).json({ error: 'Business not found' });
    }

    // Check if user already reviewed this business
    const existing = await Review.findOne({ business: businessId, user: req.user._id });
    if (existing) {
      return res.status(400).json({ error: 'You already reviewed this business' });
    }

    // Prevent business owner from reviewing own business
    if (business.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot review your own business' });
    }

    const reviewData = {
      business: businessId,
      user: req.user._id,
      rating,
      title,
      text,
    };

    if (req.files && req.files.length > 0) {
      reviewData.images = req.files.map(file => ({
        url: file.path,
        publicId: file.filename,
      }));
    }

    const review = await Review.create(reviewData);

    // Increment user review count
    await User.findByIdAndUpdate(req.user._id, { $inc: { reviewCount: 1 } });

    const populated = await Review.findById(review._id).populate('user', 'name avatar reviewCount');

    res.status(201).json({ review: populated });
  } catch (error) {
    res.status(500).json({ error: 'Server error creating review' });
  }
};

// @route   GET /api/reviews/business/:businessId
exports.getBusinessReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [reviews, total] = await Promise.all([
      Review.find({ business: req.params.businessId })
        .populate('user', 'name avatar reviewCount')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Review.countDocuments({ business: req.params.businessId }),
    ]);

    res.json({
      reviews,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @route   PUT /api/reviews/:id
exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to update this review' });
    }

    const { rating, title, text } = req.body;
    if (rating) review.rating = rating;
    if (title) review.title = title;
    if (text) review.text = text;

    await review.save();

    const populated = await Review.findById(review._id).populate('user', 'name avatar reviewCount');
    res.json({ review: populated });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @route   DELETE /api/reviews/:id
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this review' });
    }

    await Review.findByIdAndDelete(req.params.id);
    await User.findByIdAndUpdate(review.user, { $inc: { reviewCount: -1 } });

    res.json({ message: 'Review removed' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @route   PUT /api/reviews/:id/helpful
exports.toggleHelpful = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    const index = review.helpful.indexOf(req.user._id);
    if (index > -1) {
      review.helpful.splice(index, 1);
    } else {
      review.helpful.push(req.user._id);
    }

    await review.save();
    res.json({ helpfulCount: review.helpful.length });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @route   POST /api/reviews/:id/respond
exports.respondToReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id).populate('business');

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // Only the business owner can respond
    const business = await Business.findById(review.business);
    if (business.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the business owner can respond' });
    }

    review.response = {
      text: req.body.text,
      date: new Date(),
    };

    await review.save();
    res.json({ review });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

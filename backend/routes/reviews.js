const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.post('/', protect, upload.array('images', 3), [
  body('businessId').notEmpty().withMessage('Business ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('title').trim().notEmpty().withMessage('Review title is required'),
  body('text').trim().isLength({ min: 10 }).withMessage('Review must be at least 10 characters'),
], reviewController.createReview);

router.get('/business/:businessId', reviewController.getBusinessReviews);
router.put('/:id', protect, reviewController.updateReview);
router.delete('/:id', protect, reviewController.deleteReview);
router.put('/:id/helpful', protect, reviewController.toggleHelpful);
router.post('/:id/respond', protect, reviewController.respondToReview);

module.exports = router;

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const businessController = require('../controllers/businessController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// Public routes
router.get('/', optionalAuth, businessController.getBusinesses);
router.get('/featured', businessController.getFeatured);
router.get('/categories', businessController.getCategories);
router.get('/:slug', optionalAuth, businessController.getBusiness);

// Protected routes
router.post('/', protect, upload.array('images', 5), [
  body('name').trim().notEmpty().withMessage('Business name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('address.street').trim().notEmpty().withMessage('Street address is required'),
  body('address.city').trim().notEmpty().withMessage('City is required'),
  body('address.state').trim().notEmpty().withMessage('State is required'),
  body('address.zipCode').trim().notEmpty().withMessage('Zip code is required'),
], businessController.createBusiness);

router.put('/:id', protect, upload.array('images', 5), businessController.updateBusiness);
router.delete('/:id', protect, businessController.deleteBusiness);
router.post('/:id/bookmark', protect, businessController.toggleBookmark);

module.exports = router;

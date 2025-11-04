import express from 'express';
import { body, validationResult } from 'express-validator';
import Destination from '../models/Destination.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// @route   GET /api/v1/destination-guides/search
// @desc    Search destination guides
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        error: 'Invalid search query'
      });
    }

    const destinations = await Destination.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { country: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ]
    }).select('_id name country description image rating reviews');

    const destinationGuides = destinations.map(dest => ({
      id: dest._id,
      title: `${dest.name} Destination Guide`,
      summary: dest.description,
      photos: [dest.image],
      name: dest.name,
      country: dest.country,
      rating: dest.rating,
      reviewCount: dest.reviews.length
    }));

    res.status(200).json({
      destinationGuides
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      error: 'Server error during search'
    });
  }
});

// @route   GET /api/v1/destination-guides
// @desc    Get all destination guides
// @access  Public
router.get('/', async (req, res) => {
  try {
    const destinations = await Destination.find();

    res.status(200).json({
      success: true,
      count: destinations.length,
      data: destinations
    });
  } catch (error) {
    console.error('Get destinations error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   GET /api/v1/destination-guides/:id
// @desc    Get destination guide by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id)
      .populate('reviews.user', 'name');

    if (!destination) {
      return res.status(404).json({
        error: 'Destination guide not found'
      });
    }

    res.status(200).json({
      id: destination._id,
      title: `${destination.name} Destination Guide`,
      description: `Detailed information about ${destination.name} including history, culture, attractions, and recommendations.`,
      ...destination.toObject()
    });
  } catch (error) {
    console.error('Get destination error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   POST /api/v1/destination-guides/upload-image
// @desc    Upload destination image
// @access  Private (Admin only)
router.post(
  '/upload-image',
  protect,
  authorize('admin'),
  upload.single('image'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: 'Please upload an image'
        });
      }

      // Return the URL path to the uploaded image
      const imageUrl = `/uploads/destinations/${req.file.filename}`;

      res.status(200).json({
        success: true,
        message: 'Image uploaded successfully',
        imageUrl: imageUrl
      });
    } catch (error) {
      console.error('Upload image error:', error);
      res.status(500).json({
        error: error.message || 'Error uploading image'
      });
    }
  }
);

// @route   POST /api/v1/destination-guides
// @desc    Create destination guide
// @access  Private (Admin only)
router.post(
  '/',
  protect,
  authorize('admin'),
  upload.single('image'),
  async (req, res) => {
    try {
      console.log('Creating destination with data:', req.body);
      console.log('User role:', req.user.role);
      console.log('File uploaded:', req.file);

      const destinationData = {
        ...req.body,
        attractions: req.body.attractions ? JSON.parse(req.body.attractions) : [],
        lodging: req.body.lodging ? JSON.parse(req.body.lodging) : [],
        dining: req.body.dining ? JSON.parse(req.body.dining) : [],
        activities: req.body.activities ? JSON.parse(req.body.activities) : []
      };

      // If image was uploaded, use the local path
      if (req.file) {
        destinationData.image = `/uploads/destinations/${req.file.filename}`;
      } else if (!destinationData.image) {
        // Provide a default image if none uploaded
        destinationData.image = '/images/default-destination.jpg';
      }

      console.log('Final destination data:', destinationData);

      const destination = await Destination.create(destinationData);

      res.status(201).json({
        success: true,
        message: 'Destination guide created successfully',
        data: destination
      });
    } catch (error) {
      console.error('Create destination error:', error);
      console.error('Error details:', error.message);
      console.error('Stack trace:', error.stack);
      res.status(500).json({
        error: error.message || 'Server error creating destination'
      });
    }
  }
);

// @route   PUT /api/v1/destination-guides/:id
// @desc    Update destination guide
// @access  Private (Admin only)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!destination) {
      return res.status(404).json({
        error: 'Destination not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Destination updated successfully',
      data: destination
    });
  } catch (error) {
    console.error('Update destination error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/v1/destination-guides/:id
// @desc    Delete destination guide
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);

    if (!destination) {
      return res.status(404).json({
        error: 'Destination not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Destination deleted successfully'
    });
  } catch (error) {
    console.error('Delete destination error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   POST /api/v1/destination-guides/:id/reviews
// @desc    Add review to destination
// @access  Private
router.post(
  '/:id/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').trim().notEmpty().withMessage('Comment is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: errors.array()[0].msg
      });
    }

    try {
      const destination = await Destination.findById(req.params.id);

      if (!destination) {
        return res.status(404).json({
          error: 'Destination not found'
        });
      }

      const review = {
        user: req.user.id,
        userName: req.user.name,
        rating: req.body.rating,
        comment: req.body.comment,
        location: req.body.location,
        activity: req.body.activity
      };

      destination.reviews.push(review);
      destination.calculateAverageRating();
      await destination.save();

      res.status(200).json({
        success: true,
        message: 'Review added successfully',
        data: destination
      });
    } catch (error) {
      console.error('Add review error:', error);
      res.status(500).json({
        error: 'Server error'
      });
    }
  }
);

// @route   GET /api/v1/destination-guides/reviews/my-reviews
// @desc    Get all reviews by the authenticated user
// @access  Private
router.get('/reviews/my-reviews', protect, async (req, res) => {
  try {
    // Find all destinations that have reviews from this user
    const destinations = await Destination.find({
      'reviews.user': req.user.id
    }).select('_id name country image reviews');

    // Extract only the user's reviews with destination info
    const userReviews = [];

    destinations.forEach(dest => {
      const reviews = dest.reviews.filter(
        review => review.user.toString() === req.user.id
      );

      reviews.forEach(review => {
        userReviews.push({
          _id: review._id,
          destinationId: dest._id,
          destinationName: dest.name,
          destinationCountry: dest.country,
          destinationImage: dest.image,
          rating: review.rating,
          comment: review.comment,
          location: review.location,
          activity: review.activity,
          date: review.date
        });
      });
    });

    // Sort by date (newest first)
    userReviews.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({
      success: true,
      count: userReviews.length,
      data: userReviews
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

export default router;

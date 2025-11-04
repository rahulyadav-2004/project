import express from 'express';
import { body, validationResult } from 'express-validator';
import TripItinerary from '../models/TripItinerary.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/v1/trip-itineraries
// @desc    Create trip itinerary
// @access  Private
router.post(
  '/',
  protect,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('destination').notEmpty().withMessage('Destination is required'),
    body('startDate').notEmpty().withMessage('Start date is required'),
    body('endDate').notEmpty().withMessage('End date is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: errors.array()[0].msg
      });
    }

    try {
      const itinerary = await TripItinerary.create({
        ...req.body,
        user: req.user.id
      });

      res.status(201).json({
        message: 'Trip itinerary created successfully',
        data: itinerary
      });
    } catch (error) {
      console.error('Create itinerary error:', error);
      res.status(500).json({
        error: 'Server error'
      });
    }
  }
);

// @route   GET /api/v1/trip-itineraries
// @desc    Get all user's trip itineraries
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const itineraries = await TripItinerary.find({ user: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: itineraries.length,
      data: itineraries
    });
  } catch (error) {
    console.error('Get itineraries error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   GET /api/v1/trip-itineraries/:id
// @desc    Get trip itinerary by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const itinerary = await TripItinerary.findById(req.params.id);

    if (!itinerary) {
      return res.status(404).json({
        error: 'Trip itinerary not found'
      });
    }

    // Check if user owns the itinerary
    if (itinerary.user.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Not authorized to access this itinerary'
      });
    }

    res.status(200).json({
      id: itinerary._id,
      ...itinerary.toObject()
    });
  } catch (error) {
    console.error('Get itinerary error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   PUT /api/v1/trip-itineraries/:id
// @desc    Update trip itinerary
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let itinerary = await TripItinerary.findById(req.params.id);

    if (!itinerary) {
      return res.status(404).json({
        error: 'Trip itinerary not found'
      });
    }

    // Check if user owns the itinerary
    if (itinerary.user.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Not authorized to update this itinerary'
      });
    }

    itinerary = await TripItinerary.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Itinerary updated successfully',
      data: itinerary
    });
  } catch (error) {
    console.error('Update itinerary error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/v1/trip-itineraries/:id
// @desc    Delete trip itinerary
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const itinerary = await TripItinerary.findById(req.params.id);

    if (!itinerary) {
      return res.status(404).json({
        error: 'Trip itinerary not found'
      });
    }

    // Check if user owns the itinerary
    if (itinerary.user.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Not authorized to delete this itinerary'
      });
    }

    await itinerary.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Itinerary deleted successfully'
    });
  } catch (error) {
    console.error('Delete itinerary error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

export default router;

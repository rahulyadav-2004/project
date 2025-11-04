import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/v1/favorites
// @desc    Add favorite destination or itinerary
// @access  Private
router.post(
  '/',
  protect,
  [
    body('type').isIn(['destination-guide', 'trip-itinerary']).withMessage('Invalid type'),
    body('id').notEmpty().withMessage('Item ID is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: errors.array()[0].msg
      });
    }

    try {
      const { type, id } = req.body;
      const user = await User.findById(req.user.id);

      if (type === 'destination-guide') {
        if (!user.savedDestinations.includes(id)) {
          user.savedDestinations.push(id);
          await user.save();
        }
        return res.status(200).json({
          message: 'Destination guide added to favorites'
        });
      } else if (type === 'trip-itinerary') {
        if (!user.savedItineraries.includes(id)) {
          user.savedItineraries.push(id);
          await user.save();
        }
        return res.status(200).json({
          message: 'Trip itinerary added to favorites'
        });
      }
    } catch (error) {
      console.error('Add favorite error:', error);
      res.status(500).json({
        error: 'Server error'
      });
    }
  }
);

// @route   GET /api/v1/favorites
// @desc    Get user's favorites
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('savedDestinations')
      .populate('savedItineraries');

    const favorites = [
      ...user.savedDestinations.map(dest => ({
        type: 'destination-guide',
        id: dest._id,
        data: dest
      })),
      ...user.savedItineraries.map(itin => ({
        type: 'trip-itinerary',
        id: itin._id,
        data: itin
      }))
    ];

    res.status(200).json({
      favorites
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/v1/favorites/:id
// @desc    Remove favorite
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    // Check in saved destinations
    const destIndex = user.savedDestinations.indexOf(req.params.id);
    if (destIndex > -1) {
      user.savedDestinations.splice(destIndex, 1);
      await user.save();
      return res.status(200).json({
        message: 'Favorite removed successfully'
      });
    }

    // Check in saved itineraries
    const itinIndex = user.savedItineraries.indexOf(req.params.id);
    if (itinIndex > -1) {
      user.savedItineraries.splice(itinIndex, 1);
      await user.save();
      return res.status(200).json({
        message: 'Favorite removed successfully'
      });
    }

    return res.status(404).json({
      error: 'Favorite not found'
    });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

export default router;

import express from 'express';
import { body, validationResult } from 'express-validator';
import TravelGroup from '../models/TravelGroup.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/v1/travel-groups
// @desc    Get all public travel groups or user's groups
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;

    let query = {};
    if (userId) {
      query = { members: userId };
    } else {
      query = { isPublic: true };
    }

    const groups = await TravelGroup.find(query)
      .populate('createdBy', 'name email')
      .populate('members', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: groups.length,
      data: groups
    });
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   POST /api/v1/travel-groups
// @desc    Create travel group
// @access  Private
router.post(
  '/',
  protect,
  [
    body('name').trim().notEmpty().withMessage('Group name is required'),
    body('description').notEmpty().withMessage('Description is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: errors.array()[0].msg
      });
    }

    try {
      const group = await TravelGroup.create({
        ...req.body,
        createdBy: req.user.id,
        members: [req.user.id]
      });

      // Add group to user's groups
      const user = await User.findById(req.user.id);
      user.groups.push(group._id);
      await user.save();

      res.status(201).json({
        success: true,
        message: 'Travel group created successfully',
        data: group
      });
    } catch (error) {
      console.error('Create group error:', error);
      res.status(500).json({
        error: 'Server error'
      });
    }
  }
);

// @route   GET /api/v1/travel-groups/:id
// @desc    Get travel group by ID
// @access  Public (for public groups) / Private (for private groups)
router.get('/:id', async (req, res) => {
  try {
    const group = await TravelGroup.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('members', 'name email')
      .populate('messages.user', 'name');

    if (!group) {
      return res.status(404).json({
        error: 'Travel group not found'
      });
    }

    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   POST /api/v1/travel-groups/:id/join
// @desc    Join travel group
// @access  Private
router.post('/:id/join', protect, async (req, res) => {
  try {
    const group = await TravelGroup.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        error: 'Travel group not found'
      });
    }

    // Check if user is already a member
    if (group.members.includes(req.user.id)) {
      return res.status(400).json({
        error: 'Already a member of this group'
      });
    }

    // Add user to group
    group.members.push(req.user.id);
    await group.save();

    // Add group to user's groups
    const user = await User.findById(req.user.id);
    user.groups.push(group._id);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Joined group successfully',
      data: group
    });
  } catch (error) {
    console.error('Join group error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   POST /api/v1/travel-groups/:id/leave
// @desc    Leave travel group
// @access  Private
router.post('/:id/leave', protect, async (req, res) => {
  try {
    const group = await TravelGroup.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        error: 'Travel group not found'
      });
    }

    // Remove user from group
    group.members = group.members.filter(
      member => member.toString() !== req.user.id
    );
    await group.save();

    // Remove group from user's groups
    const user = await User.findById(req.user.id);
    user.groups = user.groups.filter(
      groupId => groupId.toString() !== group._id.toString()
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Left group successfully'
    });
  } catch (error) {
    console.error('Leave group error:', error);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

// @route   POST /api/v1/travel-groups/:id/messages
// @desc    Send message to travel group
// @access  Private
router.post(
  '/:id/messages',
  protect,
  [body('content').trim().notEmpty().withMessage('Message content is required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: errors.array()[0].msg
      });
    }

    try {
      const group = await TravelGroup.findById(req.params.id);

      if (!group) {
        return res.status(404).json({
          error: 'Travel group not found'
        });
      }

      // Check if user is a member
      if (!group.members.includes(req.user.id)) {
        return res.status(403).json({
          error: 'Must be a member to send messages'
        });
      }

      const message = {
        user: req.user.id,
        userName: req.user.name,
        content: req.body.content
      };

      group.messages.push(message);
      await group.save();

      res.status(200).json({
        success: true,
        message: 'Message sent successfully',
        data: group.messages[group.messages.length - 1]
      });
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({
        error: 'Server error'
      });
    }
  }
);

export default router;

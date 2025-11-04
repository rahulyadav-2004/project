import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: String,
  date: {
    type: String,
    required: true
  },
  time: String,
  location: String
});

const tripItinerarySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true
  },
  destination: {
    type: String,
    required: [true, 'Please provide a destination']
  },
  startDate: {
    type: String,
    required: [true, 'Please provide a start date']
  },
  endDate: {
    type: String,
    required: [true, 'Please provide an end date']
  },
  lodging: [{
    type: String
  }],
  dining: [{
    type: String
  }],
  activities: [activitySchema],
  notes: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const TripItinerary = mongoose.model('TripItinerary', tripItinerarySchema);

export default TripItinerary;

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Destination from '../models/Destination.js';
import TripItinerary from '../models/TripItinerary.js';
import TravelGroup from '../models/TravelGroup.js';

// Load env vars
dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Destination.deleteMany();
    await TripItinerary.deleteMany();
    await TravelGroup.deleteMany();

    console.log('Data cleared...');

    // Create users
    const users = await User.create([
      {
        name: 'Test User',
        email: 'user@example.com',
        password: 'password123',
        role: 'user'
      },
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin'
      },
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'user'
      }
    ]);

    console.log('Users created...');

    // Create destinations
    const destinations = await Destination.create([
      {
        name: 'Bali',
        country: 'Indonesia',
        description: 'A tropical paradise known for its beautiful beaches, rice terraces, and spiritual culture.',
        image: '/uploads/destinations/placeholder-bali.jpg',
        culture: 'Bali has a unique Hindu-Buddhist culture with daily offerings, temple ceremonies, and traditional dance performances. The Balinese people are known for their warmth and hospitality.',
        history: 'Bali has been inhabited since prehistoric times and has a rich history influenced by Indian, Chinese, and European traders. The island has maintained its unique cultural identity despite various colonial influences.',
        attractions: ['Tanah Lot Temple', 'Ubud Monkey Forest', 'Tegalalang Rice Terrace', 'Mount Batur', 'Uluwatu Temple'],
        lodging: ['Four Seasons Resort Bali', 'The St. Regis Bali Resort', 'Hanging Gardens of Bali', 'Alila Ubud'],
        dining: ['Locavore', 'Mozaic Restaurant', 'Sarong', 'Merah Putih'],
        activities: ['Surfing', 'Yoga retreats', 'Temple visits', 'Rice terrace trekking', 'Scuba diving'],
        reviews: [],
        rating: 4.8
      },
      {
        name: 'Tokyo',
        country: 'Japan',
        description: 'A vibrant metropolis blending ultramodern and traditional, from neon-lit skyscrapers to historic temples.',
        image: '/uploads/destinations/placeholder-tokyo.jpg',
        culture: 'Tokyo offers a unique blend of ancient traditions and cutting-edge modernity. Experience traditional tea ceremonies, sumo wrestling, and cherry blossom viewing alongside futuristic technology.',
        history: 'Originally a small fishing village named Edo, Tokyo became the imperial capital in 1868. It has grown into one of the world\'s most influential and dynamic cities.',
        attractions: ['Senso-ji Temple', 'Tokyo Skytree', 'Meiji Shrine', 'Shibuya Crossing', 'Tsukiji Outer Market'],
        lodging: ['Park Hyatt Tokyo', 'Aman Tokyo', 'The Peninsula Tokyo', 'Hoshinoya Tokyo'],
        dining: ['Sukiyabashi Jiro', 'Narisawa', 'Ishikawa', 'Ginza Kojyu'],
        activities: ['Temple hopping', 'Shopping in Harajuku', 'Karaoke', 'Sumo tournament viewing', 'Cherry blossom viewing'],
        reviews: [],
        rating: 4.9
      },
      {
        name: 'Paris',
        country: 'France',
        description: 'The City of Light enchants with its art, architecture, culture, and cuisine.',
        image: '/uploads/destinations/placeholder-paris.jpg',
        culture: 'Paris is synonymous with art, fashion, gastronomy, and culture. The city has inspired countless artists, writers, and musicians throughout history.',
        history: 'Founded over 2,000 years ago, Paris has been a major European city for centuries, serving as a global center for art, science, and philosophy.',
        attractions: ['Eiffel Tower', 'Louvre Museum', 'Notre-Dame Cathedral', 'Arc de Triomphe', 'Sacré-Cœur'],
        lodging: ['Le Meurice', 'Hôtel Plaza Athénée', 'The Ritz Paris', 'Shangri-La Paris'],
        dining: ['Le Jules Verne', 'L\'Astrance', 'Septime', 'L\'Ambroisie'],
        activities: ['Museum visits', 'Seine river cruise', 'Café hopping', 'Shopping on Champs-Élysées', 'Wine tasting'],
        reviews: [],
        rating: 4.7
      },
      {
        name: 'Santorini',
        country: 'Greece',
        description: 'Famous for dramatic views, stunning sunsets, whitewashed houses, and crystal-clear waters.',
        image: '/uploads/destinations/placeholder-santorini.jpg',
        culture: 'Greek island culture with traditional music, dance, and cuisine. Known for its relaxed Mediterranean lifestyle.',
        history: 'Formed by volcanic activity, Santorini has ancient Minoan ruins and a fascinating geological history.',
        attractions: ['Oia Sunset', 'Red Beach', 'Ancient Akrotiri', 'Fira Town', 'Santo Wines Winery'],
        lodging: ['Canaves Oia Suites', 'Katikies Hotel', 'Grace Hotel Santorini', 'Vedema Resort'],
        dining: ['Selene', 'Metaxi Mas', 'La Maison', 'Ambrosia'],
        activities: ['Wine tasting', 'Sailing', 'Sunset watching', 'Beach hopping', 'Archaeological site visits'],
        reviews: [],
        rating: 4.9
      },
      {
        name: 'New York City',
        country: 'USA',
        description: 'The city that never sleeps offers endless entertainment, world-class museums, and diverse culture.',
        image: '/uploads/destinations/placeholder-nyc.jpg',
        culture: 'A melting pot of cultures from around the world, NYC is known for its diversity, energy, and innovation.',
        history: 'Founded as New Amsterdam in 1624, NYC has grown into one of the world\'s most influential cities.',
        attractions: ['Statue of Liberty', 'Central Park', 'Empire State Building', 'Metropolitan Museum of Art', 'Times Square'],
        lodging: ['The Plaza', 'The St. Regis New York', 'Four Seasons New York', 'The Peninsula New York'],
        dining: ['Eleven Madison Park', 'Le Bernardin', 'Per Se', 'Daniel'],
        activities: ['Broadway shows', 'Museum hopping', 'Shopping', 'Food tours', 'Walking tours'],
        reviews: [],
        rating: 4.6
      },
      {
        name: 'Machu Picchu',
        country: 'Peru',
        description: 'Ancient Incan citadel set high in the Andes Mountains, one of the New Seven Wonders of the World.',
        image: '/uploads/destinations/placeholder-machupicchu.jpg',
        culture: 'Rich indigenous heritage with Quechua traditions, colorful textiles, and ancient rituals.',
        history: 'Built in the 15th century by the Inca Empire and abandoned during the Spanish conquest.',
        attractions: ['Machu Picchu ruins', 'Huayna Picchu', 'Sun Gate', 'Temple of the Sun', 'Intihuatana Stone'],
        lodging: ['Belmond Sanctuary Lodge', 'Inkaterra Machu Picchu Pueblo Hotel', 'Sumaq Machu Picchu Hotel'],
        dining: ['Tinkuy Restaurant', 'Indio Feliz', 'Tree House'],
        activities: ['Hiking', 'Archaeological tours', 'Photography', 'Inca Trail trekking', 'Train rides'],
        reviews: [],
        rating: 4.9
      }
    ]);

    console.log('Destinations created...');

    // Create a sample itinerary
    const itinerary = await TripItinerary.create({
      user: users[0]._id,
      title: 'Week in Bali',
      destination: 'Bali',
      startDate: '2024-06-01',
      endDate: '2024-06-08',
      lodging: ['Hanging Gardens of Bali', 'Four Seasons Resort'],
      dining: ['Locavore', 'Mozaic Restaurant'],
      activities: [
        {
          name: 'Temple Tour',
          description: 'Visit Tanah Lot and Uluwatu temples',
          date: '2024-06-02',
          time: '09:00',
          location: 'Tanah Lot'
        }
      ],
      notes: 'Don\'t forget to book spa treatments in advance'
    });

    console.log('Trip itinerary created...');

    // Create travel groups
    const groups = await TravelGroup.create([
      {
        name: 'Bali Adventure Group',
        description: 'Planning a group trip to Bali in summer 2024',
        createdBy: users[0]._id,
        members: [users[0]._id, users[2]._id],
        isPublic: true,
        destination: 'Bali',
        startDate: '2024-06-01',
        endDate: '2024-06-08',
        messages: [
          {
            user: users[0]._id,
            userName: users[0].name,
            content: 'Excited for this trip! Has anyone been to Bali before?'
          }
        ]
      },
      {
        name: 'Japan Culture Explorers',
        description: 'Group for those interested in Japanese culture and travel',
        createdBy: users[2]._id,
        members: [users[2]._id],
        isPublic: true,
        messages: []
      }
    ]);

    console.log('Travel groups created...');

    // Update users with saved destinations and itineraries
    users[0].savedDestinations = [destinations[0]._id, destinations[1]._id];
    users[0].savedItineraries = [itinerary._id];
    users[0].groups = [groups[0]._id];
    await users[0].save();

    users[2].groups = [groups[0]._id, groups[1]._id];
    await users[2].save();

    console.log('Data seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

// Run seed
connectDB().then(() => seedData());

import type { Destination, TripItinerary, TravelGroup } from '../types';

export const mockDestinations: Destination[] = [
  {
    id: '1',
    name: 'Bali',
    country: 'Indonesia',
    description: 'A tropical paradise known for its beautiful beaches, rice terraces, and spiritual culture.',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    culture: 'Bali has a unique Hindu-Buddhist culture with daily offerings, temple ceremonies, and traditional dance performances. The Balinese people are known for their warmth and hospitality.',
    history: 'Bali has been inhabited since prehistoric times and has a rich history influenced by Indian, Chinese, and European traders. The island has maintained its unique cultural identity despite various colonial influences.',
    attractions: ['Tanah Lot Temple', 'Ubud Monkey Forest', 'Tegalalang Rice Terrace', 'Mount Batur', 'Uluwatu Temple'],
    lodging: ['Four Seasons Resort Bali', 'The St. Regis Bali Resort', 'Hanging Gardens of Bali', 'Alila Ubud'],
    dining: ['Locavore', 'Mozaic Restaurant', 'Sarong', 'Merah Putih'],
    activities: ['Surfing', 'Yoga retreats', 'Temple visits', 'Rice terrace trekking', 'Scuba diving'],
    reviews: [
      {
        id: '1',
        userId: '1',
        userName: 'Sarah Johnson',
        rating: 5,
        comment: 'Absolutely stunning destination! The culture and scenery are breathtaking.',
        date: '2024-01-15',
        location: 'Ubud'
      }
    ],
    rating: 4.8
  },
  {
    id: '2',
    name: 'Tokyo',
    country: 'Japan',
    description: 'A vibrant metropolis blending ultramodern and traditional, from neon-lit skyscrapers to historic temples.',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    culture: 'Tokyo offers a unique blend of ancient traditions and cutting-edge modernity. Experience traditional tea ceremonies, sumo wrestling, and cherry blossom viewing alongside futuristic technology.',
    history: 'Originally a small fishing village named Edo, Tokyo became the imperial capital in 1868. It has grown into one of the world\'s most influential and dynamic cities.',
    attractions: ['Senso-ji Temple', 'Tokyo Skytree', 'Meiji Shrine', 'Shibuya Crossing', 'Tsukiji Outer Market'],
    lodging: ['Park Hyatt Tokyo', 'Aman Tokyo', 'The Peninsula Tokyo', 'Hoshinoya Tokyo'],
    dining: ['Sukiyabashi Jiro', 'Narisawa', 'Ishikawa', 'Ginza Kojyu'],
    activities: ['Temple hopping', 'Shopping in Harajuku', 'Karaoke', 'Sumo tournament viewing', 'Cherry blossom viewing'],
    reviews: [
      {
        id: '2',
        userId: '2',
        userName: 'Michael Chen',
        rating: 5,
        comment: 'An incredible city with so much to explore. Perfect mix of old and new!',
        date: '2024-02-10',
        location: 'Shibuya'
      }
    ],
    rating: 4.9
  },
  {
    id: '3',
    name: 'Paris',
    country: 'France',
    description: 'The City of Light enchants with its art, architecture, culture, and cuisine.',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
    culture: 'Paris is synonymous with art, fashion, gastronomy, and culture. The city has inspired countless artists, writers, and musicians throughout history.',
    history: 'Founded over 2,000 years ago, Paris has been a major European city for centuries, serving as a global center for art, science, and philosophy.',
    attractions: ['Eiffel Tower', 'Louvre Museum', 'Notre-Dame Cathedral', 'Arc de Triomphe', 'Sacré-Cœur'],
    lodging: ['Le Meurice', 'Hôtel Plaza Athénée', 'The Ritz Paris', 'Shangri-La Paris'],
    dining: ['Le Jules Verne', 'L\'Astrance', 'Septime', 'L\'Ambroisie'],
    activities: ['Museum visits', 'Seine river cruise', 'Café hopping', 'Shopping on Champs-Élysées', 'Wine tasting'],
    reviews: [
      {
        id: '3',
        userId: '3',
        userName: 'Emma Williams',
        rating: 5,
        comment: 'Magical city! Every corner is like a postcard. The food is exceptional.',
        date: '2024-03-05',
        location: 'Montmartre'
      }
    ],
    rating: 4.7
  },
  {
    id: '4',
    name: 'Santorini',
    country: 'Greece',
    description: 'Famous for dramatic views, stunning sunsets, whitewashed houses, and crystal-clear waters.',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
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
    id: '5',
    name: 'New York City',
    country: 'USA',
    description: 'The city that never sleeps offers endless entertainment, world-class museums, and diverse culture.',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800',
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
    id: '6',
    name: 'Machu Picchu',
    country: 'Peru',
    description: 'Ancient Incan citadel set high in the Andes Mountains, one of the New Seven Wonders of the World.',
    image: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800',
    culture: 'Rich indigenous heritage with Quechua traditions, colorful textiles, and ancient rituals.',
    history: 'Built in the 15th century by the Inca Empire and abandoned during the Spanish conquest.',
    attractions: ['Machu Picchu ruins', 'Huayna Picchu', 'Sun Gate', 'Temple of the Sun', 'Intihuatana Stone'],
    lodging: ['Belmond Sanctuary Lodge', 'Inkaterra Machu Picchu Pueblo Hotel', 'Sumaq Machu Picchu Hotel'],
    dining: ['Tinkuy Restaurant', 'Indio Feliz', 'Tree House'],
    activities: ['Hiking', 'Archaeological tours', 'Photography', 'Inca Trail trekking', 'Train rides'],
    reviews: [],
    rating: 4.9
  }
];

export const mockItineraries: TripItinerary[] = [
  {
    id: '1',
    userId: '1',
    title: 'Week in Bali',
    destination: 'Bali',
    startDate: '2024-06-01',
    endDate: '2024-06-08',
    lodging: ['Hanging Gardens of Bali', 'Four Seasons Resort'],
    dining: ['Locavore', 'Mozaic Restaurant'],
    activities: [
      {
        id: '1',
        name: 'Temple Tour',
        description: 'Visit Tanah Lot and Uluwatu temples',
        date: '2024-06-02',
        time: '09:00',
        location: 'Tanah Lot'
      }
    ],
    notes: 'Don\'t forget to book spa treatments in advance',
    createdAt: '2024-05-01'
  }
];

export const mockGroups: TravelGroup[] = [
  {
    id: '1',
    name: 'Bali Adventure Group',
    description: 'Planning a group trip to Bali in summer 2024',
    createdBy: '1',
    members: ['1', '2', '3'],
    isPublic: true,
    destination: 'Bali',
    startDate: '2024-06-01',
    endDate: '2024-06-08',
    messages: [
      {
        id: '1',
        userId: '1',
        userName: 'Sarah',
        content: 'Excited for this trip! Has anyone been to Bali before?',
        timestamp: '2024-04-15T10:00:00Z'
      }
    ]
  },
  {
    id: '2',
    name: 'Japan Culture Explorers',
    description: 'Group for those interested in Japanese culture and travel',
    createdBy: '2',
    members: ['2', '4', '5'],
    isPublic: true,
    messages: []
  }
];

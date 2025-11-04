export interface Destination {
  _id: string;
  id?: string; // For backwards compatibility
  name: string;
  country: string;
  description: string;
  image: string;
  culture: string;
  history: string;
  attractions: string[];
  lodging: string[];
  dining: string[];
  activities: string[];
  reviews: Review[];
  rating: number;
}

export interface Review {
  _id: string;
  id?: string; // For backwards compatibility
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  location?: string;
  activity?: string;
}

export interface TripItinerary {
  _id: string;
  id?: string; // For backwards compatibility
  userId: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  lodging: string[];
  dining: string[];
  activities: Activity[];
  notes: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  location: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  savedDestinations: (string | Destination)[];
  savedItineraries: (string | TripItinerary)[];
  groups: string[];
}

export interface TravelGroup {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  members: string[];
  isPublic: boolean;
  destination?: string;
  startDate?: string;
  endDate?: string;
  messages: Message[];
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

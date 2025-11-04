import axios from 'axios';
import type { Destination, TripItinerary, TravelGroup, User } from '../types';

const API_BASE_URL = 'http://localhost:3000/api/v1';
export const IMAGE_BASE_URL = 'http://localhost:3000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Authentication APIs
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (name: string, email: string, password: string) => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: { name: string; email: string }) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  changePassword: async (data: { currentPassword: string; newPassword: string }) => {
    const response = await api.put('/auth/change-password', data);
    return response.data;
  }
};

// Destination APIs
export const destinationAPI = {
  search: async (query: string) => {
    const response = await api.get(`/destination-guides/search?query=${query}`);
    return response.data;
  },

  getAll: async (): Promise<{ data: Destination[] }> => {
    const response = await api.get('/destination-guides');
    return response.data;
  },

  getById: async (id: string): Promise<Destination> => {
    const response = await api.get(`/destination-guides/${id}`);
    return response.data;
  },

  create: async (formData: FormData) => {
    const response = await api.post('/destination-guides', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await api.post('/destination-guides/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  update: async (id: string, data: Partial<Destination>) => {
    const response = await api.put(`/destination-guides/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/destination-guides/${id}`);
    return response.data;
  },

  addReview: async (id: string, review: { rating: number; comment: string; location?: string; activity?: string }) => {
    const response = await api.post(`/destination-guides/${id}/reviews`, review);
    return response.data;
  },

  getMyReviews: async () => {
    const response = await api.get('/destination-guides/reviews/my-reviews');
    return response.data;
  }
};

// Trip Itinerary APIs
export const itineraryAPI = {
  getAll: async (): Promise<{ data: TripItinerary[] }> => {
    const response = await api.get('/trip-itineraries');
    return response.data;
  },

  getById: async (id: string): Promise<TripItinerary> => {
    const response = await api.get(`/trip-itineraries/${id}`);
    return response.data;
  },

  create: async (data: Partial<TripItinerary>) => {
    const response = await api.post('/trip-itineraries', data);
    return response.data;
  },

  update: async (id: string, data: Partial<TripItinerary>) => {
    const response = await api.put(`/trip-itineraries/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/trip-itineraries/${id}`);
    return response.data;
  }
};

// Favorites APIs
export const favoritesAPI = {
  getAll: async () => {
    const response = await api.get('/favorites');
    return response.data;
  },

  add: async (type: 'destination-guide' | 'trip-itinerary', id: string) => {
    const response = await api.post('/favorites', { type, id });
    return response.data;
  },

  remove: async (id: string) => {
    const response = await api.delete(`/favorites/${id}`);
    return response.data;
  }
};

// Travel Groups APIs
export const travelGroupAPI = {
  getAll: async (userId?: string): Promise<{ data: TravelGroup[] }> => {
    const url = userId ? `/travel-groups?userId=${userId}` : '/travel-groups';
    const response = await api.get(url);
    return response.data;
  },

  getById: async (id: string): Promise<{ data: TravelGroup }> => {
    const response = await api.get(`/travel-groups/${id}`);
    return response.data;
  },

  create: async (data: Partial<TravelGroup>) => {
    const response = await api.post('/travel-groups', data);
    return response.data;
  },

  join: async (id: string) => {
    const response = await api.post(`/travel-groups/${id}/join`);
    return response.data;
  },

  leave: async (id: string) => {
    const response = await api.post(`/travel-groups/${id}/leave`);
    return response.data;
  },

  sendMessage: async (id: string, content: string) => {
    const response = await api.post(`/travel-groups/${id}/messages`, { content });
    return response.data;
  }
};

export default api;

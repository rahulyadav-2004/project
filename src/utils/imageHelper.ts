import { IMAGE_BASE_URL } from '../services/api';

export const getImageUrl = (imagePath: string): string => {
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // If it starts with /uploads, prepend the base URL
  if (imagePath.startsWith('/uploads')) {
    return `${IMAGE_BASE_URL}${imagePath}`;
  }

  // Otherwise, assume it's a relative path and prepend base URL
  return `${IMAGE_BASE_URL}/${imagePath}`;
};

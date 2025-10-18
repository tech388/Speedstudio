import { useState, useCallback } from 'react';
import { toast } from 'react-toastify';

interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  liked: boolean;
  alt: string;
}

interface PexelsVideo {
  id: number;
  width: number;
  height: number;
  url: string;
  image: string;
  duration: number;
  user: {
    id: number;
    name: string;
    url: string;
  };
  video_files: Array<{
    id: number;
    quality: string;
    file_type: string;
    width: number;
    height: number;
    link: string;
  }>;
  video_pictures: Array<{
    id: number;
    picture: string;
    nr: number;
  }>;
}

interface PexelsResponse {
  page: number;
  per_page: number;
  photos?: PexelsPhoto[];
  videos?: PexelsVideo[];
  total_results: number;
  next_page?: string;
  prev_page?: string;
  query?: string;
  type?: string;
  filters?: {
    orientation?: string;
    size?: string;
    color?: string;
  };
}

interface SearchParams {
  query?: string;
  type?: 'photos' | 'videos';
  page?: number;
  per_page?: number;
  orientation?: 'landscape' | 'portrait' | 'square';
  size?: 'large' | 'medium' | 'small';
  color?: string;
}

interface ImageDownloadData {
  url: string;
  filename: string;
  photographer: string;
  photographer_url: string;
  alt: string;
  attribution: string;
}

interface VideoDownloadData {
  url: string;
  filename: string;
  user: string;
  user_url: string;
  attribution: string;
  quality: string;
  file_type: string;
}

export function usePexelsService() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchImages = useCallback(async (params: SearchParams): Promise<PexelsResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      const searchParams = new URLSearchParams();
      
      if (params.query) searchParams.append('query', params.query);
      if (params.type) searchParams.append('type', params.type);
      if (params.page) searchParams.append('page', params.page.toString());
      if (params.per_page) searchParams.append('per_page', params.per_page.toString());
      if (params.orientation) searchParams.append('orientation', params.orientation);
      if (params.size) searchParams.append('size', params.size);
      if (params.color) searchParams.append('color', params.color);

      const response = await fetch(`/api/pexels?${searchParams.toString()}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to search images' })) as { error?: string };
        throw new Error(errorData.error || 'Failed to search images');
      }

      const data: PexelsResponse = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search images';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getCuratedImages = useCallback(async (page = 1, perPage = 20): Promise<PexelsResponse | null> => {
    return searchImages({ page, per_page: perPage });
  }, [searchImages]);

  const getPopularVideos = useCallback(async (page = 1, perPage = 20): Promise<PexelsResponse | null> => {
    return searchImages({ type: 'videos', page, per_page: perPage });
  }, [searchImages]);

  const downloadImage = useCallback(async (
    photoId: number, 
    size: 'original' | 'large2x' | 'large' | 'medium' | 'small' = 'medium'
  ): Promise<ImageDownloadData | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/pexels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'download_photo',
          photoId,
          size,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to download image' })) as { error?: string };
        throw new Error(errorData.error || 'Failed to download image');
      }

      const data: ImageDownloadData = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to download image';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const downloadVideo = useCallback(async (videoId: number): Promise<VideoDownloadData | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/pexels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'download_video',
          videoId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to download video' })) as { error?: string };
        throw new Error(errorData.error || 'Failed to download video');
      }

      const data: VideoDownloadData = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to download video';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getPhotoDetails = useCallback(async (photoId: number): Promise<PexelsPhoto | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/pexels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'get_photo_details',
          photoId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to get photo details' })) as { error?: string };
        throw new Error(errorData.error || 'Failed to get photo details');
      }

      const data: PexelsPhoto = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get photo details';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getVideoDetails = useCallback(async (videoId: number): Promise<PexelsVideo | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/pexels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'get_video_details',
          videoId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to get video details' })) as { error?: string };
        throw new Error(errorData.error || 'Failed to get video details');
      }

      const data: PexelsVideo = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get video details';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Utility function to convert image URL to base64 for embedding in chat
  const imageToBase64 = useCallback(async (imageUrl: string): Promise<string | null> => {
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error('Failed to fetch image');
      
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (err) {
      console.error('Failed to convert image to base64:', err);
      return null;
    }
  }, []);

  // Helper to create image file from Pexels URL
  const createImageFile = useCallback(async (imageUrl: string, filename: string): Promise<File | null> => {
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error('Failed to fetch image');
      
      const blob = await response.blob();
      return new File([blob], filename, { type: blob.type });
    } catch (err) {
      console.error('Failed to create image file:', err);
      return null;
    }
  }, []);

  return {
    // State
    loading,
    error,
    
    // Search functions
    searchImages,
    getCuratedImages,
    getPopularVideos,
    
    // Download functions
    downloadImage,
    downloadVideo,
    
    // Detail functions
    getPhotoDetails,
    getVideoDetails,
    
    // Utility functions
    imageToBase64,
    createImageFile,
  };
}

// Export types for use in other components
export type { 
  PexelsPhoto, 
  PexelsVideo, 
  PexelsResponse, 
  SearchParams, 
  ImageDownloadData, 
  VideoDownloadData 
};
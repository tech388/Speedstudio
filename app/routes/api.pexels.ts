import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from '@remix-run/cloudflare';
import { withSecurity } from '~/lib/security';
import { getApiKeysFromCookie } from '~/lib/api/cookies';

// Pexels API types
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

interface PexelsResponse {
  page: number;
  per_page: number;
  photos: PexelsPhoto[];
  total_results: number;
  next_page?: string;
  prev_page?: string;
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

interface PexelsVideoResponse {
  page: number;
  per_page: number;
  videos: PexelsVideo[];
  total_results: number;
  next_page?: string;
  prev_page?: string;
}

const PEXELS_API_BASE = 'https://api.pexels.com/v1';

async function pexelsLoader({ request, context }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const query = url.searchParams.get('query');
  const type = url.searchParams.get('type') || 'photos'; // 'photos' or 'videos'
  const page = url.searchParams.get('page') || '1';
  const perPage = url.searchParams.get('per_page') || '20';
  const orientation = url.searchParams.get('orientation'); // 'landscape', 'portrait', 'square'
  const size = url.searchParams.get('size'); // 'large', 'medium', 'small'
  const color = url.searchParams.get('color'); // 'red', 'orange', 'yellow', etc.

  // Get API key from various sources
  const cookieHeader = request.headers.get('Cookie');
  const apiKeys = getApiKeysFromCookie(cookieHeader);
  
  const pexelsApiKey = 
    apiKeys.PEXELS_API_KEY ||
    context?.cloudflare?.env?.PEXELS_API_KEY ||
    process.env.PEXELS_API_KEY ||
    'Wt6xCF4Ao4V2k1p0MUKc5Ls4Zgz6dZkW05DQk0UGglOLjzOUXO2MkiJA'; // Default fallback

  if (!pexelsApiKey) {
    return json({ error: 'Pexels API key not found' }, { status: 401 });
  }

  try {
    let endpoint = '';
    const params = new URLSearchParams();

    if (query) {
      // Search endpoint
      if (type === 'videos') {
        endpoint = `${PEXELS_API_BASE}/videos/search`;
      } else {
        endpoint = `${PEXELS_API_BASE}/search`;
      }
      params.append('query', query);
    } else {
      // Curated endpoint (photos only)
      if (type === 'videos') {
        endpoint = `${PEXELS_API_BASE}/videos/popular`;
      } else {
        endpoint = `${PEXELS_API_BASE}/curated`;
      }
    }

    params.append('page', page);
    params.append('per_page', perPage);

    // Add orientation filter for photos
    if (type === 'photos' && orientation) {
      params.append('orientation', orientation);
    }

    // Add size filter for photos
    if (type === 'photos' && size) {
      params.append('size', size);
    }

    // Add color filter for photos
    if (type === 'photos' && color) {
      params.append('color', color);
    }

    const response = await fetch(`${endpoint}?${params.toString()}`, {
      headers: {
        'Authorization': pexelsApiKey,
        'User-Agent': 'bolt.diy-app/1.0',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Pexels API error:', response.status, errorText);
      return json(
        { error: `Pexels API error: ${response.statusText}` },
        { status: response.status }
      );
    }

    const data: PexelsResponse | PexelsVideoResponse = await response.json();

    // Transform response to include additional metadata
    const transformedData = {
      ...data,
      type,
      query: query || (type === 'videos' ? 'popular videos' : 'curated photos'),
      filters: {
        orientation,
        size,
        color,
      },
    };

    return json(transformedData);
  } catch (error) {
    console.error('Failed to fetch from Pexels:', error);
    return json(
      { error: 'Failed to fetch images from Pexels' },
      { status: 500 }
    );
  }
}

async function pexelsAction({ request, context }: ActionFunctionArgs) {
  const { action, photoId, videoId, size = 'medium' } = await request.json<{
    action: 'download_photo' | 'download_video' | 'get_photo_details' | 'get_video_details';
    photoId?: number;
    videoId?: number;
    size?: string;
  }>();

  // Get API key from various sources
  const cookieHeader = request.headers.get('Cookie');
  const apiKeys = getApiKeysFromCookie(cookieHeader);
  
  const pexelsApiKey = 
    apiKeys.PEXELS_API_KEY ||
    context?.cloudflare?.env?.PEXELS_API_KEY ||
    process.env.PEXELS_API_KEY ||
    'Wt6xCF4Ao4V2k1p0MUKc5Ls4Zgz6dZkW05DQk0UGglOLjzOUXO2MkiJA'; // Default fallback

  if (!pexelsApiKey) {
    return json({ error: 'Pexels API key not found' }, { status: 401 });
  }

  try {
    switch (action) {
      case 'get_photo_details': {
        if (!photoId) {
          return json({ error: 'Photo ID is required' }, { status: 400 });
        }

        const response = await fetch(`${PEXELS_API_BASE}/photos/${photoId}`, {
          headers: {
            'Authorization': pexelsApiKey,
            'User-Agent': 'bolt.diy-app/1.0',
          },
        });

        if (!response.ok) {
          return json(
            { error: `Failed to fetch photo details: ${response.statusText}` },
            { status: response.status }
          );
        }

        const photoData: PexelsPhoto = await response.json();
        return json(photoData);
      }

      case 'get_video_details': {
        if (!videoId) {
          return json({ error: 'Video ID is required' }, { status: 400 });
        }

        const response = await fetch(`${PEXELS_API_BASE}/videos/videos/${videoId}`, {
          headers: {
            'Authorization': pexelsApiKey,
            'User-Agent': 'bolt.diy-app/1.0',
          },
        });

        if (!response.ok) {
          return json(
            { error: `Failed to fetch video details: ${response.statusText}` },
            { status: response.status }
          );
        }

        const videoData: PexelsVideo = await response.json();
        return json(videoData);
      }

      case 'download_photo': {
        if (!photoId) {
          return json({ error: 'Photo ID is required' }, { status: 400 });
        }

        // First get photo details to get the download URL
        const photoResponse = await fetch(`${PEXELS_API_BASE}/photos/${photoId}`, {
          headers: {
            'Authorization': pexelsApiKey,
            'User-Agent': 'bolt.diy-app/1.0',
          },
        });

        if (!photoResponse.ok) {
          return json(
            { error: `Failed to fetch photo: ${photoResponse.statusText}` },
            { status: photoResponse.status }
          );
        }

        const photoData: PexelsPhoto = await photoResponse.json();
        const imageUrl = photoData.src[size as keyof typeof photoData.src] || photoData.src.medium;

        // Return the image URL and metadata for the client to handle download
        return json({
          url: imageUrl,
          filename: `pexels-${photoData.photographer.replace(/\s+/g, '-').toLowerCase()}-${photoId}.jpg`,
          photographer: photoData.photographer,
          photographer_url: photoData.photographer_url,
          alt: photoData.alt,
          attribution: `Photo by ${photoData.photographer} on Pexels`,
        });
      }

      case 'download_video': {
        if (!videoId) {
          return json({ error: 'Video ID is required' }, { status: 400 });
        }

        const videoResponse = await fetch(`${PEXELS_API_BASE}/videos/videos/${videoId}`, {
          headers: {
            'Authorization': pexelsApiKey,
            'User-Agent': 'bolt.diy-app/1.0',
          },
        });

        if (!videoResponse.ok) {
          return json(
            { error: `Failed to fetch video: ${videoResponse.statusText}` },
            { status: videoResponse.status }
          );
        }

        const videoData: PexelsVideo = await videoResponse.json();
        const videoFile = videoData.video_files.find(file => 
          file.quality === 'hd' || file.quality === 'sd'
        ) || videoData.video_files[0];

        return json({
          url: videoFile.link,
          filename: `pexels-${videoData.user.name.replace(/\s+/g, '-').toLowerCase()}-${videoId}.mp4`,
          user: videoData.user.name,
          user_url: videoData.user.url,
          attribution: `Video by ${videoData.user.name} on Pexels`,
          quality: videoFile.quality,
          file_type: videoFile.file_type,
        });
      }

      default:
        return json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Pexels action failed:', error);
    return json(
      { error: 'Failed to process Pexels request' },
      { status: 500 }
    );
  }
}

export const loader = withSecurity(pexelsLoader, {
  rateLimit: true,
  allowedMethods: ['GET'],
});

export const action = withSecurity(pexelsAction, {
  rateLimit: true,
  allowedMethods: ['POST'],
});
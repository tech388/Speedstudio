import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

interface PexelsResponse {
  page: number;
  per_page: number;
  photos: PexelsPhoto[];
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

interface PexelsImageBrowserProps {
  onImageSelect: (imageData: { url: string; alt: string; attribution: string; filename: string }) => void;
  onClose: () => void;
  isOpen: boolean;
  maxSelections?: number;
}

const ORIENTATIONS = [
  { value: '', label: 'All' },
  { value: 'landscape', label: 'Landscape' },
  { value: 'portrait', label: 'Portrait' },
  { value: 'square', label: 'Square' },
];

const SIZES = [
  { value: '', label: 'All' },
  { value: 'large', label: 'Large' },
  { value: 'medium', label: 'Medium' },
  { value: 'small', label: 'Small' },
];

const COLORS = [
  { value: '', label: 'All' },
  { value: 'red', label: 'Red' },
  { value: 'orange', label: 'Orange' },
  { value: 'yellow', label: 'Yellow' },
  { value: 'green', label: 'Green' },
  { value: 'turquoise', label: 'Turquoise' },
  { value: 'blue', label: 'Blue' },
  { value: 'violet', label: 'Violet' },
  { value: 'pink', label: 'Pink' },
  { value: 'brown', label: 'Brown' },
  { value: 'black', label: 'Black' },
  { value: 'gray', label: 'Gray' },
  { value: 'white', label: 'White' },
];

export default function PexelsImageBrowser({ 
  onImageSelect, 
  onClose, 
  isOpen, 
  maxSelections = 1 
}: PexelsImageBrowserProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [photos, setPhotos] = useState<PexelsPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<Set<number>>(new Set());

  // Filters
  const [orientation, setOrientation] = useState('');
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');

  const searchParams = useMemo(() => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.append('query', searchQuery.trim());
    params.append('page', page.toString());
    params.append('per_page', '20');
    if (orientation) params.append('orientation', orientation);
    if (size) params.append('size', size);
    if (color) params.append('color', color);
    return params;
  }, [searchQuery, page, orientation, size, color]);

  const fetchPhotos = useCallback(async (resetPage = false) => {
    if (loading) return;
    
    setLoading(true);
    setError(null);

    try {
      const currentPage = resetPage ? 1 : page;
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('query', searchQuery.trim());
      params.append('page', currentPage.toString());
      params.append('per_page', '20');
      if (orientation) params.append('orientation', orientation);
      if (size) params.append('size', size);
      if (color) params.append('color', color);

      const response = await fetch(`/api/pexels?${params.toString()}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to fetch images' })) as { error?: string };
        throw new Error(errorData.error || 'Failed to fetch images');
      }

      const data: PexelsResponse = await response.json();

      if (resetPage) {
        setPhotos(data.photos);
        setPage(1);
      } else {
        setPhotos(prev => [...prev, ...data.photos]);
      }

      setTotalResults(data.total_results);
      setHasMore(data.next_page ? true : false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load images';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, page, orientation, size, color, loading]);

  // Load curated photos on first render
  useEffect(() => {
    if (isOpen && photos.length === 0) {
      fetchPhotos(true);
    }
  }, [isOpen, fetchPhotos, photos.length]);

  // Search with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery !== '' || orientation || size || color) {
        setPage(1);
        fetchPhotos(true);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, orientation, size, color, fetchPhotos]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchPhotos(true);
  };

  const handleLoadMore = () => {
    if (hasMore && !loading) {
      setPage(prev => prev + 1);
    }
  };

  // Load more when page changes
  useEffect(() => {
    if (page > 1) {
      fetchPhotos();
    }
  }, [page, fetchPhotos]);

  const handleImageSelect = async (photo: PexelsPhoto) => {
    if (maxSelections === 1) {
      // Single selection mode - use image directly
      try {
        setLoading(true);
        
        const response = await fetch('/api/pexels', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'download_photo',
            photoId: photo.id,
            size: 'medium',
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to prepare image for download');
        }

        const imageData = await response.json() as {
          url: string;
          filename: string;
          photographer: string;
          photographer_url: string;
          alt: string;
          attribution: string;
        };

        onImageSelect({
          url: imageData.url,
          alt: photo.alt || `Photo by ${photo.photographer}`,
          attribution: imageData.attribution,
          filename: imageData.filename,
        });

        onClose();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to select image';
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    } else {
      // Multi-selection mode
      setSelectedPhotos(prev => {
        const newSet = new Set(prev);
        if (newSet.has(photo.id)) {
          newSet.delete(photo.id);
        } else if (newSet.size < maxSelections) {
          newSet.add(photo.id);
        } else {
          toast.warning(`Maximum ${maxSelections} images can be selected`);
        }
        return newSet;
      });
    }
  };

  const handleConfirmSelection = async () => {
    if (selectedPhotos.size === 0) return;

    try {
      setLoading(true);
      
      for (const photoId of selectedPhotos) {
        const photo = photos.find(p => p.id === photoId);
        if (!photo) continue;

        const response = await fetch('/api/pexels', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'download_photo',
            photoId: photo.id,
            size: 'medium',
          }),
        });

        if (response.ok) {
          const imageData = await response.json() as {
            url: string;
            filename: string;
            photographer: string;
            photographer_url: string;
            alt: string;
            attribution: string;
          };
          onImageSelect({
            url: imageData.url,
            alt: photo.alt || `Photo by ${photo.photographer}`,
            attribution: imageData.attribution,
            filename: imageData.filename,
          });
        }
      }
      
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to select images';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setOrientation('');
    setSize('');
    setColor('');
    setSearchQuery('');
    setPage(1);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-bolt-elements-background-depth-2 border border-bolt-elements-borderColor rounded-xl max-w-6xl max-h-[90vh] w-full flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-bolt-elements-borderColor">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="i-ph:image text-xl text-bolt-elements-textPrimary" />
                <h2 className="text-xl font-semibold text-bolt-elements-textPrimary">
                  Beautiful Stock Images
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-bolt-elements-background-depth-3 rounded-lg transition-colors"
              >
                <div className="i-ph:x text-lg text-bolt-elements-textSecondary" />
              </button>
            </div>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for images..."
                    className="w-full pl-10 pr-4 py-3 bg-bolt-elements-background-depth-3 border border-bolt-elements-borderColor rounded-lg text-bolt-elements-textPrimary placeholder-bolt-elements-textSecondary focus:outline-none focus:ring-2 focus:ring-bolt-elements-focus"
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 i-ph:magnifying-glass text-bolt-elements-textSecondary" />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-bolt-elements-button-primary-background hover:bg-bolt-elements-button-primary-backgroundHover text-bolt-elements-button-primary-text rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="i-ph:circle-notch animate-spin" />
                  ) : (
                    'Search'
                  )}
                </button>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-3">
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                  className="px-3 py-2 bg-bolt-elements-background-depth-3 border border-bolt-elements-borderColor rounded-lg text-bolt-elements-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-bolt-elements-focus"
                >
                  {ORIENTATIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>

                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="px-3 py-2 bg-bolt-elements-background-depth-3 border border-bolt-elements-borderColor rounded-lg text-bolt-elements-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-bolt-elements-focus"
                >
                  {SIZES.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>

                <select
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="px-3 py-2 bg-bolt-elements-background-depth-3 border border-bolt-elements-borderColor rounded-lg text-bolt-elements-textPrimary text-sm focus:outline-none focus:ring-2 focus:ring-bolt-elements-focus"
                >
                  {COLORS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>

                {(orientation || size || color || searchQuery) && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="px-3 py-2 text-sm text-bolt-elements-textSecondary hover:text-bolt-elements-textPrimary transition-colors"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </form>

            {/* Stats */}
            {totalResults > 0 && (
              <div className="mt-3 text-sm text-bolt-elements-textSecondary">
                {totalResults.toLocaleString()} images found
                {maxSelections > 1 && selectedPhotos.size > 0 && (
                  <span className="ml-2">
                    • {selectedPhotos.size}/{maxSelections} selected
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {error && (
              <div className="p-6">
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400">
                  <div className="flex items-center gap-2">
                    <div className="i-ph:warning-circle text-lg" />
                    <span>{error}</span>
                  </div>
                </div>
              </div>
            )}

            {photos.length > 0 && (
              <div className="p-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {photos.map((photo) => {
                    const isSelected = selectedPhotos.has(photo.id);
                    return (
                      <motion.div
                        key={photo.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                          isSelected 
                            ? 'border-bolt-elements-focus ring-2 ring-bolt-elements-focus/30' 
                            : 'border-transparent hover:border-bolt-elements-borderColor'
                        }`}
                        onClick={() => handleImageSelect(photo)}
                      >
                        <div
                          className="aspect-square bg-cover bg-center"
                          style={{
                            backgroundImage: `url(${photo.src.medium})`,
                            backgroundColor: photo.avg_color,
                          }}
                        />
                        
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                        
                        {/* Selection indicator */}
                        {maxSelections > 1 && (
                          <div className={`absolute top-2 right-2 w-6 h-6 rounded-full border-2 transition-all ${
                            isSelected 
                              ? 'bg-bolt-elements-focus border-bolt-elements-focus text-white' 
                              : 'border-white/70 bg-black/20'
                          }`}>
                            {isSelected && (
                              <div className="i-ph:check text-xs absolute inset-0 flex items-center justify-center" />
                            )}
                          </div>
                        )}

                        {/* Photographer info */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white text-xs truncate">
                            by {photo.photographer}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Load More Button */}
                {hasMore && (
                  <div className="flex justify-center mt-6">
                    <button
                      onClick={handleLoadMore}
                      disabled={loading}
                      className="px-6 py-3 bg-bolt-elements-background-depth-3 hover:bg-bolt-elements-background-depth-4 border border-bolt-elements-borderColor rounded-lg text-bolt-elements-textPrimary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <div className="flex items-center gap-2">
                          <div className="i-ph:circle-notch animate-spin" />
                          Loading...
                        </div>
                      ) : (
                        'Load More'
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Loading State */}
            {loading && photos.length === 0 && (
              <div className="flex items-center justify-center p-12">
                <div className="flex items-center gap-3 text-bolt-elements-textSecondary">
                  <div className="i-ph:circle-notch animate-spin text-xl" />
                  <span>Loading beautiful images...</span>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!loading && photos.length === 0 && !error && (
              <div className="flex flex-col items-center justify-center p-12 text-center">
                <div className="i-ph:image text-4xl text-bolt-elements-textTertiary mb-4" />
                <h3 className="text-lg font-medium text-bolt-elements-textSecondary mb-2">
                  No images found
                </h3>
                <p className="text-bolt-elements-textTertiary">
                  Try adjusting your search terms or filters
                </p>
              </div>
            )}
          </div>

          {/* Footer for multi-selection */}
          {maxSelections > 1 && selectedPhotos.size > 0 && (
            <div className="p-4 border-t border-bolt-elements-borderColor">
              <div className="flex items-center justify-between">
                <span className="text-bolt-elements-textSecondary">
                  {selectedPhotos.size} image{selectedPhotos.size !== 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-3">
                  <button
                    onClick={() => setSelectedPhotos(new Set())}
                    className="px-4 py-2 text-bolt-elements-textSecondary hover:text-bolt-elements-textPrimary transition-colors"
                  >
                    Clear
                  </button>
                  <button
                    onClick={handleConfirmSelection}
                    disabled={loading || selectedPhotos.size === 0}
                    className="px-6 py-2 bg-bolt-elements-button-primary-background hover:bg-bolt-elements-button-primary-backgroundHover text-bolt-elements-button-primary-text rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Use Selected
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Powered by Pexels */}
          <div className="px-6 py-3 border-t border-bolt-elements-borderColor bg-bolt-elements-background-depth-1">
            <div className="flex items-center justify-center gap-2 text-xs text-bolt-elements-textTertiary">
              <span>Powered by</span>
              <a 
                href="https://www.pexels.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-bolt-elements-textSecondary transition-colors"
              >
                Pexels
              </a>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
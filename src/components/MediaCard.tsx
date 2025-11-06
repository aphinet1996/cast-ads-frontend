import React, { useState } from 'react';
import { Play, Volume2, Eye, BarChart3, X, Cast, Sparkles } from 'lucide-react';

const MediaCard = ({
  media,
  onCastMedia,
  onDeleteMedia,
  formatFileSize,
  formatDuration,
  loading,
  hasOnlineDevices
}) => {
  const [previewError, setPreviewError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const getPreviewUrl = () => {
    if (media.type === 'image') {
      return media.url;
    } else if (media.type === 'video') {
      return media.url;
    }
    return null;
  };

  const previewUrl = getPreviewUrl();
  
  const handleImageLoad = () => {
    setImageLoaded(true);
    setIsLoading(false);
  };
  
  const handleImageError = () => {
    setPreviewError(true);
    setIsLoading(false);
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      <div className="relative z-10">
        <div className="relative h-40 bg-gradient-to-br from-blue-100 to-purple-100 overflow-hidden">
          
          {previewUrl && (
            <img
              src={previewUrl}
              alt={media.name}
              crossOrigin="anonymous"
              className={`absolute inset-0 w-full h-full object-contain transition-all duration-500 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={handleImageLoad}
              onError={handleImageError}
              style={{ display: previewError ? 'none' : 'block' }}
            />
          )}

          {previewUrl && isLoading && !previewError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
              <div className="flex flex-col items-center space-y-2">
                <div className="w-8 h-8 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>
                <span className="text-xs text-gray-500 font-semibold">Loading...</span>
              </div>
            </div>
          )}

          {(!previewUrl || previewError) && (
            <>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="p-6 rounded-full bg-white/30 backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
                  {media.type === 'video' && <Play className="w-12 h-12 text-blue-600" />}
                  {media.type === 'image' && <Eye className="w-12 h-12 text-purple-600" />}
                  {media.type === 'audio' && <Volume2 className="w-12 h-12 text-green-600" />}
                  {media.type === 'document' && <BarChart3 className="w-12 h-12 text-orange-600" />}
                </div>
              </div>

              <div className="absolute top-4 left-4 w-2 h-2 bg-white/50 rounded-full animate-bounce [animation-delay:0s]"></div>
              <div className="absolute top-8 right-6 w-1 h-1 bg-white/50 rounded-full animate-bounce [animation-delay:1s]"></div>
              <div className="absolute bottom-6 left-6 w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:2s]"></div>
            </>
          )}

          {imageLoaded && previewUrl && !previewError && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30"></div>
          )}

          {media.type === 'video' && imageLoaded && !previewError && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="p-4 rounded-full bg-black/50 backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
                <Play className="w-10 h-10 text-white fill-white" />
              </div>
            </div>
          )}

          {media.type === 'audio' && (
            <div className="absolute bottom-0 left-0 right-0 h-16 flex items-end justify-center space-x-1 p-4">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="bg-green-400/70 rounded-full animate-pulse"
                  style={{
                    width: '3px',
                    height: `${Math.random() * 30 + 10}px`,
                    animationDelay: `${i * 100}ms`
                  }}
                />
              ))}
            </div>
          )}

          <div className="absolute top-4 right-4 z-20">
            <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-lg ${media.type === 'video' ? 'bg-red-500/90 text-white' :
              media.type === 'audio' ? 'bg-green-500/90 text-white' :
                media.type === 'image' ? 'bg-purple-500/90 text-white' :
                  'bg-orange-500/90 text-white'
              }`}>
              {media.type}
            </span>
          </div>

          <button
            onClick={() => onDeleteMedia(media.mediaId)}
            className="absolute top-4 left-4 p-2 bg-red-500/90 text-white rounded-full hover:bg-red-600 transition-all duration-300 transform hover:scale-110 backdrop-blur-md shadow-lg z-20"
          >
            <X className="w-4 h-4" />
          </button>

          {media.duration && (media.type === 'video' || media.type === 'audio') && (
            <div className="absolute bottom-4 right-4 z-20">
              <span className="px-2 py-1 rounded-lg text-xs font-bold bg-black/70 text-white backdrop-blur-sm">
                {formatDuration(media.duration)}
              </span>
            </div>
          )}
        </div>

        <div className="p-6">
          <h4 className="font-bold text-gray-800 mb-3 text-lg group-hover:text-blue-600 transition-colors duration-300 truncate">
            {media.name}
          </h4>

          <div className="space-y-2 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Size</span>
              <span className="font-semibold text-gray-700">{formatFileSize(media.size)}</span>
            </div>
          </div>

          <button
            onClick={() => onCastMedia(media)}
            disabled={loading || !hasOnlineDevices}
            className={`w-full py-3 px-6 rounded-xl font-bold transition-all duration-300 transform flex items-center justify-center space-x-2 ${
              hasOnlineDevices
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 hover:scale-105 shadow-lg hover:shadow-xl'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
          >
            <Cast className="w-5 h-5" />
            <span>Cast to Device</span>
            {hasOnlineDevices && <Sparkles className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaCard;
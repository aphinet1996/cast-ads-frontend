import React, { useState } from 'react';
import { X, Search, Play, Eye, Image, Video, File } from 'lucide-react';

interface Media {
  mediaId: string;
  name: string;
  type: string;
  size: number;
  url: string;
  duration?: number;
}

interface MediaPickerModalProps {
  show: boolean;
  currentSlot: number | null;
  mediaLibrary: Media[];
  onClose: () => void;
  onSelectMedia: (media: Media) => void;
  formatFileSize: (bytes: number) => string;
}

const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  show,
  currentSlot,
  mediaLibrary,
  onClose,
  onSelectMedia,
  formatFileSize
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [erroredMedia, setErroredMedia] = useState(new Set<string>());

  // if (!show || currentSlot === null) return null;
  if (!show) return null;  // ลบ || currentSlot === null

  // Filter media based on search only (no type filtering)
  const filteredMedia = mediaLibrary.filter(media => {
    const matchesSearch = media.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const getMediaTypeColor = (media: Media) => {
    if (media.type.startsWith('image/') || media.type === 'image') return 'text-white bg-blue-500';
    if (media.type.startsWith('video/') || media.type === 'video') return 'text-white bg-green-500';
    return 'text-gray-600 bg-gray-100';
  };

  const isVideo = (media: Media) => {
    return media.type.startsWith('video/') || media.type === 'video' || 
           media.name.toLowerCase().match(/\.(mp4|avi|mov|mkv|webm|flv)$/);
  };

  const isImage = (media: Media) => {
    return media.type.startsWith('image/') || media.type === 'image' ||
           media.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|bmp|svg|webp)$/);
  };

  const handleImageError = (mediaId: string, e: React.SyntheticEvent<HTMLImageElement>) => {
    console.error('Image load failed for mediaId:', mediaId, 'URL:', (e.target as HTMLImageElement).src);
    setErroredMedia(prev => new Set([...prev, mediaId]));
    (e.target as HTMLImageElement).style.display = 'none';
  };

  const handleImageLoad = (mediaId: string) => {
    // console.log('Image loaded successfully for mediaId:', mediaId);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl p-8 max-w-6xl max-h-[85vh] overflow-hidden shadow-2xl border border-white/20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 flex items-center space-x-3">
              <Play className="w-7 h-7 text-green-600" />
              <span>{currentSlot !== null ? `Select Media for Slot ${(currentSlot || 0) + 1}` : 'Select Media'}</span>
            </h3>
            <p className="text-gray-600 mt-2">
              Choose an image or video for your template
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search Control Only (no filters) */}
        <div className="mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search media..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-6 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-semibold w-full"
            />
          </div>
        </div>

        {/* Media Count */}
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Showing {filteredMedia.length} of {mediaLibrary.length} media files
          </p>
        </div>

        {/* Media Grid */}
        <div className="overflow-y-auto max-h-96">
          {filteredMedia.length === 0 ? (
            <div className="text-center py-12">
              <Play className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-semibold text-lg mb-2">No media found</p>
              <p className="text-gray-400">Try adjusting your search</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {filteredMedia.map((media) => (
                <div
                  key={media.mediaId}
                  onClick={() => onSelectMedia(media)}
                  className="group relative overflow-hidden rounded-xl bg-white shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105 border border-gray-200 hover:border-green-400"
                >
                  <div className="aspect-video bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center relative">
                    {isImage(media) ? (
                      erroredMedia.has(media.mediaId) ? (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
                          <Image className="w-12 h-12 text-blue-600" />
                        </div>
                      ) : (
                        <img
                          src={`${media.url}?t=${Date.now()}`}
                          alt={media.name}
                          className="w-full h-full object-cover"
                          crossOrigin="anonymous"
                          onLoad={() => handleImageLoad(media.mediaId)}
                          onError={(e) => handleImageError(media.mediaId, e)}
                        />
                      )
                    ) : isVideo(media) ? (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-100 to-blue-100">
                        <Video className="w-12 h-12 text-green-600" />
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                        <File className="w-12 h-12 text-gray-600" />
                      </div>
                    )}

                    {/* Media Type Badge */}
                    <div className={`absolute top-2 left-2 px-2 py-1 rounded-lg text-xs font-semibold ${getMediaTypeColor(media)}`}>
                      <div className="flex items-center space-x-1">
                        <span>
                          {media.type.startsWith('image/') || media.type === 'image' ? 'IMAGE' : 
                           media.type.startsWith('video/') || media.type === 'video' ? 'VIDEO' : 'FILE'}
                        </span>
                      </div>
                    </div>

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-green-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3">
                        <Eye className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    <h4 className="font-bold text-gray-800 group-hover:text-green-600 transition-colors mb-2 truncate">
                      {media.name}
                    </h4>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <span>{formatFileSize(media.size)}</span>
                        {media.duration && (
                          <span>{Math.floor(media.duration / 60)}:{(media.duration % 60).toString().padStart(2, '0')}</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {media.type}
                      </div>
                    </div>
                  </div>

                  {/* Selection button */}
                  <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="bg-green-500 text-white p-2 rounded-lg shadow-lg">
                      <Play className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            Templates support images (JPG, PNG, GIF, etc.) and videos (MP4, AVI, MOV, etc.)
          </p>
        </div>
      </div>
    </div>
  );
};

export default MediaPickerModal;
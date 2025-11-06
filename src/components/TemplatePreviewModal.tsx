import React from 'react';
import { X, Cast, Calendar, Grid, Eye, Play } from 'lucide-react';

interface SavedTemplate {
  id: string;
  name: string;
  type: string;
  images: { [key: number]: any };
  width: number;
  height: number;
  createdAt: string;
  thumbnail?: string;
}

interface TemplatePreviewModalProps {
  show: boolean;
  template: SavedTemplate | null;
  onClose: () => void;
  onCastTemplate: (template: SavedTemplate) => void;
  canCast: boolean;
  API_BASE: string;
}

const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  show,
  template,
  onClose,
  onCastTemplate,
  canCast,
  API_BASE
}) => {
  if (!show || !template) return null;

  const aspectRatio = template.width / template.height;
  const previewWidth = 400;
  const previewHeight = Math.round(previewWidth / aspectRatio);

  const getSlotStyle = (slotIndex: number) => {
    const baseStyle = "relative bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-300 rounded-lg overflow-hidden";
    
    if (template.type === 'split-horizontal') {
      return `${baseStyle} w-full flex-1 min-h-[120px]`;
    } else if (template.type === 'quad') {
      return `${baseStyle} w-full flex-1 min-h-[120px]`;
    } else if (template.type === 'fullscreen') {
      return `${baseStyle} w-full h-full min-h-[300px]`;
    }
    return baseStyle;
  };

  const getContainerStyle = () => {
    return {
      width: `${previewWidth}px`,
      height: `${previewHeight}px`,
      maxHeight: '500px',
      minHeight: '300px'
    };
  };

  const getContainerClass = () => {
    if (template.type === 'split-horizontal') {
      return 'flex flex-col gap-2';
    } else if (template.type === 'quad') {
      return 'grid grid-cols-2 gap-2 h-full';
    } else if (template.type === 'fullscreen') {
      return 'h-full';
    }
    return '';
  };

  const getSlotCount = () => {
    if (template.type === 'split-horizontal') return 2;
    if (template.type === 'quad') return 4;
    if (template.type === 'fullscreen') return 1;
    return 0;
  };

  const isVideo = (media: any) => {
    return media.type?.startsWith('video/') || 
           media.name?.toLowerCase().match(/\.(mp4|avi|mov|mkv|webm|flv)$/);
  };

  const renderSlot = (index: number) => {
    const media = template.images[index];
    
    return (
      <div key={index} className={getSlotStyle(index)}>
        {media ? (
          <>
            {/* Media Display */}
            {isVideo(media) ? (
              <video
                src={media.url}
                className="absolute inset-0 w-full h-full object-cover"
                muted
                loop
                playsInline
                crossOrigin="anonymous"
                onError={() => console.log('Video failed to load for slot:', index)}
              />
            ) : (
              <img
                src={media.url}
                alt={media.name}
                className="absolute inset-0 w-full h-full object-cover"
                crossOrigin="anonymous"
                onError={() => console.log('Image failed to load for slot:', index)}
              />
            )}

            {/* Media Type Indicator */}
            <div className="absolute top-2 left-2 px-2 py-1 bg-black/70 text-white text-xs font-semibold rounded-lg backdrop-blur-sm">
              {isVideo(media) ? (
                <div className="flex items-center space-x-1">
                  <Play className="w-3 h-3" />
                  <span>VIDEO</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1">
                  <Eye className="w-3 h-3" />
                  <span>IMAGE</span>
                </div>
              )}
            </div>

            {/* Media Name */}
            <div className="absolute bottom-2 left-2 right-2 px-2 py-1 bg-black/70 text-white text-xs font-semibold rounded-lg backdrop-blur-sm truncate">
              {media.name}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <div className="w-8 h-8 border-2 border-dashed border-gray-300 rounded"></div>
            <p className="text-xs mt-2">Empty Slot {index + 1}</p>
          </div>
        )}
      </div>
    );
  };

  const getTemplateTypeName = (type: string) => {
    switch (type) {
      case 'split-horizontal':
        return '2 Slots (Top/Bottom)';
      case 'quad':
        return '4 Slots Grid';
      case 'fullscreen':
        return 'Fullscreen';
      default:
        return 'Custom Template';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFilledSlots = () => {
    return Object.keys(template.images).length;
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl p-8 max-w-6xl max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 flex items-center space-x-3">
              <Eye className="w-7 h-7 text-blue-600" />
              <span>Template Preview</span>
            </h3>
            <p className="text-gray-600 mt-2">
              Preview of "{template.name}"
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Template Preview */}
          <div className="flex flex-col items-center">
            <div className="mb-4 text-center">
              <p className="text-sm font-semibold text-gray-600">
                Preview: {template.width} × {template.height}px
              </p>
              <p className="text-xs text-gray-500">
                Aspect Ratio: {(template.width/template.height).toFixed(2)}:1
              </p>
            </div>
            
            <div 
              className={`bg-white border-2 border-gray-300 rounded-lg p-3 shadow-lg ${getContainerClass()}`}
              style={getContainerStyle()}
            >
              {Array.from({ length: getSlotCount() }).map((_, index) => renderSlot(index))}
            </div>
          </div>

          {/* Template Information */}
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-xl p-6">
              <h4 className="text-lg font-bold text-gray-800 mb-4">Template Information</h4>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 flex items-center space-x-2">
                    <Grid className="w-4 h-4" />
                    <span>Template Type:</span>
                  </span>
                  <span className="font-semibold text-gray-800">
                    {getTemplateTypeName(template.type)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600 flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>Created:</span>
                  </span>
                  <span className="font-semibold text-gray-800">
                    {formatDate(template.createdAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Dimensions:</span>
                  <span className="font-semibold text-gray-800">
                    {template.width} × {template.height}px
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Slots Filled:</span>
                  <span className="font-semibold text-gray-800">
                    {getFilledSlots()}/{getSlotCount()}
                  </span>
                </div>
              </div>
            </div>

            {/* Media List */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h4 className="text-lg font-bold text-gray-800 mb-4">Media Files</h4>
              
              {Object.keys(template.images).length === 0 ? (
                <p className="text-gray-500 text-center py-4">No media files in this template</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(template.images).map(([slotIndex, media]) => (
                    <div key={slotIndex} className="flex items-center space-x-3 p-3 bg-white rounded-lg border">
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                        {isVideo(media) ? (
                          <Play className="w-6 h-6 text-gray-600" />
                        ) : (
                          <img 
                            src={media.url} 
                            alt={media.name}
                            className="w-full h-full object-cover"
                            crossOrigin="anonymous"
                            onError={(e) => {
                              const target = e.target as HTMLElement;
                              target.style.display = 'none';
                            }}
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 truncate">
                          Slot {parseInt(slotIndex) + 1}: {media.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {isVideo(media) ? 'Video' : 'Image'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex space-x-4">
              <button
                onClick={() => onCastTemplate(template)}
                disabled={!canCast}
                className={`flex-1 py-3 px-6 rounded-xl font-bold transition-all duration-300 flex items-center justify-center space-x-2 ${
                  canCast
                    ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700 transform hover:scale-105'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <Cast className="w-5 h-5" />
                <span>Cast Template</span>
              </button>
              
              <button
                onClick={onClose}
                className="px-6 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-all duration-300 font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplatePreviewModal;
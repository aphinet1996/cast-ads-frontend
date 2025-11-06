// import React from 'react';
// import { Upload, Search, X, Eye } from 'lucide-react';

// interface Media {
//   mediaId: string;
//   name: string;
//   url: string;
// }

// interface TemplatePreviewProps {
//   type: string;
//   images: { [key: number]: Media };
//   width?: number;
//   height?: number;
//   onSelectImageForSlot: (slotIndex: number) => void;
//   onClearSlot: (slotIndex: number) => void;
//   API_BASE: string;
// }

// const TemplatePreview: React.FC<TemplatePreviewProps> = ({ 
//   type, 
//   images, 
//   width = 360, 
//   height = 640,
//   onSelectImageForSlot,
//   onClearSlot,
//   API_BASE
// }) => {
//   const aspectRatio = width / height;
//   const previewWidth = 300; // Fixed preview width
//   const previewHeight = Math.round(previewWidth / aspectRatio); // Calculate height to maintain aspect ratio

//   const getSlotStyle = (slotIndex: number) => {
//     const baseStyle = "relative bg-gradient-to-br from-gray-100 to-gray-200 border-2 border-dashed border-gray-300 rounded-xl overflow-hidden transition-all duration-300 hover:border-blue-400 hover:shadow-lg cursor-pointer group";

//     if (type === 'split-horizontal') {
//       return `${baseStyle} w-full flex-1`;
//     } else if (type === 'quad') {
//       return `${baseStyle} w-full flex-1`;
//     } else if (type === 'fullscreen') {
//       return `${baseStyle} w-full h-full`;
//     }
//     return baseStyle;
//   };

//   const getContainerStyle = () => {
//     return {
//       width: `${previewWidth}px`,
//       height: `${previewHeight}px`,
//       maxHeight: '600px'
//     };
//   };

//   const getContainerClass = () => {
//     if (type === 'split-horizontal') {
//       return 'flex flex-col gap-2';
//     } else if (type === 'quad') {
//       return 'grid grid-cols-2 gap-2 h-full';
//     } else if (type === 'fullscreen') {
//       return 'h-full';
//     }
//     return '';
//   };

//   const getSlotCount = () => {
//     if (type === 'split-horizontal') return 2;
//     if (type === 'quad') return 4;
//     if (type === 'fullscreen') return 1;
//     return 0;
//   };

//   const renderSlot = (index: number) => (
//     <div key={index} className={getSlotStyle(index)}>
//       {images[index] ? (
//         <>
//           <img
//             src={`${API_BASE}/api/media/${images[index].mediaId}/file`}
//             alt={images[index].name}
//             className="absolute inset-0 w-full h-full object-cover"
//             crossOrigin="anonymous"
//             onLoad={() => console.log('Image loaded successfully for slot:', index)}
//             onError={(e) => {
//               console.log('Image failed to load for slot:', index, 'trying fallback URL');
//               const target = e.target as HTMLImageElement;
//               target.src = images[index].url;
//               target.onerror = () => {
//                 console.log('Both image URLs failed for slot:', index);
//                 target.style.display = 'none';
//                 const fallback = target.nextSibling as HTMLElement;
//                 if (fallback) fallback.style.display = 'flex';
//               };
//             }}
//           />
//           <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
//             <Eye className="w-12 h-12 text-gray-400" />
//           </div>
//           <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
//             <div className="flex space-x-2">
//               <button
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   onSelectImageForSlot(index);
//                 }}
//                 className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
//               >
//                 <Search className="w-4 h-4" />
//               </button>
//               <button
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   onClearSlot(index);
//                 }}
//                 className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
//               >
//                 <X className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//         </>
//       ) : (
//         <div 
//           className="flex flex-col items-center justify-center h-full text-gray-500 group-hover:text-blue-500 transition-colors"
//           onClick={() => onSelectImageForSlot(index)}
//         >
//           <Upload className="w-8 h-8 mb-1" />
//           <p className="font-semibold text-sm">Add Image</p>
//           <p className="text-xs">Slot {index + 1}</p>
//         </div>
//       )}
//     </div>
//   );

//   return (
//     <div className="flex flex-col items-center">
//       <div className="mb-4 text-center">
//         <p className="text-sm font-semibold text-gray-600">
//           Preview: {width} × {height}px (Portrait)
//         </p>
//         <p className="text-xs text-gray-500">
//           Aspect Ratio: {(width/height).toFixed(2)}:1
//         </p>
//       </div>

//       <div 
//         className={`bg-white border-2 border-gray-300 rounded-lg p-2 shadow-lg ${getContainerClass()}`}
//         style={getContainerStyle()}
//       >
//         {Array.from({ length: getSlotCount() }).map((_, index) => renderSlot(index))}
//       </div>
//     </div>
//   );
// };

// export default TemplatePreview;

import React from 'react';
import { Upload, Search, X, Eye, Play, Cast } from 'lucide-react';

interface Media {
  mediaId: string;
  name: string;
  url: string;
  type: string;
}

interface TemplatePreviewProps {
  type: string;
  images: { [key: number]: Media };
  width?: number;
  height?: number;
  onSelectImageForSlot: (slotIndex: number) => void;
  onClearSlot: (slotIndex: number) => void;
  onCastTemplate?: () => void;
  onCastMedia?: (media: Media) => void;
  API_BASE: string;
  canCast?: boolean;
}

const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  type,
  images,
  width = 360,
  height = 640,
  onSelectImageForSlot,
  onClearSlot,
  onCastTemplate,
  onCastMedia,
  API_BASE,
  canCast = false
}) => {
  const aspectRatio = width / height;
  const previewWidth = 350; // Slightly larger for better visibility
  const previewHeight = Math.round(previewWidth / aspectRatio);

  const getSlotStyle = (slotIndex: number) => {
    const baseStyle = "relative bg-gradient-to-br from-gray-100 to-gray-200 border-2 border-dashed border-gray-300 rounded-xl overflow-hidden transition-all duration-300 hover:border-blue-400 hover:shadow-lg cursor-pointer group";

    if (type === 'split-horizontal') {
      return `${baseStyle} w-full flex-1 min-h-[120px]`;
    } else if (type === 'triple') {
      return `${baseStyle} w-full flex-1 min-h-[120px]`;
    } else if (type === 'quad') {
      return `${baseStyle} w-full flex-1 min-h-[120px]`;
    } else if (type === 'fullscreen') {
      return `${baseStyle} w-full h-full min-h-[300px]`;
    }
    return baseStyle;
  };

  const getContainerStyle = () => {
    return {
      width: `${previewWidth}px`,
      height: `${previewHeight}px`,
      maxHeight: '600px',
      minHeight: '300px'
    };
  };

  const getContainerClass = () => {
    if (type === 'split-horizontal') {
      return 'flex flex-col gap-3';
    } else if (type === 'triple') {
      return 'flex flex-col gap-3';
    } else if (type === 'quad') {
      return 'grid grid-cols-2 gap-3 h-full';
    } else if (type === 'fullscreen') {
      return 'h-full';
    }
    return '';
  };

  const getSlotCount = () => {
    if (type === 'split-horizontal') return 2;
    if (type === 'triple') return 3;
    if (type === 'quad') return 4;
    if (type === 'fullscreen') return 1;
    return 0;
  };

  const isVideo = (media: Media) => {
    return media.type.startsWith('video/') ||
      media.name.toLowerCase().match(/\.(mp4|avi|mov|mkv|webm|flv)$/);
  };

  const renderSlot = (index: number) => (
    <div key={index} className={getSlotStyle(index)}>
      {images[index] ? (
        <>
          {/* Media Display */}
          {isVideo(images[index]) ? (
            <>
              <video
                src={`${images[index].url}`}
                className="absolute inset-0 w-full h-full object-cover"
                muted
                loop
                playsInline
                crossOrigin="anonymous"
                onError={(e) => {
                  // console.log('Video failed to load for slot:', index);
                  const target = e.target as HTMLVideoElement;
                  target.style.display = 'none';
                  const fallback = target.nextSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              {/* Video Fallback */}
              <div
                className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center"
                style={{ display: 'none' }}
              >
                <Play className="w-12 h-12 text-green-600" />
              </div>
            </>
          ) : (
            <>
              <img
                // src={`${API_BASE}/media/${images[index].mediaId}`}
                src={`${images[index].url}`}
                alt={images[index].name}
                className="absolute inset-0 w-full h-full object-cover"
                crossOrigin="anonymous"
                // onLoad={() => console.log('Image loaded successfully for slot:', index)}
                onError={(e) => {
                  // console.log('Image failed to load for slot:', index);
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              {/* Image Fallback */}
              <div
                className="absolute inset-0 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center"
                style={{ display: 'none' }}
              >
                <Eye className="w-12 h-12 text-gray-400" />
              </div>
            </>
          )}

          {/* Fallback Display */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center"
            style={{ display: 'none' }}
          >
            {isVideo(images[index]) ? (
              <Play className="w-12 h-12 text-gray-400" />
            ) : (
              <Eye className="w-12 h-12 text-gray-400" />
            )}
          </div>

          {/* Media Type Indicator */}
          <div className="absolute top-2 left-2 px-2 py-1 bg-black/70 text-white text-xs font-semibold rounded-lg backdrop-blur-sm">
            {isVideo(images[index]) ? (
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
            {images[index].name}
          </div>

          {/* Hover Controls */}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <div className="flex space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectImageForSlot(index);
                }}
                className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                title="Change media"
              >
                <Search className="w-4 h-4" />
              </button>
              {onCastMedia && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCastMedia(images[index]);
                  }}
                  className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  title="Cast this media"
                >
                  <Cast className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClearSlot(index);
                }}
                className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                title="Remove media"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div
          className="flex flex-col items-center justify-center h-full text-gray-500 group-hover:text-blue-500 transition-colors p-4"
          onClick={() => onSelectImageForSlot(index)}
        >
          <Upload className="w-8 h-8 mb-2" />
          <p className="font-semibold text-sm text-center">Add Media</p>
          <p className="text-xs text-center">Image or Video</p>
          <p className="text-xs text-gray-400 text-center mt-1">Slot {index + 1}</p>
        </div>
      )}
    </div>
  );

  const isTemplateReady = () => {
    const requiredSlots = getSlotCount();
    const filledSlots = Object.keys(images).length;
    return filledSlots > 0 && filledSlots <= requiredSlots;
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 text-center">
        <p className="text-sm font-semibold text-gray-600">
          Preview: {width} × {height}px {width > height ? '(Landscape)' : '(Portrait)'}
        </p>
        <p className="text-xs text-gray-500">
          Aspect Ratio: {(width / height).toFixed(2)}:1
        </p>
      </div>

      <div
        className={`bg-white border-2 border-gray-300 rounded-lg p-3 shadow-lg ${getContainerClass()}`}
        style={getContainerStyle()}
      >
        {Array.from({ length: getSlotCount() }).map((_, index) => renderSlot(index))}
      </div>

      {/* Cast Template Button */}
      {canCast && isTemplateReady() && onCastTemplate && (
        <div className="mt-6 w-full max-w-sm">
          <button
            onClick={onCastTemplate}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-green-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 font-bold shadow-lg flex items-center justify-center space-x-2"
          >
            <Cast className="w-5 h-5" />
            <span>Cast Template</span>
          </button>
          <p className="text-xs text-gray-500 text-center mt-2">
            Cast this template to selected device
          </p>
        </div>
      )}

      {/* Template Status */}
      <div className="mt-4 text-center">
        <div className="flex items-center justify-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isTemplateReady() ? 'bg-green-500' : 'bg-gray-300'}`}></div>
          <span className="text-xs font-semibold text-gray-600">
            {Object.keys(images).length} of {getSlotCount()} slots filled
          </span>
        </div>
      </div>
    </div>
  );
};

export default TemplatePreview;
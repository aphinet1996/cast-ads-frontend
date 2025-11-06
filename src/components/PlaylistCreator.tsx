// import React, { useState } from 'react';
// import { Play, Plus, Trash2, Clock, Video, Image as ImageIcon, GripVertical, Save, Sparkles } from 'lucide-react';

// interface Media {
//     mediaId: string;
//     name: string;
//     type: string;
//     url: string;
// }

// interface PlaylistItem {
//     mediaId: string;
//     name: string;
//     url: string;
//     type: string;
//     duration: number;
//     transition: 'fade' | 'slide' | 'none';
// }

// interface PlaylistCreatorProps {
//     mediaLibrary: Media[];
//     onSavePlaylist: (playlist: {
//         name: string;
//         items: PlaylistItem[];
//         loop: boolean;
//     }) => void;
//     loading: boolean;
// }

// const PlaylistCreator: React.FC<PlaylistCreatorProps> = ({
//     mediaLibrary,
//     onSavePlaylist,
//     loading
// }) => {
//     const [playlistName, setPlaylistName] = useState('');
//     const [items, setItems] = useState<PlaylistItem[]>([]);
//     const [loop, setLoop] = useState(true);
//     const [showMediaPicker, setShowMediaPicker] = useState(false);
//     const [defaultDuration, setDefaultDuration] = useState(5);

//     const addItem = (media: Media) => {
//         const newItem = {
//             mediaId: media.mediaId,
//             name: media.name,
//             url: media.url,
//             type: media.type,
//             duration: defaultDuration,
//             transition: 'fade' as const
//         };

//         console.log('Adding item to slideshow:', newItem);
//         setItems([...items, newItem]);
//         setShowMediaPicker(false);
//     };

//     const isVideo = (type: string) => type.startsWith('video/') || type === 'video';
//     const isImage = (type: string) => type.startsWith('image/') || type === 'image';

//     const getSupportedMedia = () => {
//         return mediaLibrary.filter(media =>
//             isVideo(media.type) || isImage(media.type)
//         );
//     };

//     const getMediaIcon = (media: Media) => {
//         if (isVideo(media.type)) {
//             return <Video className="w-12 h-12 text-green-600" />;
//         } else if (isImage(media.type)) {
//             return <ImageIcon className="w-12 h-12 text-blue-600" />;
//         }
//         return <ImageIcon className="w-12 h-12 text-gray-600" />;
//     };

//     const removeItem = (index: number) => {
//         setItems(items.filter((_, i) => i !== index));
//     };

//     const updateItemDuration = (index: number, duration: number) => {
//         const newItems = [...items];
//         newItems[index].duration = duration;
//         setItems(newItems);
//     };

//     const updateItemTransition = (index: number, transition: 'fade' | 'slide' | 'none') => {
//         const newItems = [...items];
//         newItems[index].transition = transition;
//         setItems(newItems);
//     };

//     const moveItem = (index: number, direction: 'up' | 'down') => {
//         if (
//             (direction === 'up' && index === 0) ||
//             (direction === 'down' && index === items.length - 1)
//         ) return;

//         const newItems = [...items];
//         const targetIndex = direction === 'up' ? index - 1 : index + 1;
//         [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
//         setItems(newItems);
//     };

//     const totalDuration = items.reduce((sum, item) => sum + item.duration, 0);

//     const handleSave = () => {
//         if (!playlistName.trim() || items.length === 0) return;

//         onSavePlaylist({
//             name: playlistName.trim(),
//             items: items.map(item => ({
//                 mediaId: item.mediaId,
//                 duration: item.duration,
//                 transition: item.transition
//             })) as PlaylistItem[],
//             loop
//         });
//     };

//     // const isVideo = (type: string) => type.startsWith('video/');

//     return (
//         <div className="space-y-8">
//             {/* Header */}
//             <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
//                 <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-600/5"></div>
//                 <div className="relative p-8 z-10">
//                     <div className="flex items-center justify-between mb-6">
//                         <h3 className="text-2xl font-black text-gray-800 flex items-center space-x-3">
//                             <Play className="w-8 h-8 text-purple-600" />
//                             <span>Slide Creator</span>
//                         </h3>
//                         <div className="flex items-center space-x-4">
//                             <input
//                                 type="text"
//                                 placeholder="Slide name..."
//                                 value={playlistName}
//                                 onChange={(e) => setPlaylistName(e.target.value)}
//                                 className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-semibold w-64"
//                             />
//                             <button
//                                 onClick={handleSave}
//                                 disabled={!playlistName.trim() || items.length === 0 || loading}
//                                 className={`px-6 py-2 rounded-xl transition-all duration-300 font-bold shadow-lg flex items-center space-x-2 ${playlistName.trim() && items.length > 0 && !loading
//                                     ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 transform hover:scale-105'
//                                     : 'bg-gray-200 text-gray-400 cursor-not-allowed'
//                                     }`}
//                             >
//                                 <Save className="w-4 h-4" />
//                                 <span>{loading ? 'Saving...' : 'Save Slide'}</span>
//                             </button>
//                         </div>
//                     </div>

//                     {/* Settings */}
//                     <div className="grid grid-cols-2 gap-6 bg-gray-50 rounded-xl p-6">
//                         <div>
//                             <label className="block text-sm font-semibold text-gray-700 mb-2">
//                                 Default Duration (seconds)
//                             </label>
//                             <input
//                                 type="number"
//                                 value={defaultDuration}
//                                 onChange={(e) => setDefaultDuration(parseInt(e.target.value) || 5)}
//                                 className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-semibold"
//                                 min="1"
//                                 max="300"
//                             />
//                             <p className="text-xs text-gray-500 mt-1">
//                                 Duration for each item (images and videos)
//                             </p>
//                         </div>

//                         <div className="flex items-center">
//                             <label className="flex items-center space-x-3 cursor-pointer">
//                                 <input
//                                     type="checkbox"
//                                     checked={loop}
//                                     onChange={(e) => setLoop(e.target.checked)}
//                                     className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
//                                 />
//                                 <span className="text-sm font-semibold text-gray-700">
//                                     Loop slideshow continuously
//                                 </span>
//                             </label>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//             {/* new note */}
//             <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
//                 <div className="flex items-start space-x-3">
//                     <div className="p-1 bg-blue-100 rounded-full">
//                         <Sparkles className="w-4 h-4 text-blue-600" />
//                     </div>
//                     <div>
//                         <p className="text-blue-800 font-semibold text-sm">
//                             Slideshow supports both Images and Videos
//                         </p>
//                         <p className="text-blue-700 text-sm">
//                             Videos will play for their full duration or the specified time, whichever is shorter.
//                         </p>
//                     </div>
//                 </div>
//             </div>

//             {/* Playlist Items with Video Support */}
//             <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
//                 <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5"></div>
//                 <div className="relative p-8 z-10">
//                     <div className="flex items-center justify-between mb-6">
//                         <div>
//                             <h4 className="text-xl font-bold text-gray-800">
//                                 Playlist Items ({items.length})
//                             </h4>
//                             {items.length > 0 && (
//                                 <p className="text-sm text-gray-600 mt-1 flex items-center space-x-2">
//                                     <Clock className="w-4 h-4" />
//                                     <span>Total duration: {Math.floor(totalDuration / 60)}m {totalDuration % 60}s</span>
//                                     <span className="ml-4">
//                                         ({items.filter(i => isImage(i.type)).length} images, {items.filter(i => isVideo(i.type)).length} videos)
//                                     </span>
//                                 </p>
//                             )}
//                         </div>
//                         <button
//                             onClick={() => setShowMediaPicker(true)}
//                             className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 font-bold shadow-lg flex items-center space-x-2"
//                         >
//                             <Plus className="w-5 h-5" />
//                             <span>Add Media</span>
//                         </button>
//                     </div>

//                     {items.length === 0 ? (
//                         <div className="text-center py-12">
//                             <Play className="w-16 h-16 text-gray-300 mx-auto mb-4" />
//                             <p className="text-gray-500 font-semibold text-lg mb-2">No items in slideshow</p>
//                             <p className="text-gray-400">Add images and videos to create your slideshow</p>
//                         </div>
//                     ) : (
//                         <div className="space-y-3">
//                             {items.map((item, index) => (
//                                 <div
//                                     key={index}
//                                     className="flex items-center space-x-4 p-4 bg-white rounded-xl border-2 border-gray-200 hover:border-purple-300 transition-all"
//                                 >
//                                     {/* Move buttons */}
//                                     <div className="flex flex-col space-y-1">
//                                         <button
//                                             onClick={() => moveItem(index, 'up')}
//                                             disabled={index === 0}
//                                             className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
//                                         >
//                                             <GripVertical className="w-4 h-4 text-gray-400 rotate-90" />
//                                         </button>
//                                         <button
//                                             onClick={() => moveItem(index, 'down')}
//                                             disabled={index === items.length - 1}
//                                             className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
//                                         >
//                                             <GripVertical className="w-4 h-4 text-gray-400 rotate-90" />
//                                         </button>
//                                     </div>

//                                     {/* Order number */}
//                                     <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm">
//                                         {index + 1}
//                                     </div>

//                                     {/* Thumbnail with type indicator */}
//                                     <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
//                                         {isVideo(item.type) ? (
//                                             <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-100 to-blue-100">
//                                                 <Video className="w-8 h-8 text-green-600" />
//                                             </div>
//                                         ) : (
//                                             <img
//                                                 src={item.url}
//                                                 alt={item.name}
//                                                 className="w-full h-full object-cover"
//                                                 crossOrigin="anonymous"
//                                                 onError={(e) => {
//                                                     const target = e.target as HTMLImageElement;
//                                                     target.style.display = 'none';
//                                                 }}
//                                             />
//                                         )}

//                                         {/* Type badge */}
//                                         <div className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-xs font-bold ${isVideo(item.type)
//                                             ? 'bg-green-500 text-white'
//                                             : 'bg-blue-500 text-white'
//                                             }`}>
//                                             {isVideo(item.type) ? 'VID' : 'IMG'}
//                                         </div>
//                                     </div>

//                                     {/* Name and type */}
//                                     <div className="flex-1 min-w-0">
//                                         <p className="font-semibold text-gray-800 truncate">{item.name}</p>
//                                         <p className="text-sm text-gray-500">
//                                             {isVideo(item.type) ? 'Video' : 'Image'}
//                                         </p>
//                                     </div>

//                                     {/* Duration input */}
//                                     <div className="flex items-center space-x-2">
//                                         <Clock className="w-4 h-4 text-gray-400" />
//                                         <input
//                                             type="number"
//                                             value={item.duration}
//                                             onChange={(e) => updateItemDuration(index, parseInt(e.target.value) || 5)}
//                                             className="w-20 px-2 py-1 border border-gray-300 rounded-lg text-sm font-semibold text-center focus:ring-2 focus:ring-purple-500"
//                                             min="1"
//                                             max="300"
//                                         />
//                                         <span className="text-sm text-gray-600">sec</span>
//                                     </div>

//                                     {/* Transition */}
//                                     <select
//                                         value={item.transition}
//                                         onChange={(e) => updateItemTransition(index, e.target.value as any)}
//                                         className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-purple-500"
//                                     >
//                                         <option value="fade">Fade</option>
//                                         <option value="slide">Slide</option>
//                                         <option value="none">None</option>
//                                     </select>

//                                     {/* Delete */}
//                                     <button
//                                         onClick={() => removeItem(index)}
//                                         className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
//                                     >
//                                         <Trash2 className="w-4 h-4" />
//                                     </button>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>
//             </div>

//             {/* Media Picker Modal - แสดงทั้ง image และ video */}
//             {showMediaPicker && (
//                 <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
//                     <div className="bg-white rounded-2xl p-8 max-w-6xl max-h-[80vh] overflow-y-auto shadow-2xl">
//                         <div className="flex items-center justify-between mb-6">
//                             <div>
//                                 <h3 className="text-2xl font-bold text-gray-800">Select Media</h3>
//                                 <p className="text-sm text-gray-600 mt-1">
//                                     Choose images or videos for your slideshow
//                                 </p>
//                             </div>
//                             <button
//                                 onClick={() => setShowMediaPicker(false)}
//                                 className="p-2 rounded-xl bg-gray-200 hover:bg-gray-300 transition-colors text-2xl leading-none"
//                             >
//                                 ×
//                             </button>
//                         </div>

//                         {getSupportedMedia().length === 0 ? (
//                             <div className="text-center py-12">
//                                 <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
//                                 <p className="text-gray-500 font-semibold">No images or videos available</p>
//                                 <p className="text-gray-400 text-sm">Upload some media files first</p>
//                             </div>
//                         ) : (
//                             <div className="grid grid-cols-4 gap-4">
//                                 {getSupportedMedia().map((media) => (
//                                     <div
//                                         key={media.mediaId}
//                                         onClick={() => addItem(media)}
//                                         className="cursor-pointer group relative overflow-hidden rounded-xl bg-white shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 border border-gray-200 hover:border-purple-400"
//                                     >
//                                         <div className="aspect-video bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center relative">
//                                             {isVideo(media.type) ? (
//                                                 <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-100 to-blue-100">
//                                                     <Video className="w-12 h-12 text-green-600" />
//                                                 </div>
//                                             ) : (
//                                                 <img
//                                                     src={media.url}
//                                                     alt={media.name}
//                                                     className="w-full h-full object-cover"
//                                                     crossOrigin="anonymous"
//                                                     onError={(e) => {
//                                                         const target = e.target as HTMLImageElement;
//                                                         target.style.display = 'none';
//                                                     }}
//                                                 />
//                                             )}

//                                             {/* Type badge */}
//                                             <div className={`absolute top-2 left-2 px-2 py-1 rounded-lg text-xs font-bold ${isVideo(media.type)
//                                                     ? 'bg-green-500 text-white'
//                                                     : 'bg-blue-500 text-white'
//                                                 }`}>
//                                                 {isVideo(media.type) ? 'VIDEO' : 'IMAGE'}
//                                             </div>
//                                         </div>
//                                         <div className="p-3">
//                                             <p className="font-semibold text-sm truncate">{media.name}</p>
//                                             <p className="text-xs text-gray-500">
//                                                 {isVideo(media.type) ? 'Video file' : 'Image file'}
//                                             </p>
//                                         </div>
//                                     </div>
//                                 ))}
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             )}

//         </div>
//     );
// };

// export default PlaylistCreator;

import React, { useState } from 'react';
import { Play, Plus, Trash2, Clock, Video, Image as ImageIcon, GripVertical, Save, Sparkles } from 'lucide-react';
import MediaPickerModal from './MediaPickerModal';  // เพิ่ม import สำหรับ MediaPickerModal

interface Media {
    mediaId: string;
    name: string;
    type: string;
    url: string;
    size: number;  // เปลี่ยนเป็น required เพื่อ match กับ MediaPickerModal
    duration?: number;  // เพิ่ม optional
}

interface PlaylistItem {
    mediaId: string;
    name: string;
    url: string;
    type: string;
    duration: number;
    transition: 'fade' | 'slide' | 'none';
}

interface PlaylistCreatorProps {
    mediaLibrary: Media[];
    onSavePlaylist: (playlist: {
        name: string;
        items: PlaylistItem[];
        loop: boolean;
    }) => void;
    loading: boolean;
    formatFileSize: (bytes: number) => string;  // เพิ่ม props สำหรับ formatFileSize
}

const PlaylistCreator: React.FC<PlaylistCreatorProps> = ({
    mediaLibrary,
    onSavePlaylist,
    loading,
    formatFileSize  // รับ props
}) => {
    const [playlistName, setPlaylistName] = useState('');
    const [items, setItems] = useState<PlaylistItem[]>([]);
    const [loop, setLoop] = useState(true);
    const [showMediaPicker, setShowMediaPicker] = useState(false);
    const [defaultDuration, setDefaultDuration] = useState(5);

    const addItem = (media: Media) => {
        const newItem = {
            mediaId: media.mediaId,
            name: media.name,
            url: media.url,
            type: media.type,
            duration: defaultDuration,
            transition: 'fade' as const
        };

        console.log('Adding item to slideshow:', newItem);
        setItems([...items, newItem]);
        setShowMediaPicker(false);
    };

    const isVideo = (type: string) => type.startsWith('video/') || type === 'video';
    const isImage = (type: string) => type.startsWith('image/') || type === 'image';

    const getSupportedMedia = () => {
        return mediaLibrary.filter(media =>
            isVideo(media.type) || isImage(media.type)
        );
    };

    const getMediaIcon = (media: Media) => {
        if (isVideo(media.type)) {
            return <Video className="w-12 h-12 text-green-600" />;
        } else if (isImage(media.type)) {
            return <ImageIcon className="w-12 h-12 text-blue-600" />;
        }
        return <ImageIcon className="w-12 h-12 text-gray-600" />;
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItemDuration = (index: number, duration: number) => {
        const newItems = [...items];
        newItems[index].duration = duration;
        setItems(newItems);
    };

    const updateItemTransition = (index: number, transition: 'fade' | 'slide' | 'none') => {
        const newItems = [...items];
        newItems[index].transition = transition;
        setItems(newItems);
    };

    const moveItem = (index: number, direction: 'up' | 'down') => {
        if (
            (direction === 'up' && index === 0) ||
            (direction === 'down' && index === items.length - 1)
        ) return;

        const newItems = [...items];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
        setItems(newItems);
    };

    const totalDuration = items.reduce((sum, item) => sum + item.duration, 0);

    const handleSave = () => {
        if (!playlistName.trim() || items.length === 0) return;

        onSavePlaylist({
            name: playlistName.trim(),
            items: items.map(item => ({
                mediaId: item.mediaId,
                duration: item.duration,
                transition: item.transition
            })) as PlaylistItem[],
            loop
        });
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-600/5"></div>
                <div className="relative p-8 z-10">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-2xl font-black text-gray-800 flex items-center space-x-3">
                            <Play className="w-8 h-8 text-purple-600" />
                            <span>Slide Creator</span>
                        </h3>
                        <div className="flex items-center space-x-4">
                            <input
                                type="text"
                                placeholder="Slide name..."
                                value={playlistName}
                                onChange={(e) => setPlaylistName(e.target.value)}
                                className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-semibold w-64"
                            />
                            <button
                                onClick={handleSave}
                                disabled={!playlistName.trim() || items.length === 0 || loading}
                                className={`px-6 py-2 rounded-xl transition-all duration-300 font-bold shadow-lg flex items-center space-x-2 ${playlistName.trim() && items.length > 0 && !loading
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 transform hover:scale-105'
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    }`}
                            >
                                <Save className="w-4 h-4" />
                                <span>{loading ? 'Saving...' : 'Save Slide'}</span>
                            </button>
                        </div>
                    </div>

                    {/* Settings */}
                    <div className="grid grid-cols-2 gap-6 bg-gray-50 rounded-xl p-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Default Duration (seconds)
                            </label>
                            <input
                                type="number"
                                value={defaultDuration}
                                onChange={(e) => setDefaultDuration(parseInt(e.target.value) || 5)}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-semibold"
                                min="1"
                                max="300"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Duration for each item (images and videos)
                            </p>
                        </div>

                        <div className="flex items-center">
                            <label className="flex items-center space-x-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={loop}
                                    onChange={(e) => setLoop(e.target.checked)}
                                    className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                />
                                <span className="text-sm font-semibold text-gray-700">
                                    Loop slideshow continuously
                                </span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
            {/* new note */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                <div className="flex items-start space-x-3">
                    <div className="p-1 bg-blue-100 rounded-full">
                        <Sparkles className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-blue-800 font-semibold text-sm">
                            Slideshow supports both Images and Videos
                        </p>
                        <p className="text-blue-700 text-sm">
                            Videos will play for their full duration or the specified time, whichever is shorter.
                        </p>
                    </div>
                </div>
            </div>

            {/* Playlist Items with Video Support */}
            <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5"></div>
                <div className="relative p-8 z-10">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h4 className="text-xl font-bold text-gray-800">
                                Playlist Items ({items.length})
                            </h4>
                            {items.length > 0 && (
                                <p className="text-sm text-gray-600 mt-1 flex items-center space-x-2">
                                    <Clock className="w-4 h-4" />
                                    <span>Total duration: {Math.floor(totalDuration / 60)}m {totalDuration % 60}s</span>
                                    <span className="ml-4">
                                        ({items.filter(i => isImage(i.type)).length} images, {items.filter(i => isVideo(i.type)).length} videos)
                                    </span>
                                </p>
                            )}
                        </div>
                        <button
                            onClick={() => setShowMediaPicker(true)}
                            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 font-bold shadow-lg flex items-center space-x-2"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Add Media</span>
                        </button>
                    </div>

                    {items.length === 0 ? (
                        <div className="text-center py-12">
                            <Play className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 font-semibold text-lg mb-2">No items in slideshow</p>
                            <p className="text-gray-400">Add images and videos to create your slideshow</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {items.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex items-center space-x-4 p-4 bg-white rounded-xl border-2 border-gray-200 hover:border-purple-300 transition-all"
                                >
                                    {/* Move buttons */}
                                    <div className="flex flex-col space-y-1">
                                        <button
                                            onClick={() => moveItem(index, 'up')}
                                            disabled={index === 0}
                                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                                        >
                                            <GripVertical className="w-4 h-4 text-gray-400 rotate-90" />
                                        </button>
                                        <button
                                            onClick={() => moveItem(index, 'down')}
                                            disabled={index === items.length - 1}
                                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                                        >
                                            <GripVertical className="w-4 h-4 text-gray-400 rotate-90" />
                                        </button>
                                    </div>

                                    {/* Order number */}
                                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm">
                                        {index + 1}
                                    </div>

                                    {/* Thumbnail with type indicator */}
                                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                        {isVideo(item.type) ? (
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-100 to-blue-100">
                                                <Video className="w-8 h-8 text-green-600" />
                                            </div>
                                        ) : (
                                            <img
                                                src={item.url}
                                                alt={item.name}
                                                className="w-full h-full object-cover"
                                                crossOrigin="anonymous"
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.style.display = 'none';
                                                }}
                                            />
                                        )}

                                        {/* Type badge */}
                                        <div className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-xs font-bold ${isVideo(item.type)
                                            ? 'bg-green-500 text-white'
                                            : 'bg-blue-500 text-white'
                                            }`}>
                                            {isVideo(item.type) ? 'VID' : 'IMG'}
                                        </div>
                                    </div>

                                    {/* Name and type */}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-gray-800 truncate">{item.name}</p>
                                        <p className="text-sm text-gray-500">
                                            {isVideo(item.type) ? 'Video' : 'Image'}
                                        </p>
                                    </div>

                                    {/* Duration input */}
                                    <div className="flex items-center space-x-2">
                                        <Clock className="w-4 h-4 text-gray-400" />
                                        <input
                                            type="number"
                                            value={item.duration}
                                            onChange={(e) => updateItemDuration(index, parseInt(e.target.value) || 5)}
                                            className="w-20 px-2 py-1 border border-gray-300 rounded-lg text-sm font-semibold text-center focus:ring-2 focus:ring-purple-500"
                                            min="1"
                                            max="300"
                                        />
                                        <span className="text-sm text-gray-600">sec</span>
                                    </div>

                                    {/* Transition */}
                                    <select
                                        value={item.transition}
                                        onChange={(e) => updateItemTransition(index, e.target.value as any)}
                                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-purple-500"
                                    >
                                        <option value="fade">Fade</option>
                                        <option value="slide">Slide</option>
                                        <option value="none">None</option>
                                    </select>

                                    {/* Delete */}
                                    <button
                                        onClick={() => removeItem(index)}
                                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <MediaPickerModal
                show={showMediaPicker}
                currentSlot={null} 
                mediaLibrary={mediaLibrary}
                onClose={() => setShowMediaPicker(false)}
                onSelectMedia={addItem}
                formatFileSize={formatFileSize}
            />
        </div>
    );
};

export default PlaylistCreator;
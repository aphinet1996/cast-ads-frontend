import React from 'react';
import { Play, Cast, Trash2, Clock, List } from 'lucide-react';

interface PlaylistItem {
  mediaId: string;
  duration: number;
  transition: string;
}

interface Playlist {
  id: string;
  name: string;
  items: PlaylistItem[];
  loop: boolean;
  totalDuration: number;
  createdAt: string;
}

interface SavedPlaylistsProps {
  playlists: Playlist[];
  onCastPlaylist: (playlist: Playlist) => void;
  onDeletePlaylist: (playlistId: string) => void;
  canCast: boolean;
}

const SavedPlaylists: React.FC<SavedPlaylistsProps> = ({
  playlists,
  onCastPlaylist,
  onDeletePlaylist,
  canCast
}) => {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  if (playlists.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md p-12 text-center shadow-xl border border-white/20">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100"></div>
        <div className="relative z-10">
          <List className="w-20 h-20 text-gray-300 mx-auto mb-6" />
          <p className="text-xl font-bold text-gray-500 mb-2">No saved slide</p>
          <p className="text-gray-400">Create your first slide below</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-600/5"></div>
      <div className="relative p-8 z-10">
        <h3 className="text-2xl font-black text-gray-800 mb-6 flex items-center space-x-3">
          <List className="w-8 h-8 text-purple-600" />
          <span>Saved Slides ({playlists.length})</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {playlists.map((playlist) => (
            <div
              key={playlist.id}
              className="group relative overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105"
            >
              <div className="relative h-48 bg-gradient-to-br from-purple-100 to-pink-100 overflow-hidden flex items-center justify-center">
                <Play className="w-20 h-20 text-purple-400" />
                
                <div className="absolute top-4 left-4 px-3 py-1.5 bg-black/70 text-white text-xs font-bold rounded-lg backdrop-blur-sm">
                  {playlist.items.length} items
                </div>
                
                {playlist.loop && (
                  <div className="absolute top-4 right-4 px-2 py-1 bg-purple-500 text-white text-xs font-bold rounded-lg">
                    LOOP
                  </div>
                )}
              </div>

              <div className="p-6">
                <h4 className="font-bold text-lg text-gray-800 mb-2 truncate">
                  {playlist.name}
                </h4>
                
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>{formatDuration(playlist.totalDuration)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onCastPlaylist(playlist)}
                    disabled={!canCast}
                    className={`flex items-center justify-center space-x-2 py-2 px-4 rounded-xl transition-all duration-300 text-sm font-semibold ${
                      canCast 
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <Cast className="w-4 h-4" />
                    <span>Cast</span>
                  </button>
                  
                  <button
                    onClick={() => onDeletePlaylist(playlist.id)}
                    className="flex items-center justify-center space-x-2 py-2 px-4 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all duration-300 text-sm font-semibold"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SavedPlaylists;
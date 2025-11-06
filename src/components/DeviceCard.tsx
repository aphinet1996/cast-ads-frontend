import React, { useState, useEffect } from 'react';
import { Activity, CheckCircle, Cast, Play, Pause, Square, Volume2, Edit2, Check, X } from 'lucide-react';

interface Device {
  deviceId: string;
  deviceName: string;
  status: 'online' | 'offline' | 'busy';
  ipAddress: string;
  currentMedia?: {
    name: string;
    isPlaying?: boolean;
    volume?: number;
  };
}

interface DeviceCardProps {
  device: Device;
  selectedDevice: string;
  onSelectDevice: (deviceId: string) => void; // เก็บไว้ถ้าต้องการ select ในอนาคต แต่ไม่ใช้ใน UI
  onControlPlayback: (deviceId: string, action: string, value?: number) => void;
  onUpdateDeviceName?: (deviceId: string, newName: string) => void;
}

const DeviceCard: React.FC<DeviceCardProps> = ({
  device,
  selectedDevice,
  onControlPlayback,
  onUpdateDeviceName
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(device.deviceName);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // console.log(`[DeviceCard ${device.deviceId}] Prop Change - CurrentMedia:`,
    //   device.currentMedia ? `${device.currentMedia.name} (${device.currentMedia.isPlaying ? 'playing' : 'paused'})` : 'NO MEDIA'
    // );
  }, [device.currentMedia, device.deviceId]);  // Trigger เมื่อ currentMedia เปลี่ยน

  const handleSave = async () => {
    if (!editName.trim()) {
      alert('Device name cannot be empty');
      return;
    }

    if (editName === device.deviceName) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      if (onUpdateDeviceName) {
        await onUpdateDeviceName(device.deviceId, editName.trim());
      }
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update device name:', error);
      alert('Failed to update device name');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditName(device.deviceName);
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  // Custom tooltip component สำหรับชื่อ device และ media
  const CustomTooltip = ({ text, children }: { text: string; children: React.ReactNode }) => (
    <div className="relative inline-block group">
      {children}
      <div className="fixed z-[9999] bottom-0 left-0 right-0 pointer-events-none">
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-xl whitespace-pre-wrap max-w-xs opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[9999]">
          {text}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-gray-900"></div>
        </div>
      </div>
    </div>
  );

  // console.log(`[DeviceCard ${device.deviceId}] Render - CurrentMedia:`, device.currentMedia ? `${device.currentMedia.name} (playing: ${device.currentMedia.isPlaying})` : 'NO MEDIA');
  return (
    <div className={`group relative overflow-hidden rounded-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2 ${selectedDevice === device.deviceId
      ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-2xl shadow-blue-500/25'
      : 'bg-white hover:shadow-2xl shadow-lg'
      }`}>
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      {/* Glowing border effect */}
      {selectedDevice === device.deviceId && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-400 to-purple-600 opacity-75 blur-sm animate-pulse"></div>
      )}

      <div className="relative p-6 z-10">
        {/* Header with Device Name and Status */}
        <div className="mb-6">
          <div className="flex items-start justify-between mb-3">
            {isEditing ? (
              // Edit Mode (ไม่เปลี่ยนแปลง)
              <div className="flex-1 flex items-center space-x-2">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={handleKeyPress}
                  className={`flex-1 px-3 py-2 rounded-lg border-2 font-bold text-lg transition-all ${selectedDevice === device.deviceId
                    ? 'bg-white/20 border-white/50 text-white placeholder-white/60 focus:bg-white/30'
                    : 'bg-gray-50 border-gray-300 text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                    }`}
                  placeholder="Enter device name"
                  autoFocus
                  disabled={isSaving}
                  maxLength={100}
                />
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`p-2 rounded-lg transition-all duration-300 hover:scale-110 ${selectedDevice === device.deviceId
                    ? 'bg-white/20 text-white hover:bg-white/30'
                    : 'bg-green-100 text-green-600 hover:bg-green-200'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  title="Save"
                >
                  <Check className="w-5 h-5" />
                </button>
                <button
                  onClick={handleCancel}
                  disabled={isSaving}
                  className={`p-2 rounded-lg transition-all duration-300 hover:scale-110 ${selectedDevice === device.deviceId
                    ? 'bg-white/20 text-white hover:bg-white/30'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  title="Cancel"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              // Display Mode - ใช้ CustomTooltip สำหรับชื่อ device
              <div className="flex items-center justify-between w-full">
                {/* Status Indicator Dot + Device Name (รวมกันเป็น left side) */}
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {/* Status Indicator Dot */}
                  <div className="relative flex-shrink-0">
                    <div className={`w-3 h-3 rounded-full transition-all duration-300 ${device.status === 'online' ? 'bg-emerald-400 shadow-lg shadow-emerald-400/50' :
                      device.status === 'busy' ? 'bg-amber-400 shadow-lg shadow-amber-400/50' :
                        'bg-red-400 shadow-lg shadow-red-400/50'
                      }`}></div>
                    {device.status === 'online' && (
                      <div className="absolute inset-0 w-3 h-3 rounded-full bg-emerald-400 animate-ping opacity-75"></div>
                    )}
                  </div>

                  {/* Device Name - ใช้ CustomTooltip */}
                  <CustomTooltip text={device.deviceName || 'Unnamed Device'}>
                    <h3
                      className={`font-bold text-lg truncate transition-colors cursor-default ${selectedDevice === device.deviceId ? 'text-white' : 'text-gray-800'
                        }`}
                    >
                      {device.deviceName || 'Unnamed Device'}
                    </h3>
                  </CustomTooltip>
                </div>

                {/* Edit Button */}
                <button
                  onClick={() => setIsEditing(true)}
                  className={`p-2 rounded-lg transition-all duration-300 hover:scale-110 flex-shrink-0 ${selectedDevice === device.deviceId
                    ? 'bg-white/20 text-white hover:bg-white/30'
                    : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                    }`}
                  title="Edit device name"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Device Info */}
          <div className={`text-xs space-y-1 ${selectedDevice === device.deviceId ? 'text-white/80' : 'text-gray-500'
            }`}>
            <div className="flex items-center space-x-2">
              <Activity className="w-3 h-3" />
              <span>ID: {device.deviceId}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Activity className="w-3 h-3" />
              <span>IP: {device.ipAddress}</span>
            </div>
          </div>
        </div>

        {/* Player Controls - แสดงเฉพาะเมื่อมี currentMedia (รวม Stop) / ลบ Select button */}
        {device.currentMedia ? (
          // Show Player Controls when media is playing
          <div className="space-y-3">
            <div className={`p-4 rounded-xl border-2 transition-all ${selectedDevice === device.deviceId
              ? 'bg-white/20 backdrop-blur-sm border-white/30'
              : 'bg-blue-50 border-blue-200'
              }`}>
              <div className="mt-1 p-4 bg-white/20 backdrop-blur-sm rounded-xl border border-white/30">
                {/* <div className="mb-3">
                  <h4 className={`font-semibold text-sm ${selectedDevice === device.deviceId ? 'text-white' : 'text-gray-800'
                    }`}>
                    Now Playing
                  </h4>
                  <p className={`text-xs truncate ${selectedDevice === device.deviceId ? 'text-white/80' : 'text-gray-600'
                    }`}>
                    {device.currentMedia.name}
                  </p>
                </div> */}

                <div className="flex items-center justify-between space-x-3">
                <div className="mb-3">
                  <h4 className={`font-semibold text-sm ${selectedDevice === device.deviceId ? 'text-white' : 'text-gray-800'
                    }`}>
                    Now Playing
                  </h4>
                  <p className={`text-xs truncate ${selectedDevice === device.deviceId ? 'text-white/80' : 'text-gray-600'
                    }`}>
                    {device.currentMedia.name}
                  </p>
                </div>
                  {/* Volume Control */}
                  {/* <div className="flex items-center space-x-2 flex-1">
                    <Volume2 className={`w-4 h-4 ${selectedDevice === device.deviceId ? 'text-white' : 'text-gray-600'
                      }`} />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      defaultValue={device.currentMedia?.volume || 50}
                      onChange={(e) => onControlPlayback(device.deviceId, 'volume', parseInt(e.target.value))}
                      className="flex-1 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                    />
                  </div> */}

                  {/* Playback Controls */}
                  <div className="flex items-center space-x-2">
                    {/* <button
                      onClick={() => onControlPlayback(device.deviceId, device.currentMedia?.isPlaying ? 'pause' : 'play')}
                      className={`p-2 rounded-lg transition-all duration-300 hover:scale-110 ${selectedDevice === device.deviceId
                        ? 'bg-white/20 text-white hover:bg-white/30'
                        : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                        }`}
                    >
                      {device.currentMedia?.isPlaying ?
                        <Pause className="w-4 h-4" /> :
                        <Play className="w-4 h-4" />
                      }
                    </button> */}
                    <button
                      onClick={() => onControlPlayback(device.deviceId, 'stop')}
                      className={`p-2 rounded-lg transition-all duration-300 hover:scale-110 ${selectedDevice === device.deviceId
                        ? 'bg-white/20 text-white hover:bg-white/30'
                        : 'bg-red-100 text-red-600 hover:bg-red-200'
                        }`}
                    >
                      <Square className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          // No media: แสดง placeholder แทน Select button (เช่น "Ready to Cast" – ไม่มี action)
          <div className="text-center py-4">
            <Cast className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className={`text-sm font-medium ${selectedDevice === device.deviceId ? 'text-white/80' : 'text-gray-500'
              }`}>
              No Media Cast
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeviceCard;
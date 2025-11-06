import React, { useState } from 'react';
import { Activity, CheckCircle, Zap, Play, Pause, Square, Volume2, Check, X } from 'lucide-react';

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
  onSelectDevice: (deviceId: string) => void;
  onControlPlayback: (deviceId: string, action: string, value?: number) => void;
  onUpdateDeviceName?: (deviceId: string, newName: string) => void;
}

const DeviceCardDashboard: React.FC<DeviceCardProps> = ({
  device,
  selectedDevice,
  onSelectDevice,
  onControlPlayback,
  onUpdateDeviceName
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(device.deviceName);
  const [isSaving, setIsSaving] = useState(false);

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
            {(
              // Display Mode
              <div className="flex-1 flex items-center space-x-3">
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

                {/* Device Name */}
                <div className="flex-1 min-w-0">
                  <h3 className={`font-bold text-lg truncate transition-colors ${selectedDevice === device.deviceId ? 'text-white' : 'text-gray-800'
                    }`}>
                    {device.deviceName || 'Unnamed Device'}
                  </h3>
                </div>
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

        {/* Select Device Button */}
        {/* <button
          onClick={() => onSelectDevice(device.deviceId)}
          disabled={device.status === 'offline'}
          className={`w-full py-3 px-6 rounded-xl font-bold transition-all duration-300 transform ${device.status === 'online'
              ? selectedDevice === device.deviceId
                ? 'bg-white text-blue-600 hover:bg-gray-50 shadow-lg'
                : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            } ${device.status === 'online' ? 'hover:scale-105' : ''}`}
        >
          {selectedDevice === device.deviceId ? (
            <span className="flex items-center justify-center space-x-2">
              <CheckCircle className="w-5 h-5" />
              <span>Selected</span>
            </span>
          ) : (
            <span className="flex items-center justify-center space-x-2">
              <Zap className="w-5 h-5" />
              <span>Select Device</span>
            </span>
          )}
        </button> */}

        {/* Player Controls - Show when device has currentMedia */}
        {device.currentMedia && (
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
        )}
      </div>
    </div>
  );
};

export default DeviceCardDashboard;
import React from 'react';
import { Cast, Monitor, Activity, X, Sparkles } from 'lucide-react';

interface Device {
  deviceId: string;
  deviceName: string;
  status: 'online' | 'offline' | 'busy';
  ipAddress: string;
  currentMedia?: {
    name: string;
    deviceName: string;
  };
}

interface Media {
  mediaId: string;
  name: string;
  type: string;
  size: number;
}

interface DevicePickerModalProps {
  show: boolean;
  selectedMedia: Media | null;
  devices: Device[];
  onClose: () => void;
  onCastToDevice: (mediaId: string, deviceId: string) => void;
  formatFileSize: (bytes: number) => string;
}

const DevicePickerModal: React.FC<DevicePickerModalProps> = ({
  show,
  selectedMedia,
  devices,
  onClose,
  onCastToDevice,
  formatFileSize
}) => {
  if (!show || !selectedMedia) return null;

  const availableDevices = devices.filter(device => device.status === 'online');

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl p-8 w-4xl max-h-[80vh] overflow-y-auto shadow-2xl border border-white/20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 flex items-center space-x-3">
              <Cast className="w-7 h-7 text-blue-600" />
              <span>Select Device to Cast</span>
            </h3>
            <p className="text-gray-600 mt-2">
              Cast "{selectedMedia.name}" to which device?
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {availableDevices.length === 0 ? (
          <div className="text-center py-12">
            <Monitor className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-semibold text-lg mb-2">No devices available</p>
            <p className="text-gray-400">Make sure devices are online and connected</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableDevices.map((device) => (
              <div
                key={device.deviceId}
                onClick={() => onCastToDevice(selectedMedia.mediaId, device.deviceId)}
                className="group relative overflow-hidden rounded-xl bg-white shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105 hover:border-blue-400"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <div className="w-4 h-4 bg-emerald-400 rounded-full shadow-lg shadow-emerald-400/50"></div>
                        <div className="absolute inset-0 w-4 h-4 rounded-full bg-emerald-400 animate-ping opacity-75"></div>
                      </div>
                      <h4 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                        {device.deviceName}
                      </h4>
                    </div>
                    {/* <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 group-hover:from-blue-100 group-hover:to-purple-100 transition-all">
                      <Monitor className="w-5 h-5 text-blue-600" />
                    </div> */}
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      {/* <Activity className="w-4 h-4" /> */}
                      <span>IP: {device.ipAddress}</span>
                    </div>
                    {/* <div className="flex items-center space-x-2">
                      <div className="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                        ONLINE
                      </div>
                    </div> */}
                    {device.currentMedia && (
                      <div className="text-sm font-medium text-blue-600">
                        ▶ Currently playing: {device.currentMedia.name}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-center py-2 px-4 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold transition-all duration-300 group-hover:from-blue-700 group-hover:to-purple-700">
                    <Cast className="w-4 h-4 mr-2" />
                    Cast Here
                  </div>
                </div>

                {/* Hover effect overlay */}
                <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <div className="flex items-start space-x-3">
            <div className="p-1 bg-blue-100 rounded-full">
              <Sparkles className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-blue-800 font-semibold text-sm">Media Info</p>
              <p className="text-blue-700 text-sm">
                {selectedMedia.name} • {formatFileSize(selectedMedia.size)} • {selectedMedia.type}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DevicePickerModal;
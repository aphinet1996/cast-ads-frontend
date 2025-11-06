import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Volume2, Monitor, Wifi, Upload, Grid, List, Search, Settings, Cast, BarChart3, Sparkles, Download, CheckCircle, X, Zap, Eye } from 'lucide-react';
import io from 'socket.io-client';

// Import components
import DeviceCard from './components/DeviceCard';
import MediaCard from './components/MediaCard';
import DevicePickerModal from './components/DevicePickerModal';
import NotificationBar from './components/NotificationBar';
import MediaPickerModal from './components/MediaPickerModal';
import TemplatePreview from './components/TemplatePreview';

const MediaCastingDashboard = () => {
  // State management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDevice, setSelectedDevice] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMedia, setCurrentMedia] = useState(null);
  const [volume, setVolume] = useState(50);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  // Template Creator states
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [templateImages, setTemplateImages] = useState({});
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [currentSlot, setCurrentSlot] = useState(null);
  const [templateName, setTemplateName] = useState('');
  const [templateWidth, setTemplateWidth] = useState(360);
  const [templateHeight, setTemplateHeight] = useState(640);

  // Device Picker Modal states
  const [showDevicePickerModal, setShowDevicePickerModal] = useState(false);
  const [selectedMediaForCast, setSelectedMediaForCast] = useState(null);
  const [showTemplateDevicePicker, setShowTemplateDevicePicker] = useState(false);

  // Data states
  const [devices, setDevices] = useState([]);
  const [mediaLibrary, setMediaLibrary] = useState([]);
  const [socket, setSocket] = useState(null);

  // Loading & error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  // API Configuration
  const API_BASE = 'http://141.98.17.189:3004';

  // Initialize socket connection
  useEffect(() => {
    const socketConnection = io(API_BASE);
    setSocket(socketConnection);

    socketConnection.on('devices:updated', (deviceList) => {
      setDevices(deviceList);
    });

    socketConnection.on('cast:success', (data) => {
      setSuccess(`Media cast successfully to device`);
      setTimeout(() => setSuccess(''), 3000);
      // Update the device state with currentMedia
      setDevices(prevDevices => prevDevices.map(device => 
        device.deviceId === data.deviceId 
          ? { 
              ...device, 
              currentMedia: {
                deviceName: device.name,
                name: data.mediaName,
                isPlaying: data.options.autoplay,
                volume: data.options.volume
              }
            } 
          : device
      ));
    });

    socketConnection.on('template:cast:success', (data) => {
      setSuccess(`Template cast successfully to device`);
      setTimeout(() => setSuccess(''), 3000);
      setShowTemplateDevicePicker(false);
    });

    socketConnection.on('error', (errorMsg) => {
      setError(errorMsg);
      setTimeout(() => setError(''), 5000);
    });

    return () => {
      socketConnection.close();
    };
  }, []);

  // Fetch devices from API
  const fetchDevices = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/devices`);
      const data = await response.json();

      if (data.success) {
        setDevices(data.data);
      } else {
        setError('Failed to fetch devices');
      }
    } catch (err) {
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  // Fetch media files from API
  const fetchMediaFiles = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/media`);
      const data = await response.json();

      if (data.success) {
        setMediaLibrary(data.data);
      } else {
        setError('Failed to fetch media files');
      }
    } catch (err) {
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchDevices();
    fetchMediaFiles();
  }, []);

  // Upload media file
  const uploadMediaFile = async (file) => {
    try {
      setLoading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append('media', file);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          setUploadProgress(progress);
        }
      });

      const response = await new Promise((resolve, reject) => {
        xhr.onload = () => resolve(xhr);
        xhr.onerror = () => reject(xhr);
        xhr.open('POST', `${API_BASE}/api/media/upload`);
        xhr.send(formData);
      });

      if (response.status === 200) {
        const data = JSON.parse(response.responseText);
        if (data.success) {
          setSuccess('File uploaded successfully!');
          fetchMediaFiles();
          setTimeout(() => setSuccess(''), 3000);
        }
      } else {
        setError('Upload failed');
      }
    } catch (err) {
      setError('Upload failed: ' + err.message);
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  // Cast media to device
  const castToDevice = async (mediaId, deviceId) => {
    try {
      setLoading(true);

      console.log('=== CAST DEBUG INFO ===');
      console.log('MediaId to cast:', mediaId);
      console.log('DeviceId:', deviceId);
      
      // Find media in library to get complete info
      const media = mediaLibrary.find(m => m.mediaId === mediaId);
      console.log('Media found in library:', media);
      
      // Also check in template images in case it's from template
      let templateMedia = null;
      Object.values(templateImages).forEach(img => {
        if (img.mediaId === mediaId) {
          templateMedia = img;
        }
      });
      console.log('Template media found:', templateMedia);
      
      const castBody = {
        deviceId: deviceId,
        mediaId: mediaId,
        options: {
          autoplay: true,
          volume: volume
        }
      };
      
      console.log('Cast request body:', JSON.stringify(castBody, null, 2));

      const response = await fetch(`${API_BASE}/api/cast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(castBody)
      });

      const data = await response.json();
      console.log('Cast response:', data);

      if (data.success) {
        const mediaInfo = media || templateMedia || { name: 'Unknown Media' };
        setCurrentMedia(mediaInfo);
        setIsPlaying(true);
        setSuccess('Media cast successfully!');
        setTimeout(() => setSuccess(''), 3000);
        setShowDevicePickerModal(false);
        setSelectedMediaForCast(null);
        
        // Update device state with currentMedia
        setDevices(prevDevices => prevDevices.map(device => 
          device.deviceId === deviceId 
            ? { 
                ...device, 
                currentMedia: {
                  deviceName: device.name,
                  name: mediaInfo.name,
                  isPlaying: true,
                  volume: volume
                }
              } 
            : device
        ));
      } else {
        console.error('Cast failed with response:', data);
        setError(data.error || 'Failed to cast media');
      }
    } catch (err) {
      console.error('Cast error:', err);
      setError('Failed to cast media: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cast template to device
  const castTemplateToDevice = async (deviceId) => {
    try {
      setLoading(true);

      const templateData = {
        name: templateName || 'Untitled Template',
        type: selectedTemplate,
        images: templateImages,
        width: templateWidth,
        height: templateHeight,
        createdAt: new Date().toISOString()
      };

      console.log('Casting template:', templateData); // Debug log
      console.log('Template images:', templateImages); // Debug log

      // Try template-specific endpoint first, fallback to regular cast if not available
      let response;
      
      try {
        response = await fetch(`${API_BASE}/api/cast/template`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            deviceId: deviceId,
            template: templateData,
            options: {
              autoplay: true,
              volume: volume
            }
          })
        });
      } catch (templateError) {
        console.log('Template endpoint failed, trying fallback...', templateError);
        
        // Fallback: Create a media object and cast as regular media
        const templateAsMedia = {
          mediaId: `template-${Date.now()}`,
          name: templateData.name,
          type: 'template',
          template: templateData
        };
        
        response = await fetch(`${API_BASE}/api/cast`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            deviceId: deviceId,
            mediaId: templateAsMedia.mediaId,
            template: templateData, // Send template data
            options: {
              autoplay: true,
              volume: volume
            }
          })
        });
      }

      const data = await response.json();
      console.log('Cast response:', data); // Debug log

      if (data.success) {
        setSuccess('Template cast successfully!');
        setTimeout(() => setSuccess(''), 3000);
        setShowTemplateDevicePicker(false);
        
        // Update device state
        setDevices(prevDevices => prevDevices.map(device => 
          device.deviceId === deviceId 
            ? { 
                ...device, 
                currentMedia: {
                  deviceName: device.name,
                  name: templateData.name,
                  isPlaying: true,
                  volume: volume
                }
              } 
            : device
        ));
      } else {
        console.error('Cast failed:', data);
        setError(data.error || 'Failed to cast template');
      }
    } catch (err) {
      console.error('Template casting error:', err);
      setError('Failed to cast template: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Open device picker modal
  const openDevicePicker = (media) => {
    setSelectedMediaForCast(media);
    setShowDevicePickerModal(true);
  };

  // Open device picker for template media
  const openTemplateMediaDevicePicker = (media) => {
    console.log('Template media to cast:', media); // Debug log
    if (!media || !media.mediaId) {
      setError('Media information is missing');
      return;
    }
    setSelectedMediaForCast(media);
    setShowDevicePickerModal(true);
  };

  // Open template device picker
  const openTemplateDevicePicker = () => {
    setShowTemplateDevicePicker(true);
  };

  // Control playback for a specific device
  const controlPlaybackForDevice = async (deviceId, action, value = null) => {
    try {
      const body = { action };
      if (value !== null) body.value = value;

      const response = await fetch(`${API_BASE}/api/cast/${deviceId}/control`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (data.success) {
        setDevices(prevDevices => prevDevices.map(device => 
          device.deviceId === deviceId 
            ? {
                ...device,
                currentMedia: device.currentMedia 
                  ? {
                      ...device.currentMedia,
                      isPlaying: action === 'play' ? true : action === 'pause' ? false : device.currentMedia.isPlaying,
                      volume: action === 'volume' ? value : device.currentMedia.volume
                    }
                  : device.currentMedia,
                status: action === 'stop' ? 'online' : device.status
              }
            : device
        ));

        if (deviceId === selectedDevice) {
          if (action === 'play') setIsPlaying(true);
          if (action === 'pause') setIsPlaying(false);
          if (action === 'stop') {
            setIsPlaying(false);
            setCurrentMedia(null);
            setDevices(prevDevices => prevDevices.map(device => 
              device.deviceId === deviceId 
                ? { ...device, currentMedia: null }
                : device
            ));
          }
          if (action === 'volume') setVolume(value);
        }
      } else {
        setError(data.error || 'Failed to control playback');
      }
    } catch (err) {
      setError('Failed to control playback: ' + err.message);
    }
  };

  // Delete media file
  const deleteMediaFile = async (mediaId) => {
    if (!confirm('Are you sure you want to delete this media file?')) return;

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/media/${mediaId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Media file deleted successfully!');
        fetchMediaFiles();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to delete media file');
      }
    } catch (err) {
      setError('Failed to delete media file: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Template functions
  const selectImageForSlot = (slotIndex) => {
    setCurrentSlot(slotIndex);
    setShowMediaPicker(true);
  };

  const assignImageToSlot = async (media) => {
    if (currentSlot !== null) {
      try {
        setLoading(true);
        
        console.log('=== ASSIGN MEDIA TO SLOT DEBUG ===');
        console.log('Current slot:', currentSlot);
        console.log('Selected media:', media);
        console.log('Media type:', media.type, 'MimeType:', media.mimeType);
        
        // Fetch media details to ensure we have complete information
        const response = await fetch(`${API_BASE}/api/media/${media.mediaId}`);
        const data = await response.json();
        
        console.log('API response:', data);
        
        if (data.success && data.data) {
          console.log('Media data fetched:', data.data);
          
          const mediaToStore = {
            ...data.data,
            mediaId: data.data.mediaId || media.mediaId, // Ensure mediaId is present
            type: data.data.type || media.type,
            mimeType: data.data.mimeType || media.mimeType, // Keep mimeType
            url: data.data.url || media.url
          };
          
          console.log('Final media to store in template:', mediaToStore);
          
          setTemplateImages(prev => {
            const newTemplate = {
              ...prev,
              [currentSlot]: mediaToStore
            };
            console.log('Updated template images:', newTemplate);
            return newTemplate;
          });
          
          setShowMediaPicker(false);
          setCurrentSlot(null);
          setSuccess('Media added to template successfully!');
          setTimeout(() => setSuccess(''), 3000);
        } else {
          console.error('Failed to fetch media details:', data);
          setError('Failed to fetch media details');
        }
      } catch (err) {
        console.error('Error assigning media to slot:', err);
        setError('Failed to fetch media details: ' + err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const clearSlot = (slotIndex) => {
    setTemplateImages(prev => {
      const newImages = { ...prev };
      delete newImages[slotIndex];
      return newImages;
    });
  };

  const resetTemplate = () => {
    setTemplateImages({});
    setTemplateName('');
    setSelectedTemplate('');
    // Reset to default dimensions based on template type
    if (selectedTemplate === 'fullscreen') {
      setTemplateWidth(2160);
      setTemplateHeight(3840);
    } else {
      setTemplateWidth(360);
      setTemplateHeight(640);
    }
  };

  const exportTemplate = () => {
    const templateData = {
      name: templateName || 'Untitled Template',
      type: selectedTemplate,
      images: templateImages,
      width: templateWidth,
      height: templateHeight,
      createdAt: new Date().toISOString()
    };
    
    console.log('Template Data:', templateData);
    setSuccess('Template exported successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  // Update template dimensions when template type changes
  useEffect(() => {
    if (selectedTemplate === 'fullscreen') {
      setTemplateWidth(2160);
      setTemplateHeight(3840);
    } else {
      setTemplateWidth(360);
      setTemplateHeight(640);
    }
  }, [selectedTemplate]);

  // Filter media based on search (support both images and videos)
  const filteredMedia = mediaLibrary.filter(media =>
    media.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format duration
  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      uploadMediaFile(file);
    }
  };

  // Clear notifications
  const clearNotifications = () => {
    setError('');
    setSuccess('');
  };

  // Close device picker modal
  const closeDevicePickerModal = () => {
    setShowDevicePickerModal(false);
    setSelectedMediaForCast(null);
  };

  // Close template device picker modal
  const closeTemplateDevicePickerModal = () => {
    setShowTemplateDevicePicker(false);
  };

  // Close media picker modal
  const closeMediaPickerModal = () => {
    setShowMediaPicker(false);
    setCurrentSlot(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Notification Bar */}
      <NotificationBar 
        error={error}
        success={success}
        onClear={clearNotifications}
      />

      {/* Header */}
      <header className="relative bg-white/80 backdrop-blur-md shadow-xl border-b border-white/20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="p-2">
                  <img
                    src="/LOGO.png"
                    alt="CURE CONNECT Logo"
                    className="w-16 h-16 object-contain"
                  />
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-black text-gray-800 mb-1">
                  Cast ADS
                </h1>
                <p className="text-gray-600 font-medium">
                  digital signage control center
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3 bg-white/50 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-gray-700">
                  {devices.filter(d => d.status === 'online').length} devices online
                </span>
              </div>
              <button
                onClick={() => { fetchDevices(); fetchMediaFiles(); }}
                className="p-3 rounded-xl bg-white/50 backdrop-blur-sm hover:bg-white/80 transition-all duration-300 transform hover:scale-110 border border-white/20"
              >
                <Settings className="w-6 h-6 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="relative bg-white/60 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex space-x-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'media', label: 'Media Library', icon: Play },
              { id: 'templates', label: 'Templates', icon: Grid },
              { id: 'devices', label: 'Devices', icon: Monitor }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-6 font-bold text-sm transition-all duration-300 relative ${activeTab === tab.id
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-40">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 flex items-center space-x-6 shadow-2xl border border-white/20">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>
              <div className="absolute inset-0 w-12 h-12 border-4 border-transparent rounded-full animate-ping border-t-purple-600"></div>
            </div>
            <div>
              <p className="font-bold text-gray-800">Processing...</p>
              {uploadProgress > 0 && (
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-600">
                    {Math.round(uploadProgress)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: 'Total Devices',
                  value: devices.length,
                  icon: Monitor,
                  color: 'from-blue-500 to-blue-600',
                  bgColor: 'from-blue-50 to-blue-100'
                },
                {
                  title: 'Online Devices',
                  value: devices.filter(d => d.status === 'online').length,
                  icon: Wifi,
                  color: 'from-emerald-500 to-emerald-600',
                  bgColor: 'from-emerald-50 to-emerald-100'
                },
                {
                  title: 'Media Files',
                  value: mediaLibrary.length,
                  icon: Play,
                  color: 'from-purple-500 to-purple-600',
                  bgColor: 'from-purple-50 to-purple-100'
                },
                {
                  title: 'Active Casts',
                  value: devices.filter(d => d.status === 'busy').length,
                  icon: Cast,
                  color: 'from-orange-500 to-orange-600',
                  bgColor: 'from-orange-50 to-orange-100'
                }
              ].map((stat, index) => (
                <div key={index} className="group relative overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105">
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgColor} opacity-50`}></div>
                  <div className="relative p-6 z-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-600 text-sm font-semibold mb-1">{stat.title}</p>
                        <p className="text-4xl font-black text-gray-800 group-hover:scale-110 transition-transform duration-300">
                          {stat.value}
                        </p>
                      </div>
                      <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <stat.icon className="w-8 h-8 text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Current Playback Control */}
            {currentMedia && selectedDevice && (
              <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-600/10"></div>
                <div className="relative p-8 z-10">
                  <h3 className="text-2xl font-black text-gray-800 mb-6 flex items-center space-x-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span>Now Playing</span>
                  </h3>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-6">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center">
                        <Play className="w-10 h-10 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-bold text-xl text-gray-800">{currentMedia.name}</p>
                        <p className="text-gray-600 font-medium">
                          casting to {devices.find(d => d.deviceId === selectedDevice)?.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-6">
                      <div className="flex items-center space-x-3 bg-white/50 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20">
                        <Volume2 className="w-6 h-6 text-gray-600" />
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={volume}
                          onChange={(e) => {
                            const newVolume = parseInt(e.target.value);
                            setVolume(newVolume);
                            controlPlaybackForDevice(selectedDevice, 'volume', newVolume);
                          }}
                          className="w-32 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                        />
                        <span className="text-sm font-bold text-gray-700 w-12">{volume}%</span>
                      </div>

                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => controlPlaybackForDevice(selectedDevice, isPlaying ? 'pause' : 'play')}
                          className="p-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-110 shadow-lg"
                        >
                          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                        </button>
                        <button
                          onClick={() => controlPlaybackForDevice(selectedDevice, 'stop')}
                          className="p-4 rounded-xl bg-gray-600 text-white hover:bg-gray-700 transition-all duration-300 transform hover:scale-110 shadow-lg"
                        >
                          <Square className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Device Grid */}
            <div>
              <h3 className="text-2xl font-black text-gray-800 mb-6 flex items-center space-x-3">
                <Monitor className="w-8 h-8 text-blue-600" />
                <span>Connected Devices</span>
              </h3>
              {devices.length === 0 ? (
                <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md p-12 text-center shadow-xl border border-white/20">
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100"></div>
                  <div className="relative z-10">
                    <Monitor className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                    <p className="text-xl font-bold text-gray-500 mb-2">No devices connected</p>
                    <p className="text-gray-400">Start your React Native app to register devices</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {devices.map((device) => (
                    <DeviceCard 
                      key={device.deviceId} 
                      device={device} 
                      selectedDevice={selectedDevice}
                      onSelectDevice={setSelectedDevice}
                      onControlPlayback={controlPlaybackForDevice}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="space-y-8">
            {/* Media Controls */}
            <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5"></div>
              <div className="relative p-8 z-10">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black text-gray-800 flex items-center space-x-3">
                    <Play className="w-8 h-8 text-purple-600" />
                    <span>Media Library</span>
                  </h3>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search media..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-12 pr-6 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-semibold"
                      />
                    </div>

                    <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-white/80 backdrop-blur-sm">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-3 transition-all duration-300 ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-transparent text-gray-600 hover:bg-gray-50'}`}
                      >
                        <Grid className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-3 transition-all duration-300 ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-transparent text-gray-600 hover:bg-gray-50'}`}
                      >
                        <List className="w-5 h-5" />
                      </button>
                    </div>

                    <label className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-3 cursor-pointer font-bold shadow-lg">
                      <Upload className="w-5 h-5" />
                      <span>Upload Media</span>
                      <input
                        type="file"
                        accept="video/*,image/*,audio/*,.pdf,.ppt,.pptx"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {selectedDevice && (
                  <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                    <p className="text-blue-800 font-bold flex items-center space-x-2">
                      <Zap className="w-5 h-5" />
                      <span>Selected Device: {devices.find(d => d.deviceId === selectedDevice)?.name}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Media Grid */}
            {filteredMedia.length === 0 ? (
              <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md p-12 text-center shadow-xl border border-white/20">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100"></div>
                <div className="relative z-10">
                  <Upload className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                  <p className="text-xl font-bold text-gray-500 mb-2">No media files found</p>
                  <p className="text-gray-400">Upload some files to get started</p>
                </div>
              </div>
            ) : (
              <div className={`grid gap-8 ${viewMode === 'grid'
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'grid-cols-1'
                }`}>
                {filteredMedia.map((media) => (
                  <MediaCard 
                    key={media.mediaId} 
                    media={media}
                    onCastMedia={openDevicePicker}
                    onDeleteMedia={deleteMediaFile}
                    formatFileSize={formatFileSize}
                    formatDuration={formatDuration}
                    loading={loading}
                    hasOnlineDevices={devices.filter(d => d.status === 'online').length > 0}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="space-y-8">
            {/* Template Creator Header */}
            <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-blue-600/5"></div>
              <div className="relative p-8 z-10">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-black text-gray-800 flex items-center space-x-3">
                    <Grid className="w-8 h-8 text-green-600" />
                    <span>Template Creator</span>
                  </h3>
                  <div className="flex items-center space-x-4">
                    <input
                      type="text"
                      placeholder="Template name..."
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-semibold"
                    />
                    <button
                      onClick={resetTemplate}
                      className="bg-gray-600 text-white px-6 py-2 rounded-xl hover:bg-gray-700 transition-all duration-300 font-bold shadow-lg flex items-center space-x-2"
                    >
                      <X className="w-4 h-4" />
                      <span>Clear</span>
                    </button>
                    <button
                      onClick={exportTemplate}
                      disabled={!selectedTemplate || Object.keys(templateImages).length === 0}
                      className={`px-6 py-2 rounded-xl transition-all duration-300 font-bold shadow-lg flex items-center space-x-2 ${
                        selectedTemplate && Object.keys(templateImages).length > 0
                          ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700'
                          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <Download className="w-4 h-4" />
                      <span>Export</span>
                    </button>
                  </div>
                </div>

                {/* Template Selection */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {[
                    { id: 'split-horizontal', name: '2 Slots (Top/Bottom)', description: 'Split screen with 2 horizontal sections', size: '360×640px' },
                    { id: 'quad', name: '4 Slots', description: 'Grid layout with 4 equal sections', size: '360×640px' },
                    { id: 'fullscreen', name: 'Fullscreen 4K', description: 'Single large display for 4K screens', size: '2160×3840px' }
                  ].map((template) => (
                    <div
                      key={template.id}
                      onClick={() => {
                        setSelectedTemplate(template.id);
                        setTemplateImages({});
                      }}
                      className={`group relative overflow-hidden rounded-2xl transition-all duration-500 cursor-pointer hover:scale-105 hover:-translate-y-2 ${
                        selectedTemplate === template.id
                          ? 'bg-gradient-to-br from-green-500 to-blue-600 text-white shadow-2xl shadow-green-500/25'
                          : 'bg-white hover:shadow-2xl shadow-lg'
                      }`}
                    >
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className={`font-bold text-lg ${selectedTemplate === template.id ? 'text-white' : 'text-gray-800'}`}>
                            {template.name}
                          </h4>
                          <div className={`w-6 h-6 rounded-full ${
                            selectedTemplate === template.id ? 'bg-white/20' : 'bg-gray-200'
                          } flex items-center justify-center`}>
                            {selectedTemplate === template.id && <CheckCircle className="w-4 h-4 text-white" />}
                          </div>
                        </div>
                        <p className={`text-sm mb-2 ${selectedTemplate === template.id ? 'text-white/90' : 'text-gray-600'}`}>
                          {template.description}
                        </p>
                        <p className={`text-xs font-mono mb-4 ${selectedTemplate === template.id ? 'text-white/70' : 'text-gray-500'}`}>
                          {template.size}
                        </p>
                        
                        {/* Mini preview */}
                        <div className="h-20 bg-white/10 rounded-lg flex items-center justify-center">
                          <div className="flex flex-col gap-1 w-12 h-16">
                            {template.id === 'split-horizontal' && (
                              <>
                                <div className="bg-white/30 rounded h-7"></div>
                                <div className="bg-white/30 rounded h-7"></div>
                              </>
                            )}
                            {template.id === 'quad' && (
                              <>
                                <div className="grid grid-cols-2 gap-1 h-7">
                                  <div className="bg-white/30 rounded"></div>
                                  <div className="bg-white/30 rounded"></div>
                                </div>
                                <div className="grid grid-cols-2 gap-1 h-7">
                                  <div className="bg-white/30 rounded"></div>
                                  <div className="bg-white/30 rounded"></div>
                                </div>
                              </>
                            )}
                            {template.id === 'fullscreen' && (
                              <div className="bg-white/30 rounded h-16"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Template Editor */}
            {selectedTemplate && (
              <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5"></div>
                <div className="relative p-8 z-10">
                  <h4 className="text-xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
                    <Sparkles className="w-6 h-6 text-blue-600" />
                    <span>Design Your Template</span>
                  </h4>
                  <TemplatePreview 
                    type={selectedTemplate} 
                    images={templateImages} 
                    width={templateWidth} 
                    height={templateHeight}
                    onSelectImageForSlot={selectImageForSlot}
                    onClearSlot={clearSlot}
                    onCastTemplate={openTemplateDevicePicker}
                    onCastMedia={openTemplateMediaDevicePicker}
                    canCast={devices.filter(d => d.status === 'online').length > 0}
                    API_BASE={API_BASE}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'devices' && (
          <div className="space-y-8">
            <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5"></div>
              <div className="relative p-8 z-10">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black text-gray-800 flex items-center space-x-3">
                    <Monitor className="w-8 h-8 text-blue-600" />
                    <span>Device Management</span>
                  </h3>
                  <button
                    onClick={fetchDevices}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 font-bold shadow-lg flex items-center space-x-2"
                  >
                    <Download className="w-5 h-5" />
                    <span>Refresh Devices</span>
                  </button>
                </div>

                {devices.length === 0 ? (
                  <div className="text-center py-12">
                    <Monitor className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                    <p className="text-xl font-bold text-gray-500 mb-2">No devices found</p>
                    <p className="text-gray-400">Make sure your React Native apps are running and connected</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {devices.map((device) => (
                      <DeviceCard 
                        key={device.deviceId} 
                        device={device} 
                        selectedDevice={selectedDevice}
                        onSelectDevice={setSelectedDevice}
                        onControlPlayback={controlPlaybackForDevice}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Global Modals - These are outside activeTab checks so they work everywhere */}
      <DevicePickerModal 
        show={showDevicePickerModal}
        selectedMedia={selectedMediaForCast}
        devices={devices}
        onClose={closeDevicePickerModal}
        onCastToDevice={castToDevice}
        formatFileSize={formatFileSize}
      />

      {/* Template Device Picker Modal */}
      <DevicePickerModal 
        show={showTemplateDevicePicker}
        selectedMedia={{
          mediaId: 'template',
          name: templateName || 'Untitled Template',
          type: 'template',
          size: 0
        }}
        devices={devices}
        onClose={closeTemplateDevicePickerModal}
        onCastToDevice={castTemplateToDevice}
        formatFileSize={formatFileSize}
      />

      <MediaPickerModal 
        show={showMediaPicker}
        currentSlot={currentSlot}
        mediaLibrary={mediaLibrary}
        onClose={closeMediaPickerModal}
        onSelectMedia={assignImageToSlot}
        formatFileSize={formatFileSize}
      />
    </div>
  );
};

export default MediaCastingDashboard;
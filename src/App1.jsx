import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Volume2, Monitor, Wifi, Upload, Grid, List, Search, Settings, Cast, BarChart3, Sparkles, Download, CheckCircle, X, Zap, Eye } from 'lucide-react';
import io from 'socket.io-client';

// Import components
import DeviceCard from './components/DeviceCard';
import DeviceCardDashboard from './components/DeviceCardDashboard';
import MediaCard from './components/MediaCard';
import DevicePickerModal from './components/DevicePickerModal';
import NotificationBar from './components/NotificationBar';
import MediaPickerModal from './components/MediaPickerModal';
import TemplatePreview from './components/TemplatePreview';
import SavedTemplatesList from './components/SavedTemplatesList';
import TemplatePreviewModal from './components/TemplatePreviewModal';
import GridComposer from './components/GridComposer';
import PlaylistCreator from './components/PlaylistCreator';
import SavedPlaylists from './components/SavedPlaylists';

const MediaCastingDashboard = () => {
  // State management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDevice, setSelectedDevice] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMedia, setCurrentMedia] = useState(null);
  const [volume, setVolume] = useState(50);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [creationMode, setCreationMode] = useState('grid');
  const [playlists, setPlaylists] = useState([]);

  // Template Creator states
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [templateImages, setTemplateImages] = useState({});
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [currentSlot, setCurrentSlot] = useState(null);
  const [templateName, setTemplateName] = useState('');
  const [templateWidth, setTemplateWidth] = useState(2160);
  const [templateHeight, setTemplateHeight] = useState(3840);

  // Device Picker Modal states
  const [showDevicePickerModal, setShowDevicePickerModal] = useState(false);
  const [selectedMediaForCast, setSelectedMediaForCast] = useState(null);
  const [showTemplateDevicePicker, setShowTemplateDevicePicker] = useState(false);

  // Saved Templates states
  const [savedTemplates, setSavedTemplates] = useState([]);
  const [showTemplatePreviewModal, setShowTemplatePreviewModal] = useState(false);
  const [selectedTemplateForPreview, setSelectedTemplateForPreview] = useState(null);
  const [selectedTemplateForCast, setSelectedTemplateForCast] = useState(null);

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
  // const API_BASE = 'http://localhost:3002';

  // Initialize socket connection
  useEffect(() => {
    const socketConnection = io(API_BASE);
    setSocket(socketConnection);

    // socketConnection.on('devices:updated', (deviceList) => {
    //   setDevices(deviceList);
    // });
    socketConnection.on('devices:updated', (deviceList) => {
      console.log('=== SOCKET DEVICES UPDATED ===', deviceList.find(d => d.deviceId === 'de5908dccaf75ffd')?.currentMedia);  // Log เพื่อ verify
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
      setSelectedTemplateForCast(null);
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

  // Fetch saved templates from API
  const fetchSavedTemplates = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/templates`);
      const data = await response.json();

      if (data.success) {
        setSavedTemplates(data.data || []);
      } else {
        setError('Failed to fetch saved templates');
      }
    } catch (err) {
      console.error('Error fetching saved templates:', err);
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  // Fetch playlists
  const fetchPlaylists = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/playlists`);
      const data = await response.json();
      if (data.success) {
        setPlaylists(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching playlists:', err);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchDevices();
    fetchMediaFiles();
    fetchSavedTemplates();
    fetchPlaylists();
  }, []);

  // Create composite function
  const createCompositeImage = async () => {
    if (!selectedTemplate || Object.keys(templateImages).length === 0) {
      setError('Please select a template type and add media');
      return;
    }

    if (!templateName.trim()) {
      setError('Please enter a name for the composite');
      return;
    }

    try {
      setLoading(true);

      const slots = {};
      Object.entries(templateImages).forEach(([slot, media]) => {
        slots[slot] = media.mediaId;
      });

      const response = await fetch(`${API_BASE}/api/grid-composer/compose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: templateName,
          type: selectedTemplate,
          slots: slots,
          width: templateWidth,
          height: templateHeight
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Composite image created! Now available in Media Library');
        fetchMediaFiles();
        resetTemplate();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to create composite');
      }

    } catch (err) {
      console.error('Error creating composite:', err);
      setError('Failed to create composite: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Save playlist function
  const savePlaylist = async (playlistData) => {
    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/playlists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(playlistData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Slideshow saved successfully!');
        fetchPlaylists();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to save slideshow');
      }
    } catch (err) {
      console.error('Error saving playlist:', err);
      setError('Failed to save slideshow: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cast playlist function
  const castPlaylistWithDevicePicker = (playlist) => {
    console.log('Opening device picker for playlist:', playlist);

    setSelectedMediaForCast({
      mediaId: playlist.id,
      name: playlist.name,
      type: 'playlist',
      size: 0
    });
    setShowDevicePickerModal(true);
  };

  // Delete playlist function
  const deletePlaylist = async (playlistId) => {
    if (!confirm('Are you sure you want to delete this slideshow?')) return;

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/playlists/${playlistId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Slideshow deleted successfully!');
        fetchPlaylists();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to delete slideshow');
      }
    } catch (err) {
      console.error('Error deleting playlist:', err);
      setError('Failed to delete slideshow: ' + err.message);
    } finally {
      setLoading(false);
    }
  };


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
  // const castToDevice = async (mediaId, deviceId) => {
  //   try {
  //     setLoading(true);

  //     console.log('=== CAST DEBUG INFO ===');
  //     console.log('MediaId to cast:', mediaId);
  //     console.log('DeviceId:', deviceId);

  //     // Find media in library to get complete info
  //     const media = mediaLibrary.find(m => m.mediaId === mediaId);
  //     console.log('Media found in library:', media);

  //     // Also check in template images in case it's from template
  //     let templateMedia = null;
  //     Object.values(templateImages).forEach(img => {
  //       if (img.mediaId === mediaId) {
  //         templateMedia = img;
  //       }
  //     });
  //     console.log('Template media found:', templateMedia);

  //     const castBody = {
  //       deviceId: deviceId,
  //       mediaId: mediaId,
  //       options: {
  //         autoplay: true,
  //         volume: volume
  //       }
  //     };

  //     console.log('Cast request body:', JSON.stringify(castBody, null, 2));

  //     const response = await fetch(`${API_BASE}/api/cast`, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify(castBody)
  //     });

  //     const data = await response.json();
  //     console.log('Cast response:', data);

  //     if (data.success) {
  //       const mediaInfo = media || templateMedia || { name: 'Unknown Media' };
  //       setCurrentMedia(mediaInfo);
  //       setIsPlaying(true);
  //       setSuccess('Media cast successfully!');
  //       setTimeout(() => setSuccess(''), 3000);
  //       setShowDevicePickerModal(false);
  //       setSelectedMediaForCast(null);

  //       // Update device state with currentMedia
  //       setDevices(prevDevices => prevDevices.map(device =>
  //         device.deviceId === deviceId
  //           ? {
  //             ...device,
  //             currentMedia: {
  //               deviceName: device.name,
  //               name: mediaInfo.name,
  //               isPlaying: true,
  //               volume: volume
  //             }
  //           }
  //           : device
  //       ));
  //     } else {
  //       console.error('Cast failed with response:', data);
  //       setError(data.error || 'Failed to cast media');
  //     }
  //   } catch (err) {
  //     console.error('Cast error:', err);
  //     setError('Failed to cast media: ' + err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // Cast media to device
  const castToDevice = async (mediaId, deviceId) => {
    if (!mediaId || !deviceId) {
      setError('Invalid media or device selected');
      return;
    }

    const selectedMedia = mediaLibrary.find(m => m.mediaId === mediaId);
    if (!selectedMedia) {
      setError('Selected media not found');
      return;
    }

    console.log('=== CAST REQUEST ===');
    console.log('MediaId:', mediaId);
    console.log('DeviceId:', deviceId);
    console.log('Selected Media Type:', selectedMedia.type);
    console.log('Selected Media Name:', selectedMedia.name);

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_BASE}/api/cast`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          mediaId,
          options: { autoplay: true, volume } // ใช้ global volume
        })
      });

      const data = await response.json();
      console.log('=== CAST RESPONSE ===');
      console.log('Status:', response.status);
      console.log('Response JSON:', data);

      if (data.success) {
        console.log('=== LOCAL STATE UPDATE ===');
        console.log('Before update devices:', devices.map(d => ({ id: d.deviceId, currentMedia: d.currentMedia }))); // Log สั้น ๆ

        // ใน castToDevice, แทนที่ setDevices block
        setDevices(prevDevices => {
          const newDevices = prevDevices.slice();  // New array reference
          const deviceIndex = newDevices.findIndex(d => d.deviceId === deviceId);
          if (deviceIndex !== -1) {
            newDevices[deviceIndex] = {
              ...newDevices[deviceIndex],
              currentMedia: {
                deviceName: newDevices[deviceIndex].deviceName,
                name: selectedMedia.name,
                isPlaying: true,
                volume: volume
              }
            };
            console.log('=== IMMUTABLE UPDATE ===');
            console.log('New devices[ index ] currentMedia:', newDevices[deviceIndex].currentMedia);
          }
          return newDevices;
        });

        setSuccess(`Media "${selectedMedia.name}" cast successfully to device`);
        setTimeout(() => setSuccess(''), 3000);
        setSelectedMediaForCast(null);
        setShowDevicePickerModal(false);
      } else {
        console.log('=== CAST FAILED ===');
        console.log('Error:', data.error);
        setError(data.error || 'Failed to cast media');
      }
    } catch (err) {
      console.error('Cast error:', err);
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  // Save template
  const saveTemplate = async () => {
    if (!selectedTemplate || Object.keys(templateImages).length === 0) {
      setError('Please select a template type and add some media first');
      return;
    }

    if (!templateName.trim()) {
      setError('Please enter a template name');
      return;
    }

    try {
      setLoading(true);

      const templateData = {
        name: templateName.trim(),
        type: selectedTemplate,
        images: templateImages,
        width: templateWidth,
        height: templateHeight,
        createdAt: new Date().toISOString()
      };

      console.log('Saving template:', templateData);

      const response = await fetch(`${API_BASE}/api/templates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templateData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Template saved successfully!');
        fetchSavedTemplates(); // Reload templates
        resetTemplate(); // Clear current template
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to save template');
      }
    } catch (err) {
      console.error('Error saving template:', err);
      setError('Failed to save template: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete saved template
  const deleteSavedTemplate = async (templateId) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/templates/${templateId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Template deleted successfully!');
        fetchSavedTemplates(); // Reload templates
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to delete template');
      }
    } catch (err) {
      console.error('Error deleting template:', err);
      setError('Failed to delete template: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Preview saved template
  const previewSavedTemplate = (template) => {
    setSelectedTemplateForPreview(template);
    setShowTemplatePreviewModal(true);
  };

  // Cast saved template with device picker
  const castSavedTemplateWithDevicePicker = (template) => {
    setSelectedTemplateForCast(template);
    setShowTemplateDevicePicker(true);
  };

  // Cast saved template
  const castSavedTemplate = async (template, deviceId) => {
    try {
      setLoading(true);

      console.log('Casting saved template:', template);

      const response = await fetch(`${API_BASE}/api/templates/cast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId: template.id,
          deviceId: deviceId,
          options: {
            autoplay: true,
            volume: volume
          }
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(`Template "${template.name}" cast successfully!`);
        setTimeout(() => setSuccess(''), 3000);
        setShowTemplateDevicePicker(false);
        setSelectedTemplateForCast(null);

        // Update device state
        setDevices(prevDevices => prevDevices.map(device =>
          device.deviceId === deviceId
            ? {
              ...device,
              currentMedia: {
                deviceName: device.name,
                name: template.name,
                isPlaying: true,
                volume: volume
              }
            }
            : device
        ));
      } else {
        setError(data.error || 'Failed to cast template');
      }
    } catch (err) {
      console.error('Error casting template:', err);
      setError('Failed to cast template: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cast template to device (from template creator)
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

      console.log('Casting template:', templateData);

      let response;

      try {
        response = await fetch(`${API_BASE}/api/templates/cast`, {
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
            template: templateData,
            options: {
              autoplay: true,
              volume: volume
            }
          })
        });
      }

      const data = await response.json();

      if (data.success) {
        setSuccess('Template cast successfully!');
        setTimeout(() => setSuccess(''), 3000);
        setShowTemplateDevicePicker(false);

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
    console.log('Template media to cast:', media);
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

  const handleUpdateDeviceName = async (deviceId, newName) => {
    try {
      setLoading(true);

      const response = await fetch(`${API_BASE}/api/devices/${deviceId}/name`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: newName })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to update device name');
      }

      console.log('✅ Device name updated:', data.data);

      // State will be updated automatically via socket event
      // But you can also update locally immediately:
      setDevices(prevDevices =>
        prevDevices.map(device =>
          device.deviceId === deviceId
            ? { ...device, deviceName: newName }
            : device
        )
      );

    } catch (error) {
      console.error('Error updating device name:', error);
      throw error; // Re-throw to let DeviceCard handle the error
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

        const response = await fetch(`${API_BASE}/api/media/${media.mediaId}`);
        const data = await response.json();

        if (data.success && data.data) {
          const mediaToStore = {
            ...data.data,
            mediaId: data.data.mediaId || media.mediaId,
            type: data.data.type || media.type,
            mimeType: data.data.mimeType || media.mimeType,
            url: data.data.url || media.url
          };

          setTemplateImages(prev => ({
            ...prev,
            [currentSlot]: mediaToStore
          }));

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
    setTemplateWidth(2160);
    setTemplateHeight(3840);
    // if (selectedTemplate === 'fullscreen') {
    //   setTemplateWidth(2160);
    //   setTemplateHeight(3840);
    // } else {
    //   setTemplateWidth(360);
    //   setTemplateHeight(640);
    // }
  };

  // Update template dimensions when template type changes
  useEffect(() => {
    setTemplateWidth(2160);
    setTemplateHeight(3840);
    // if (selectedTemplate === 'fullscreen') {
    //   setTemplateWidth(2160);
    //   setTemplateHeight(3840);
    // } else {
    //   setTemplateWidth(360);
    //   setTemplateHeight(640);
    // }
  }, [selectedTemplate]);

  // Filter media based on search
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

  // Close modals
  const closeDevicePickerModal = () => {
    setShowDevicePickerModal(false);
    setSelectedMediaForCast(null);
  };

  const closeTemplateDevicePickerModal = () => {
    setShowTemplateDevicePicker(false);
    setSelectedTemplateForCast(null);
  };

  const closeMediaPickerModal = () => {
    setShowMediaPicker(false);
    setCurrentSlot(null);
  };

  const closeTemplatePreviewModal = () => {
    setShowTemplatePreviewModal(false);
    setSelectedTemplateForPreview(null);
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
                onClick={() => { fetchDevices(); fetchMediaFiles(); fetchSavedTemplates(); }}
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
                  title: 'Saved Templates',
                  value: savedTemplates.length,
                  icon: Grid,
                  color: 'from-green-500 to-green-600',
                  bgColor: 'from-green-50 to-green-100'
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
                // <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                //   {devices.map((device) => (
                //     <DeviceCardDashboard
                //       key={device.deviceId}
                //       device={device}
                //       selectedDevice={selectedDevice}
                //       onSelectDevice={setSelectedDevice}
                //       onControlPlayback={controlPlaybackForDevice}
                //     />
                //   ))}
                // </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {devices.map((device, index) => {
                    // Force immutable array + dynamic key
                    const key = `${device.deviceId}-${device.currentMedia?.name || 'no-media'}-${index}-${Date.now()}`;  // Timestamp + index เพื่อ unique เสมอ
                    return (
                      <DeviceCard
                        key={key}  // Dynamic key: เปลี่ยนเมื่อ currentMedia เปลี่ยน
                        device={{ ...device }}  // Shallow copy เพื่อ new reference
                        selectedDevice={selectedDevice}
                        onSelectDevice={setSelectedDevice}
                        onControlPlayback={controlPlaybackForDevice}
                        onUpdateDeviceName={handleUpdateDeviceName}
                      />
                    );
                  })}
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
                      {/* <button
                        onClick={() => setViewMode('list')}
                        className={`p-3 transition-all duration-300 ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-transparent text-gray-600 hover:bg-gray-50'}`}
                      >
                        <List className="w-5 h-5" />
                      </button> */}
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
            {/* Mode Selector */}
            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={() => setCreationMode('grid')}
                className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 ${creationMode === 'grid'
                  ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-lg scale-105'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
              >
                Grid
              </button>
              <button
                onClick={() => setCreationMode('slideshow')}
                className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 ${creationMode === 'slideshow'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg scale-105'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
              >
                Slide
              </button>
            </div>

            {creationMode === 'grid' ? (
              <GridComposer
                onSelectImageForSlot={selectImageForSlot}
                onClearSlot={clearSlot}
                onCreateComposite={createCompositeImage}
                selectedTemplate={selectedTemplate}
                setSelectedTemplate={setSelectedTemplate}
                templateImages={templateImages}
                templateName={templateName}
                setTemplateName={setTemplateName}
                templateWidth={templateWidth}
                setTemplateWidth={setTemplateWidth}
                templateHeight={templateHeight}
                setTemplateHeight={setTemplateHeight}
                API_BASE={API_BASE}
                loading={loading}
              />
            ) : (
              <>
                <SavedPlaylists
                  playlists={playlists}
                  onCastPlaylist={castPlaylistWithDevicePicker}
                  onDeletePlaylist={deletePlaylist}
                  canCast={devices.filter(d => d.status === 'online').length > 0}
                />
                <PlaylistCreator
                  mediaLibrary={mediaLibrary}
                  onSavePlaylist={savePlaylist}
                  loading={loading}
                />
              </>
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
                        onUpdateDeviceName={handleUpdateDeviceName}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Global Modals */}

      {/* Device Picker Modal สำหรับ Media */}
      <DevicePickerModal
        show={showDevicePickerModal}
        selectedMedia={selectedMediaForCast}
        devices={devices}
        onClose={closeDevicePickerModal}
        onCastToDevice={castToDevice}
        formatFileSize={formatFileSize}
      />

      {/* Media Picker Modal */}
      <MediaPickerModal
        show={showMediaPicker}
        currentSlot={currentSlot}
        mediaLibrary={mediaLibrary}
        onClose={closeMediaPickerModal}
        onSelectMedia={assignImageToSlot}
        formatFileSize={formatFileSize}
      />

      {/* Template Preview Modal */}
      {selectedTemplateForPreview && (
        <TemplatePreviewModal
          show={showTemplatePreviewModal}
          template={selectedTemplateForPreview}
          onClose={closeTemplatePreviewModal}
          onCastTemplate={castSavedTemplateWithDevicePicker}
          canCast={devices.filter(d => d.status === 'online').length > 0}
          API_BASE={API_BASE}
        />
      )}

      {/* Template Device Picker Modal for Saved Templates */}
      <DevicePickerModal
        show={showTemplateDevicePicker}
        selectedMedia={selectedTemplateForCast ? {
          mediaId: selectedTemplateForCast.id,
          name: selectedTemplateForCast.name,
          type: 'template',
          size: 0
        } : null}
        devices={devices}
        onClose={closeTemplateDevicePickerModal}
        onCastToDevice={(mediaId, deviceId) => {
          if (selectedTemplateForCast) {
            castSavedTemplate(selectedTemplateForCast, deviceId);
          }
        }}
        formatFileSize={formatFileSize}
      />
    </div>
  );
};

export default MediaCastingDashboard;
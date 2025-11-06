import React, { useState } from 'react';
import { Eye, Cast, Trash2, Grid, Calendar, User } from 'lucide-react';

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

interface SavedTemplatesListProps {
  templates: SavedTemplate[];
  onPreviewTemplate: (template: SavedTemplate) => void;
  onCastTemplate: (template: SavedTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
  canCast: boolean;
}

const SavedTemplatesList: React.FC<SavedTemplatesListProps> = ({
  templates,
  onPreviewTemplate,
  onCastTemplate,
  onDeleteTemplate,
  canCast
}) => {
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);

  const getTemplateTypeIcon = (type: string) => {
    switch (type) {
      case 'split-horizontal':
        return '⚊⚊';
      case 'quad':
        return '⚏';
      case 'fullscreen':
        return '⬜';
      default:
        return '📐';
    }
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
        return 'Custom';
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

  const getFilledSlots = (template: SavedTemplate) => {
    return Object.keys(template.images).length;
  };

  const getTotalSlots = (type: string) => {
    switch (type) {
      case 'split-horizontal': return 2;
      case 'quad': return 4;
      case 'fullscreen': return 1;
      default: return 0;
    }
  };

  if (templates.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md p-12 text-center shadow-xl border border-white/20">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100"></div>
        <div className="relative z-10">
          <Grid className="w-20 h-20 text-gray-300 mx-auto mb-6" />
          <p className="text-xl font-bold text-gray-500 mb-2">No saved templates</p>
          <p className="text-gray-400">Create and save your first template below</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
      <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-blue-600/5"></div>
      <div className="relative p-8 z-10">
        <h3 className="text-2xl font-black text-gray-800 mb-6 flex items-center space-x-3">
          <Grid className="w-8 h-8 text-green-600" />
          <span>Saved Templates ({templates.length})</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {templates.map((template) => (
            <div
              key={template.id}
              className="group relative overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2"
              onMouseEnter={() => setHoveredTemplate(template.id)}
              onMouseLeave={() => setHoveredTemplate(null)}
            >
              {/* Template Thumbnail/Preview */}
              <div className="relative h-48 bg-gradient-to-br from-blue-100 to-purple-100 overflow-hidden">
                {template.thumbnail ? (
                  <img
                    src={template.thumbnail}
                    alt={template.name}
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-6xl text-gray-400">
                      {getTemplateTypeIcon(template.type)}
                    </div>
                  </div>
                )}

                {/* Template Type Badge */}
                <div className="absolute top-4 left-4 px-3 py-1.5 bg-black/70 text-white text-xs font-bold rounded-lg backdrop-blur-sm">
                  {getTemplateTypeName(template.type)}
                </div>

                {/* Slot Status Badge */}
                <div className="absolute top-4 right-4 px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-lg">
                  {getFilledSlots(template)}/{getTotalSlots(template.type)}
                </div>

                {/* Hover Overlay */}
                <div className={`absolute inset-0 bg-black/50 flex items-center justify-center space-x-3 transition-opacity duration-300 ${
                  hoveredTemplate === template.id ? 'opacity-100' : 'opacity-0'
                }`}>
                  <button
                    onClick={() => onPreviewTemplate(template)}
                    className="p-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors transform hover:scale-110"
                    title="Preview Template"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                  
                  {canCast && (
                    <button
                      onClick={() => onCastTemplate(template)}
                      className="p-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors transform hover:scale-110"
                      title="Cast Template"
                    >
                      <Cast className="w-5 h-5" />
                    </button>
                  )}
                  
                  <button
                    onClick={() => onDeleteTemplate(template.id)}
                    className="p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors transform hover:scale-110"
                    title="Delete Template"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Template Info */}
              <div className="p-6">
                <h4 className="font-bold text-lg text-gray-800 mb-2 truncate">
                  {template.name}
                </h4>
                
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <Grid className="w-4 h-4" />
                    <span>{template.width} × {template.height}px</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(template.createdAt)}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                    <span>Slots Filled</span>
                    <span>{getFilledSlots(template)}/{getTotalSlots(template.type)}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-300"
                      style={{ 
                        width: `${(getFilledSlots(template) / getTotalSlots(template.type)) * 100}%` 
                      }}
                    />
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onPreviewTemplate(template)}
                    className="flex items-center justify-center space-x-2 py-2 px-4 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all duration-300 text-sm font-semibold"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Preview</span>
                  </button>
                  
                  <button
                    onClick={() => onCastTemplate(template)}
                    disabled={!canCast}
                    className={`flex items-center justify-center space-x-2 py-2 px-4 rounded-xl transition-all duration-300 text-sm font-semibold ${
                      canCast 
                        ? 'bg-green-500 text-white hover:bg-green-600' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <Cast className="w-4 h-4" />
                    <span>Cast</span>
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

export default SavedTemplatesList;
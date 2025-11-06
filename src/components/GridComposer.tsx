import React, { useState } from 'react';
import { Grid, Image, Settings, CheckCircle, Sparkles } from 'lucide-react';
import TemplatePreview from './TemplatePreview';

interface Media {
  mediaId: string;
  name: string;
  type: string;
  url: string;
  size: number;
  mimeType: string;
}

interface GridComposerProps {
  onSelectImageForSlot: (slotIndex: number) => void;
  onClearSlot: (slotIndex: number) => void;
  onCreateComposite: () => void;
  selectedTemplate: string;
  setSelectedTemplate: (type: string) => void;
  templateImages: { [key: number]: Media };
  templateName: string;
  setTemplateName: (name: string) => void;
  templateWidth: number;
  setTemplateWidth: (width: number) => void;
  templateHeight: number;
  setTemplateHeight: (height: number) => void;
  API_BASE: string;
  loading: boolean;
}

const GridComposer: React.FC<GridComposerProps> = ({
  onSelectImageForSlot,
  onClearSlot,
  onCreateComposite,
  selectedTemplate,
  setSelectedTemplate,
  templateImages,
  templateName,
  setTemplateName,
  templateWidth,
  setTemplateWidth,
  templateHeight,
  setTemplateHeight,
  API_BASE,
  loading
}) => {
  const isReadyToCompose = () => {
    return selectedTemplate && 
           Object.keys(templateImages).length > 0 && 
           templateName.trim();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-blue-600/5"></div>
        <div className="relative p-8 z-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-black text-gray-800 flex items-center space-x-3">
              <Grid className="w-8 h-8 text-green-600" />
              <span>Grid Composer</span>
            </h3>
            <div className="flex items-center space-x-4">
              <input
                type="text"
                placeholder="Composite name..."
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-semibold w-64"
              />
              <button
                onClick={onCreateComposite}
                disabled={!isReadyToCompose() || loading}
                className={`px-6 py-2 rounded-xl transition-all duration-300 font-bold shadow-lg flex items-center space-x-2 ${
                  isReadyToCompose() && !loading
                    ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700 transform hover:scale-105'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Image className="w-4 h-4" />
                <span>{loading ? 'Creating...' : 'Create Composite'}</span>
              </button>
            </div>
          </div>

          {/* Template Type Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {[
              { 
                id: 'split-horizontal', 
                name: '2 Slots (Top/Bottom)', 
                description: 'Split screen with 2 horizontal sections',
                size: `${templateWidth}×${templateHeight}px`
              },
              { 
                id: 'triple', 
                name: '3 Slots Grid', 
                description: 'Split screen with 3 horizontal sections',
                size: `${templateWidth}×${templateHeight}px`
              },
              { 
                id: 'quad', 
                name: '4 Slots Grid', 
                description: 'Grid layout with 4 equal sections',
                size: `${templateWidth}×${templateHeight}px`
              },
              { 
                id: 'fullscreen', 
                name: 'Fullscreen', 
                description: 'Single large display',
                size: `${templateWidth}×${templateHeight}px`
              }
            ].map((template) => (
              <div
                key={template.id}
                onClick={() => setSelectedTemplate(template.id)}
                className={`group relative overflow-hidden rounded-2xl transition-all duration-500 cursor-pointer hover:scale-105 ${
                  selectedTemplate === template.id
                    ? 'bg-gradient-to-br from-green-500 to-blue-600 text-white shadow-2xl'
                    : 'bg-white hover:shadow-2xl shadow-lg border border-gray-200'
                }`}
              >
                {selectedTemplate === template.id && (
                  <div className="absolute top-4 right-4 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                )}

                <div className="relative p-6 z-10">
                  <h4 className={`font-bold text-xl mb-2 ${selectedTemplate === template.id ? 'text-white' : 'text-gray-800'}`}>
                    {template.name}
                  </h4>
                  <p className={`text-sm mb-3 ${selectedTemplate === template.id ? 'text-white/90' : 'text-gray-600'}`}>
                    {template.description}
                  </p>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                    selectedTemplate === template.id 
                      ? 'bg-white/20 text-white' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {template.size}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dimension Settings */}
          {selectedTemplate && (
            <div className="bg-gray-50 rounded-xl p-6">
              <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <Settings className="w-5 h-5" />
                <span>Dimensions</span>
              </h4>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Width (px)
                  </label>
                  <input
                    type="number"
                    value={templateWidth}
                    onChange={(e) => setTemplateWidth(parseInt(e.target.value) || 360)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent font-semibold"
                    min="1"
                    max="10000"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Height (px)
                  </label>
                  <input
                    type="number"
                    value={templateHeight}
                    onChange={(e) => setTemplateHeight(parseInt(e.target.value) || 640)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent font-semibold"
                    min="1"
                    max="10000"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Template Editor */}
      {selectedTemplate && (
        <div className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-md shadow-xl border border-white/20">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5"></div>
          <div className="relative p-8 z-10">
            <h4 className="text-xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
              <Sparkles className="w-6 h-6 text-blue-600" />
              <span>Design Your Composite</span>
              <div className="ml-auto text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {Object.keys(templateImages).length} / {
                  selectedTemplate === 'split-horizontal' ? 2 : 
                  selectedTemplate === 'triple' ? 3 : 
                  selectedTemplate === 'quad' ? 4 : 1
                } slots filled
              </div>
            </h4>
            
            <TemplatePreview 
              type={selectedTemplate} 
              images={templateImages} 
              width={templateWidth} 
              height={templateHeight}
              onSelectImageForSlot={onSelectImageForSlot}
              onClearSlot={onClearSlot}
              API_BASE={API_BASE}
            />
            
            <div className="mt-6 bg-blue-50 rounded-xl p-4">
              <p className="text-blue-800 font-semibold text-sm">
                Add images to slots above, then click "Create Composite" to generate a single merged image.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GridComposer;
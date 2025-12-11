import React, { useState } from 'react';
import '../styles/AIPanel.css';

const AIPanel = ({ video, onAIAction }) => {
  const [activeTool, setActiveTool] = useState(null);
  const [options, setOptions] = useState({});

  const aiTools = [
    {
      id: 'subtitles',
      name: 'Auto Subtitles',
      description: 'Generate captions automatically',
      icon: '📝',
      fields: [
        { name: 'language', label: 'Language', type: 'select', options: ['en', 'es', 'fr', 'de'] }
      ]
    },
    {
      id: 'autoCut',
      name: 'Auto Cut',
      description: 'Remove silence and filler words',
      icon: '✂️',
      fields: [
        { name: 'removeSilence', label: 'Remove Silence', type: 'checkbox', default: true },
        { name: 'removeFillerWords', label: 'Remove Filler Words', type: 'checkbox', default: true },
        { name: 'targetDuration', label: 'Target Duration (s)', type: 'number' }
      ]
    },
    {
      id: 'smartCrop',
      name: 'Smart Crop',
      description: 'Auto reframe for different platforms',
      icon: '🎯',
      fields: [
        { name: 'aspectRatio', label: 'Aspect Ratio', type: 'select', 
          options: [
            { value: '9:16', label: 'TikTok/Reels (9:16)' },
            { value: '16:9', label: 'YouTube (16:9)' },
            { value: '1:1', label: 'Instagram (1:1)' }
          ]
        }
      ]
    },
    {
      id: 'backgroundRemoval',
      name: 'Background Removal',
      description: 'Remove or replace background',
      icon: '🏞️',
      fields: [
        { name: 'backgroundType', label: 'Background', type: 'select',
          options: [
            { value: 'blur', label: 'Blur' },
            { value: 'color', label: 'Solid Color' },
            { value: 'image', label: 'Custom Image' }
          ]
        },
        { name: 'backgroundColor', label: 'Color', type: 'color', condition: 'backgroundType==color' }
      ]
    },
    {
      id: 'enhance',
      name: 'AI Enhance',
      description: 'Improve color and audio quality',
      icon: '✨',
      fields: [
        { name: 'colorCorrection', label: 'Color Correction', type: 'checkbox', default: true },
        { name: 'noiseReduction', label: 'Noise Reduction', type: 'checkbox', default: true },
        { name: 'brightness', label: 'Brightness', type: 'range', min: -50, max: 50 },
        { name: 'contrast', label: 'Contrast', type: 'range', min: -50, max: 50 }
      ]
    },
    {
      id: 'generateShorts',
      name: 'Generate Shorts',
      description: 'Create short videos from long content',
      icon: '🎬',
      fields: [
        { name: 'count', label: 'Number of Shorts', type: 'number', min: 1, max: 10, default: 3 },
        { name: 'maxDuration', label: 'Max Duration (s)', type: 'number', default: 60 }
      ]
    }
  ];

  const handleToolSelect = (tool) => {
    setActiveTool(tool);
    // Initialize default options
    const defaultOptions = {};
    tool.fields.forEach(field => {
      if (field.default !== undefined) {
        defaultOptions[field.name] = field.default;
      }
    });
    setOptions(defaultOptions);
  };

  const handleOptionChange = (fieldName, value) => {
    setOptions(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleApply = () => {
    if (activeTool) {
      onAIAction(activeTool.id, options);
      setActiveTool(null);
      setOptions({});
    }
  };

  return (
    <div className="ai-panel">
      <h3>AI Tools</h3>
      
      {!activeTool ? (
        <div className="ai-tools-grid">
          {aiTools.map(tool => (
            <button
              key={tool.id}
              className="ai-tool-card"
              onClick={() => handleToolSelect(tool)}
            >
              <span className="tool-icon">{tool.icon}</span>
              <div className="tool-info">
                <h4>{tool.name}</h4>
                <p>{tool.description}</p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="ai-tool-config">
          <div className="tool-header">
            <button onClick={() => setActiveTool(null)}>← Back</button>
            <h4>{activeTool.name}</h4>
          </div>
          
          <div className="tool-options">
            {activeTool.fields.map(field => (
              <div key={field.name} className="option-field">
                <label>{field.label}</label>
                {field.type === 'select' ? (
                  <select 
                    value={options[field.name] || ''}
                    onChange={(e) => handleOptionChange(field.name, e.target.value)}
                  >
                    <option value="">Select...</option>
                    {field.options.map(opt => (
                      <option key={opt.value || opt} value={opt.value || opt}>
                        {opt.label || opt}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'checkbox' ? (
                  <input
                    type="checkbox"
                    checked={options[field.name] || false}
                    onChange={(e) => handleOptionChange(field.name, e.target.checked)}
                  />
                ) : field.type === 'range' ? (
                  <div>
                    <input
                      type="range"
                      min={field.min}
                      max={field.max}
                      value={options[field.name] || 0}
                      onChange={(e) => handleOptionChange(field.name, parseInt(e.target.value))}
                    />
                    <span>{options[field.name] || 0}</span>
                  </div>
                ) : (
                  <input
                    type={field.type}
                    value={options[field.name] || ''}
                    onChange={(e) => handleOptionChange(field.name, e.target.value)}
                    {...field}
                  />
                )}
              </div>
            ))}
          </div>
          
          <button className="apply-button" onClick={handleApply}>
            Apply AI Tool
          </button>
        </div>
      )}
    </div>
  );
};

export default AIPanel;
import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Timeline from '../components/Timeline';
import VideoPlayer from '../components/VideoPlayer';
import Toolbar from '../components/Toolbar';
import AIPanel from '../components/AIPanel';
import MediaLibrary from '../components/MediaLibrary';
import EffectsPanel from '../components/EffectsPanel';
import { useVideo } from '../context/VideoContext';
import { videoApi } from '../services/api';
import '../styles/Editor.css';

const Editor = () => {
  const { projectId } = useParams();
  const { currentVideo, setCurrentVideo, timeline, setTimeline } = useVideo();
  const videoRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('edit');

  // Load project if ID exists
  useEffect(() => {
    if (projectId) {
      loadProject(projectId);
    }
  }, [projectId]);

  const loadProject = async (id) => {
    try {
      const response = await videoApi.getProject(id);
      setCurrentVideo(response.data.video);
      setTimeline(response.data.timeline);
    } catch (error) {
      console.error('Error loading project:', error);
    }
  };

  const handleUpload = async (file) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('video', file);
      
      const response = await videoApi.uploadVideo(formData);
      setCurrentVideo(response.data);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAIAction = async (action, options) => {
    try {
      const response = await videoApi[action](currentVideo.id, options);
      // Update video with processed result
      setCurrentVideo(prev => ({
        ...prev,
        processedUrl: response.data.processedUrl
      }));
    } catch (error) {
      console.error('AI processing error:', error);
    }
  };

  const handleExport = async (platform) => {
    try {
      const response = await videoApi.exportVideo(currentVideo.id, {
        platform,
        format: 'mp4',
        resolution: '1080p'
      });
      
      // Poll for job completion
      checkExportStatus(response.data.jobId);
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  return (
    <div className="editor-container">
      {/* Top Toolbar */}
      <Toolbar 
        onUpload={handleUpload}
        onExport={handleExport}
        onSave={() => videoApi.saveProject(currentVideo, timeline)}
      />
      
      <div className="editor-main">
        {/* Left Panel - Media & Effects */}
        <div className="editor-left-panel">
          <div className="panel-tabs">
            <button 
              className={activeTab === 'media' ? 'active' : ''}
              onClick={() => setActiveTab('media')}
            >
              Media
            </button>
            <button 
              className={activeTab === 'effects' ? 'active' : ''}
              onClick={() => setActiveTab('effects')}
            >
              Effects
            </button>
            <button 
              className={activeTab === 'ai' ? 'active' : ''}
              onClick={() => setActiveTab('ai')}
            >
              AI Tools
            </button>
          </div>
          
          <div className="panel-content">
            {activeTab === 'media' && <MediaLibrary />}
            {activeTab === 'effects' && <EffectsPanel />}
            {activeTab === 'ai' && (
              <AIPanel 
                video={currentVideo}
                onAIAction={handleAIAction}
              />
            )}
          </div>
        </div>
        
        {/* Center - Video Preview */}
        <div className="editor-center-panel">
          <VideoPlayer 
            ref={videoRef}
            src={currentVideo?.processedUrl || currentVideo?.url}
            timeline={timeline}
          />
          
          {/* Quick Actions */}
          <div className="quick-actions">
            <button onClick={() => handleAIAction('autoCut')}>
              Auto Cut
            </button>
            <button onClick={() => handleAIAction('generateSubtitles')}>
              Auto Subtitles
            </button>
            <button onClick={() => handleAIAction('smartCrop', { aspectRatio: '9:16' })}>
              TikTok Format
            </button>
            <button onClick={() => handleAIAction('enhance')}>
              AI Enhance
            </button>
          </div>
        </div>
        
        {/* Right Panel - Properties */}
        <div className="editor-right-panel">
          <h3>Properties</h3>
          {currentVideo && (
            <div className="video-properties">
              <p>Duration: {currentVideo.duration}s</p>
              <p>Resolution: {currentVideo.resolution}</p>
              <p>Size: {(currentVideo.size / 1024 / 1024).toFixed(2)}MB</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Bottom Timeline */}
      <Timeline 
        videoRef={videoRef}
        timeline={timeline}
        setTimeline={setTimeline}
      />
      
      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          <p>Processing video...</p>
        </div>
      )}
    </div>
  );
};

export default Editor;
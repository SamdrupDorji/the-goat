const router = require('express').Router();
const {
  generateSubtitles,
  autoCutVideo,
  smartCrop,
  removeBackground,
  enhanceAudio,
  detectScenes,
  generateHighlights
} = require('../services/aiProcessor');

// Auto-generate subtitles
router.post('/subtitles', async (req, res) => {
  try {
    const { videoId, language } = req.body;
    
    const subtitles = await generateSubtitles(videoId, language);
    
    res.json({
      success: true,
      subtitles: subtitles.text,
      timestamps: subtitles.timestamps,
      language: subtitles.language
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Auto-cut filler words and silences
router.post('/auto-cut', async (req, res) => {
  try {
    const { videoId, options } = req.body;
    
    const result = await autoCutVideo(videoId, {
      removeSilence: options.removeSilence || true,
      removeFillerWords: options.removeFillerWords || true,
      targetDuration: options.targetDuration
    });
    
    res.json({
      success: true,
      processedUrl: result.url,
      durationReduced: result.durationReduced,
      cutsMade: result.cutsMade
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Smart crop for different platforms
router.post('/smart-crop', async (req, res) => {
  try {
    const { videoId, targetAspect } = req.body;
    
    const result = await smartCrop(videoId, targetAspect);
    
    res.json({
      success: true,
      croppedUrl: result.url,
      aspectRatio: result.aspectRatio,
      focusPoints: result.focusPoints
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Background removal
router.post('/remove-background', async (req, res) => {
  try {
    const { videoId, replacement } = req.body;
    
    const result = await removeBackground(videoId, {
      background: replacement.background || 'blur',
      color: replacement.color,
      image: replacement.imageUrl
    });
    
    res.json({
      success: true,
      processedUrl: result.url,
      processingTime: result.processingTime
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI enhancement (color + audio)
router.post('/enhance', async (req, res) => {
  try {
    const { videoId, enhancements } = req.body;
    
    const result = await enhanceAudio(videoId, {
      colorCorrection: enhancements.colorCorrection,
      noiseReduction: enhancements.noiseReduction,
      volumeLeveling: enhancements.volumeLeveling,
      brightness: enhancements.brightness,
      contrast: enhancements.contrast
    });
    
    res.json({
      success: true,
      enhancedUrl: result.url,
      enhancementsApplied: result.appliedEnhancements
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Detect scenes and generate chapters
router.post('/scene-detection', async (req, res) => {
  try {
    const { videoId } = req.body;
    
    const scenes = await detectScenes(videoId);
    
    res.json({
      success: true,
      scenes: scenes.detectedScenes,
      chapters: scenes.chapters,
      thumbnails: scenes.thumbnails
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate short videos from long content
router.post('/generate-shorts', async (req, res) => {
  try {
    const { videoId, count, duration } = req.body;
    
    const shorts = await generateHighlights(videoId, {
      maxShorts: count || 3,
      maxDuration: duration || 60,
      includeTransitions: true
    });
    
    res.json({
      success: true,
      shorts: shorts.generatedVideos,
      totalDuration: shorts.totalDuration,
      highlights: shorts.highlightMoments
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
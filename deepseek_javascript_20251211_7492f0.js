const router = require('express').Router();
const multer = require('multer');
const { uploadToS3 } = require('../services/storage');
const { 
  processVideo, 
  trimVideo, 
  mergeVideos, 
  addSubtitles,
  applyFilter 
} = require('../services/videoProcessor');
const Video = require('../models/Video');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB max
});

// Upload video
router.post('/upload', upload.single('video'), async (req, res) => {
  try {
    const { userId } = req.user;
    const file = req.file;
    
    // Upload to cloud storage
    const videoUrl = await uploadToS3(file.buffer, file.originalname);
    
    // Create video record
    const video = await Video.create({
      userId,
      originalName: file.originalname,
      url: videoUrl,
      duration: 0, // Will be calculated
      status: 'uploaded'
    });
    
    // Queue for processing
    await processVideo(video._id);
    
    res.json({ 
      success: true, 
      videoId: video._id,
      message: 'Video uploaded successfully' 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Trim video
router.post('/:id/trim', async (req, res) => {
  try {
    const { start, end } = req.body;
    const { id } = req.params;
    
    const result = await trimVideo(id, start, end);
    
    res.json({ 
      success: true, 
      trimmedUrl: result.url,
      jobId: result.jobId 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Merge videos
router.post('/merge', async (req, res) => {
  try {
    const { videoIds, transitions } = req.body;
    const result = await mergeVideos(videoIds, transitions);
    
    res.json({ 
      success: true, 
      mergedUrl: result.url,
      jobId: result.jobId 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get video details
router.get('/:id', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }
    
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export video
router.post('/:id/export', async (req, res) => {
  try {
    const { format, resolution, aspectRatio } = req.body;
    const video = await Video.findById(req.params.id);
    
    // Process export based on requirements
    const exportJob = await exportVideo(video.url, {
      format,
      resolution,
      aspectRatio,
      platform: req.body.platform // 'tiktok', 'youtube', 'instagram'
    });
    
    res.json({ 
      success: true, 
      jobId: exportJob.id,
      estimatedTime: exportJob.estimatedTime 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
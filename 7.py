import torch
import numpy as np
import cv2
import whisper
from moviepy.editor import VideoFileClip
from transformers import pipeline
import torchaudio
from scenedetect import detect, ContentDetector
import rembg
from PIL import Image

class VideoAIProcessor:
    def __init__(self, device='cuda' if torch.cuda.is_available() else 'cpu'):
        self.device = device
        self.load_models()
    
    def load_models(self):
        """Load all AI models"""
        # Speech-to-text
        print("Loading Whisper model...")
        self.stt_model = whisper.load_model("base", device=self.device)
        
        # Scene detection
        self.scene_detector = ContentDetector()
        
        # Load background removal model
        self.bg_remover = rembg.new_session()
        
        # Load face detection
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        
        print(f"Models loaded on {self.device}")
    
    def transcribe_video(self, video_path, language="en"):
        """Generate subtitles from video audio"""
        try:
            # Extract audio
            video = VideoFileClip(video_path)
            audio_path = "temp_audio.wav"
            video.audio.write_audiofile(audio_path)
            
            # Transcribe
            result = self.stt_model.transcribe(
                audio_path, 
                language=language,
                task="transcribe"
            )
            
            # Format subtitles with timestamps
            subtitles = []
            for segment in result["segments"]:
                subtitles.append({
                    "start": segment["start"],
                    "end": segment["end"],
                    "text": segment["text"]
                })
            
            return {
                "text": result["text"],
                "segments": subtitles,
                "language": language
            }
            
        except Exception as e:
            print(f"Transcription error: {e}")
            return None
    
    def detect_scenes(self, video_path, threshold=30.0):
        """Detect scene changes in video"""
        try:
            video_frames = []
            cap = cv2.VideoCapture(video_path)
            
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                video_frames.append(frame)
            
            cap.release()
            
            # Detect scenes
            scene_list = detect(
                video_frames, 
                self.scene_detector, 
                threshold=threshold
            )
            
            scenes = []
            for i, scene in enumerate(scene_list):
                scenes.append({
                    "scene_id": i,
                    "start_frame": scene[0].get_frames(),
                    "end_frame": scene[1].get_frames(),
                    "start_time": scene[0].get_seconds(),
                    "end_time": scene[1].get_seconds()
                })
            
            return scenes
            
        except Exception as e:
            print(f"Scene detection error: {e}")
            return []
    
    def remove_background(self, video_path, output_path, background_type="blur"):
        """Remove or replace video background"""
        try:
            cap = cv2.VideoCapture(video_path)
            fps = int(cap.get(cv2.CAP_PROP_FPS))
            width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
            height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
            
            # Define codec and create VideoWriter
            fourcc = cv2.VideoWriter_fourcc(*'mp4v')
            out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))
            
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                
                # Convert frame to PIL Image
                pil_image = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                
                # Remove background
                result = rembg.remove(pil_image, session=self.bg_remover)
                result_np = np.array(result)
                
                if background_type == "blur":
                    # Create blurred background
                    blurred = cv2.GaussianBlur(frame, (51, 51), 0)
                    # Combine foreground with blurred background
                    mask = result_np[:, :, 3] > 0
                    frame[mask] = result_np[mask, :3]
                    frame[~mask] = blurred[~mask]
                
                out.write(frame)
            
            cap.release()
            out.release()
            
            return output_path
            
        except Exception as e:
            print(f"Background removal error: {e}")
            return None
    
    def smart_crop(self, video_path, output_path, target_aspect="9:16"):
        """Smart crop video to target aspect ratio"""
        try:
            cap = cv2.VideoCapture(video_path)
            fps = int(cap.get(cv2.CAP_PROP_FPS))
            width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
            height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
            
            # Calculate target dimensions
            if target_aspect == "9:16":
                target_width = int(height * 9 / 16)
                target_height = height
            elif target_aspect == "16:9":
                target_width = width
                target_height = int(width * 9 / 16)
            elif target_aspect == "1:1":
                target_width = min(width, height)
                target_height = target_width
            
            # Calculate crop region (center by default, could be improved with face detection)
            x = (width - target_width) // 2
            y = (height - target_height) // 2
            
            fourcc = cv2.VideoWriter_fourcc(*'mp4v')
            out = cv2.VideoWriter(output_path, fourcc, fps, (target_width, target_height))
            
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                
                # Crop frame
                cropped = frame[y:y+target_height, x:x+target_width]
                out.write(cropped)
            
            cap.release()
            out.release()
            
            return output_path
            
        except Exception as e:
            print(f"Smart crop error: {e}")
            return None
    
    def auto_cut(self, video_path, output_path, remove_silence=True, remove_filler_words=True):
        """Automatically cut silence and filler words"""
        try:
            # This is a simplified version
            # In production, you would use VAD (Voice Activity Detection)
            # and filler word detection models
            
            video = VideoFileClip(video_path)
            audio = video.audio
            
            # Detect silent parts (simplified)
            # In reality, use librosa or pydub for proper silence detection
            silent_parts = self._detect_silence(audio)
            
            # Cut silent parts
            if remove_silence and silent_parts:
                clips = []
                last_end = 0
                
                for start, end in silent_parts:
                    if start > last_end:
                        clips.append(video.subclip(last_end, start))
                    last_end = end
                
                if last_end < video.duration:
                    clips.append(video.subclip(last_end, video.duration))
                
                # Concatenate non-silent parts
                final_video = concatenate_videoclips(clips)
            else:
                final_video = video
            
            # Write output
            final_video.write_videofile(output_path)
            
            return output_path
            
        except Exception as e:
            print(f"Auto cut error: {e}")
            return None
    
    def _detect_silence(self, audio_clip, threshold=-40, min_silence_len=500):
        """Detect silent parts in audio (simplified)"""
        # This is a placeholder - implement proper silence detection
        return []
    
    def generate_highlights(self, video_path, max_shorts=3, max_duration=60):
        """Generate highlight reels from long video"""
        try:
            scenes = self.detect_scenes(video_path)
            video = VideoFileClip(video_path)
            
            highlights = []
            
            # Simple strategy: take first N scenes up to max_duration
            total_duration = 0
            for scene in scenes[:max_shorts]:
                scene_duration = scene["end_time"] - scene["start_time"]
                
                if total_duration + scene_duration <= max_duration:
                    highlight_clip = video.subclip(
                        scene["start_time"],
                        min(scene["end_time"], scene["start_time"] + max_duration - total_duration)
                    )
                    
                    highlights.append({
                        "start": scene["start_time"],
                        "end": scene["end_time"],
                        "clip": highlight_clip
                    })
                    
                    total_duration += scene_duration
                else:
                    break
            
            return highlights
            
        except Exception as e:
            print(f"Highlight generation error: {e}")
            return []
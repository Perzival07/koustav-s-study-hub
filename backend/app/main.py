from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from googleapiclient.discovery import build
from dotenv import load_dotenv
import isodate

# Load environment variables
load_dotenv()

# Import routers
from .routers import auth, users, batches, materials

# Import database and models for super admin creation
from .database import engine, Base, SessionLocal
from . import models, auth as auth_utils

app = FastAPI(title="Classes by Koustav API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(batches.router)
app.include_router(materials.router)

# YouTube API
youtube = build('youtube', 'v3', developerKey=os.getenv('YOUTUBE_API_KEY'))
CHANNEL_ID = os.getenv('YOUTUBE_CHANNEL_ID')

# Upload folder
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Create tables and super admin if needed
Base.metadata.create_all(bind=engine)

def create_super_admin():
    """Create a super admin account if none exists."""
    db = SessionLocal()
    try:
        admin = db.query(models.User).filter(models.User.role == "admin").first()
        if not admin:
            # Use environment variable or default for development
            password = os.getenv("SUPER_ADMIN_PASSWORD", "admin123")
            hashed = auth_utils.get_password_hash(password)
            super_user = models.User(
                username="superadmin",
                email="admin@example.com",
                hashed_password=hashed,
                role="admin",
                is_active=True
            )
            db.add(super_user)
            db.commit()
            print(f"Super admin created. Username: superadmin, password: {password}")
            print("Please change the password after first login.")
    finally:
        db.close()

create_super_admin()

@app.get("/")
def root():
    return {
        "message": "Classes by Koustav API",
        "status": "running",
        "endpoints": {
            "/stats": "Get channel statistics",
            "/videos": "Get latest videos",
            "/video/{video_id}": "Get specific video details"
        }
    }

@app.get("/stats")
async def get_channel_stats():
    """Get channel statistics"""
    try:
        # Get channel details
        channel_response = youtube.channels().list(
            part='statistics,snippet',
            id=CHANNEL_ID
        ).execute()

        if not channel_response['items']:
            return {"error": "Channel not found"}

        channel = channel_response['items'][0]
        stats = channel['statistics']

        return {
            "subscribers": stats.get('subscriberCount', '0'),
            "videoCount": stats.get('videoCount', '0'),
            "viewCount": stats.get('viewCount', '0'),
            "channelTitle": channel['snippet']['title'],
            "channelHandle": "@ClassesbyKoustav",
            "thumbnail": channel['snippet']['thumbnails']['default']['url'],
            "country": channel['snippet'].get('country', 'Not specified'),
            "publishedAt": channel['snippet']['publishedAt']
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/videos")
async def get_latest_videos(max_results: int = 6):
    """Get latest videos from channel"""
    try:
        # First, get the uploads playlist ID
        channel_response = youtube.channels().list(
            part='contentDetails',
            id=CHANNEL_ID
        ).execute()

        if not channel_response['items']:
            return {"error": "Channel not found"}

        uploads_playlist_id = channel_response['items'][0]['contentDetails']['relatedPlaylists']['uploads']

        # Get videos from uploads playlist
        playlist_response = youtube.playlistItems().list(
            part='snippet',
            playlistId=uploads_playlist_id,
            maxResults=max_results
        ).execute()

        videos = []
        for item in playlist_response['items']:
            video_id = item['snippet']['resourceId']['videoId']

            # Get video statistics and duration
            video_response = youtube.videos().list(
                part='statistics,contentDetails',
                id=video_id
            ).execute()

            video_stats = video_response['items'][0] if video_response['items'] else None

            # Format duration
            duration = "0:00"
            if video_stats and 'contentDetails' in video_stats:
                duration_iso = video_stats['contentDetails']['duration']
                duration_seconds = isodate.parse_duration(duration_iso).total_seconds()
                minutes = int(duration_seconds // 60)
                seconds = int(duration_seconds % 60)
                duration = f"{minutes}:{seconds:02d}"

            videos.append({
                'title': item['snippet']['title'],
                'videoId': video_id,
                'url': f"https://www.youtube.com/watch?v={video_id}",
                'thumbnail': item['snippet']['thumbnails']['high']['url'],
                'publishedAt': item['snippet']['publishedAt'],
                'description': item['snippet']['description'][:150] + '...' if len(item['snippet']['description']) > 150 else item['snippet']['description'],
                'views': video_stats['statistics']['viewCount'] if video_stats else '0',
                'duration': duration
            })

        return {"videos": videos}
    except Exception as e:
        return {"error": str(e)}

@app.get("/video/{video_id}")
async def get_video_details(video_id: str):
    """Get specific video details"""
    try:
        video_response = youtube.videos().list(
            part='snippet,statistics,contentDetails',
            id=video_id
        ).execute()

        if not video_response['items']:
            return {"error": "Video not found"}

        video = video_response['items'][0]

        # Format duration
        duration_iso = video['contentDetails']['duration']
        duration_seconds = isodate.parse_duration(duration_iso).total_seconds()
        hours = int(duration_seconds // 3600)
        minutes = int((duration_seconds % 3600) // 60)
        seconds = int(duration_seconds % 60)

        if hours > 0:
            duration = f"{hours}:{minutes:02d}:{seconds:02d}"
        else:
            duration = f"{minutes}:{seconds:02d}"

        return {
            'title': video['snippet']['title'],
            'description': video['snippet']['description'],
            'publishedAt': video['snippet']['publishedAt'],
            'views': video['statistics']['viewCount'],
            'likes': video['statistics'].get('likeCount', '0'),
            'comments': video['statistics'].get('commentCount', '0'),
            'duration': duration,
            'thumbnail': video['snippet']['thumbnails']['maxres']['url'] if 'maxres' in video['snippet']['thumbnails'] else video['snippet']['thumbnails']['high']['url']
        }
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
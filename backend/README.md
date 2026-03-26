# Backend Service for Koustav's Study Hub

This is the FastAPI backend application for the classroom portal.

## File Structure

```text
backend/
├── requirements.txt
├── app/
│   ├── __init__.py
│   ├── auth.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── routers/
│       ├── __init__.py
│       ├── auth.py
│       ├── batches.py
│       ├── materials.py
│       └── users.py
```

## Source Code

### `requirements.txt`
```text
fastapi==0.104.1
uvicorn==0.24.0
google-api-python-client==2.108.0
python-dotenv==1.0.0
isodate==0.6.1
sqlalchemy==2.0.23
python-jose[cryptography]==3.3.0
bcrypt==4.0.1
python-multipart==0.0.6
email-validator==2.1.1
```

### `app/main.py`
```python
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
```

### `app/database.py`
```python
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./classes.db")

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in SQLALCHEMY_DATABASE_URL else {}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
```

### `app/models.py`
```python
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="student")  # admin, teacher, student
    is_active = Column(Boolean, default=True)

    # Relationships
    taught_batches = relationship("Batch", back_populates="teacher", foreign_keys="Batch.teacher_id")
    memberships = relationship("BatchMembership", back_populates="student")

class Batch(Base):
    __tablename__ = "batches"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    teacher = relationship("User", back_populates="taught_batches", foreign_keys=[teacher_id])
    members = relationship("BatchMembership", back_populates="batch", cascade="all, delete-orphan")
    materials = relationship("Material", back_populates="batch", cascade="all, delete-orphan")

class BatchMembership(Base):
    __tablename__ = "batch_memberships"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    batch_id = Column(Integer, ForeignKey("batches.id"), nullable=False)
    enrolled_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("User", back_populates="memberships")
    batch = relationship("Batch", back_populates="members")

class Material(Base):
    __tablename__ = "materials"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    file_path = Column(String, nullable=False)
    batch_id = Column(Integer, ForeignKey("batches.id"), nullable=False)
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    batch = relationship("Batch", back_populates="materials")
    uploader = relationship("User")
```

### `app/schemas.py`
```python
from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

# User schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr
    role: str = "student"

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserInDB(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

class UserOut(UserInDB):
    pass

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str

# Batch schemas
class BatchBase(BaseModel):
    name: str
    description: Optional[str] = None

class BatchCreate(BatchBase):
    teacher_id: int

class BatchOut(BatchBase):
    id: int
    teacher_id: int
    created_at: datetime
    teacher: Optional[UserOut] = None

    class Config:
        from_attributes = True

class MaterialBase(BaseModel):
    title: str
    description: Optional[str] = None

class MaterialOut(MaterialBase):
    id: int
    file_path: str
    batch_id: int
    uploaded_by: int
    uploaded_at: datetime
    uploader: Optional[UserOut] = None

    class Config:
        from_attributes = True

class BatchDetail(BatchOut):
    members: List[UserOut] = []
    materials: List[MaterialOut] = []

# Membership schemas
class MembershipCreate(BaseModel):
    student_id: int

class MaterialCreate(MaterialBase):
    batch_id: int
```

### `app/auth.py`
```python
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import bcrypt
from fastapi.security import OAuth2PasswordBearer
import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 1 day

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain text password against a bcrypt hash."""
    # Convert strings to bytes
    plain_bytes = plain_password.encode('utf-8')
    hashed_bytes = hashed_password.encode('utf-8')
    return bcrypt.checkpw(plain_bytes, hashed_bytes)

def get_password_hash(password: str) -> str:
    """Hash a password using bcrypt."""
    # bcrypt automatically truncates to 72 bytes; we'll encode to bytes.
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None

from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session
from .database import SessionLocal
from . import models

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    username = payload.get("sub")
    if not username:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user
```

### `app/routers/auth.py`
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import schemas, models, auth
from ..database import SessionLocal, engine

router = APIRouter(prefix="/auth", tags=["authentication"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/register", response_model=schemas.UserOut)
def register(
    user: schemas.UserCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)  # requires login
):
    # Only admins can create new users
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can create new users")

    # Check if user exists
    db_user = db.query(models.User).filter(
        (models.User.username == user.username) | (models.User.email == user.email)
    ).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username or email already registered")

    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password,
        role=user.role,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@router.post("/login", response_model=schemas.Token)
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if not db_user or not auth.verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    access_token = auth.create_access_token(data={"sub": db_user.username, "role": db_user.role, "id": db_user.id})
    return {"access_token": access_token, "token_type": "bearer"}
```

### `app/routers/users.py`
```python
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, models, auth
from ..database import SessionLocal
from typing import List

router = APIRouter(prefix="/users", tags=["users"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Dependency to get current user from token
def get_current_user(token: str = Depends(auth.oauth2_scheme), db: Session = Depends(get_db)):
    payload = auth.decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    username = payload.get("sub")
    if not username:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

@router.get("/me", response_model=schemas.UserOut)
def read_users_me(current_user: models.User = Depends(get_current_user)):
    return current_user

@router.get("/", response_model=List[schemas.UserOut])
def read_all_users(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(models.User).all()
```

### `app/routers/batches.py`
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List
from .. import schemas, models, auth
from ..database import SessionLocal
from .users import get_current_user

router = APIRouter(prefix="/batches", tags=["batches"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=schemas.BatchOut)
def create_batch(
    batch: schemas.BatchCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role not in ["admin", "teacher"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    # Ensure teacher exists
    teacher = db.query(models.User).filter(models.User.id == batch.teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")
    if current_user.role != "admin" and current_user.id != batch.teacher_id:
        raise HTTPException(status_code=403, detail="You can only create batches for yourself")
    db_batch = models.Batch(**batch.model_dump())
    db.add(db_batch)
    db.commit()
    db.refresh(db_batch)
    return db_batch

@router.get("/", response_model=List[schemas.BatchOut])
def list_batches(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role == "admin":
        batches = db.query(models.Batch).all()
    elif current_user.role == "teacher":
        batches = db.query(models.Batch).filter(models.Batch.teacher_id == current_user.id).all()
    else:  # student
        # Get batches where student is enrolled
        batches = db.query(models.Batch).join(models.BatchMembership).filter(
            models.BatchMembership.student_id == current_user.id
        ).all()
    return batches

@router.get("/{batch_id}", response_model=schemas.BatchDetail)
def get_batch_detail(
    batch_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    batch = db.query(models.Batch).filter(models.Batch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    # Check permission
    if current_user.role == "admin":
        pass
    elif current_user.role == "teacher":
        if batch.teacher_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not your batch")
    else:  # student
        membership = db.query(models.BatchMembership).filter(
            models.BatchMembership.batch_id == batch_id,
            models.BatchMembership.student_id == current_user.id
        ).first()
        if not membership:
            raise HTTPException(status_code=403, detail="You are not enrolled in this batch")
    # Load relationships
    batch = db.query(models.Batch).options(
        joinedload(models.Batch.teacher),
        joinedload(models.Batch.members).joinedload(models.BatchMembership.student),
        joinedload(models.Batch.materials).joinedload(models.Material.uploader)
    ).filter(models.Batch.id == batch_id).first()
    
    # Return a custom dictionary or ensure the response model matches
    # Pydantic is much happier with this:
    result = {
        "id": batch.id,
        "name": batch.name,
        "description": batch.description,
        "teacher_id": batch.teacher_id,
        "created_at": batch.created_at,
        "teacher": batch.teacher,
        "members": [m.student for m in batch.members],
        "materials": batch.materials
    }
    
    return result

@router.post("/{batch_id}/enroll")
def enroll_student(
    batch_id: int,
    enrollment: schemas.MembershipCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Only admin or teacher of this batch can enroll
    batch = db.query(models.Batch).filter(models.Batch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if current_user.role != "admin" and batch.teacher_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    # Check if student exists
    student = db.query(models.User).filter(models.User.id == enrollment.student_id).first()
    if not student or student.role != "student":
        raise HTTPException(status_code=404, detail="Student not found")
    # Check if already enrolled
    existing = db.query(models.BatchMembership).filter(
        models.BatchMembership.batch_id == batch_id,
        models.BatchMembership.student_id == enrollment.student_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Student already enrolled")
    membership = models.BatchMembership(batch_id=batch_id, student_id=enrollment.student_id)
    db.add(membership)
    db.commit()
    return {"message": "Student enrolled successfully"}
```

### `app/routers/materials.py`
```python
import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session, joinedload
from .. import schemas, models, auth
from ..database import SessionLocal
from .users import get_current_user
from typing import List

router = APIRouter(prefix="/materials", tags=["materials"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/upload", response_model=schemas.MaterialOut)
async def upload_material(
    title: str = Form(...),
    description: str = Form(None),
    batch_id: int = Form(...),
    file: UploadFile = File(...),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check batch exists and user has permission
    batch = db.query(models.Batch).filter(models.Batch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if current_user.role not in ["admin", "teacher"] or (current_user.role == "teacher" and batch.teacher_id != current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized")
    # Save file
    file_path = os.path.join(UPLOAD_DIR, f"{batch_id}_{file.filename}")
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    # Create database entry
    material = models.Material(
        title=title,
        description=description,
        file_path=file_path,
        batch_id=batch_id,
        uploaded_by=current_user.id
    )
    db.add(material)
    db.commit()
    db.refresh(material)
    # Load uploader info
    material.uploader = current_user
    return material

@router.get("/batch/{batch_id}", response_model=List[schemas.MaterialOut])
def get_batch_materials(
    batch_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check permission
    batch = db.query(models.Batch).filter(models.Batch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if current_user.role == "admin":
        pass
    elif current_user.role == "teacher":
        if batch.teacher_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not your batch")
    else:  # student
        membership = db.query(models.BatchMembership).filter(
            models.BatchMembership.batch_id == batch_id,
            models.BatchMembership.student_id == current_user.id
        ).first()
        if not membership:
            raise HTTPException(status_code=403, detail="Not enrolled")
    materials = db.query(models.Material).options(joinedload(models.Material.uploader)).filter(models.Material.batch_id == batch_id).all()
    return materials
```

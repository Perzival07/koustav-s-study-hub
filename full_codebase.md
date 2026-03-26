# Classes by Koustav - Complete Codebase

This document contains the full file structure and source code for both the **Frontend (React/Vite)** and **Backend (FastAPI)**.

## Project Structure

```text
koustav-s-study-hub/
├── frontend/
│   ├── public/
│   │   ├── _redirects
│   │   └── ... (assets)
│   ├── src/
│   │   ├── components/
│   │   │   ├── frontend/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Hero.tsx
│   │   │   │   ├── About.tsx
│   │   │   │   ├── Differentiators.tsx
│   │   │   │   ├── Subjects.tsx
│   │   │   │   ├── SubjectModal.tsx
│   │   │   │   ├── YouTubeSection.tsx
│   │   │   │   ├── Contact.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── NavLink.tsx
│   │   │   │   └── ParticlesBackground.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── contexts/
│   │   │   ├── AuthContext.tsx
│   │   │   ├── LanguageContext.tsx
│   │   │   └── ThemeContext.tsx
│   │   ├── locales/
│   │   │   ├── en.ts
│   │   │   └── bn.ts
│   │   ├── pages/
│   │   │   ├── Index.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── CreateBatch.tsx
│   │   │   ├── BatchDetail.tsx
│   │   │   ├── ManageStudents.tsx
│   │   │   ├── AdminCreateUser.tsx
│   │   │   └── NotFound.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.ts
│   └── vite.config.ts
└── backend/
    ├── app/
    │   ├── routers/
    │   │   ├── auth.py
    │   │   ├── users.py
    │   │   ├── batches.py
    │   │   ├── materials.py
    │   │   └── __init__.py
    │   ├── auth.py
    │   ├── database.py
    │   ├── main.py
    │   ├── models.py
    │   ├── schemas.py
    │   └── __init__.py
    ├── requirements.txt
    └── .env
```

---

## Backend Code

### `backend/requirements.txt`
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

### `backend/app/main.py`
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
    db = SessionLocal()
    try:
        admin = db.query(models.User).filter(models.User.role == "admin").first()
        if not admin:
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
    finally:
        db.close()

create_super_admin()

@app.get("/")
def root():
    return {"message": "Classes by Koustav API", "status": "running"}

@app.get("/stats")
async def get_channel_stats():
    try:
        channel_response = youtube.channels().list(part='statistics,snippet', id=CHANNEL_ID).execute()
        if not channel_response['items']: return {"error": "Channel not found"}
        channel = channel_response['items'][0]
        stats = channel['statistics']
        return {
            "subscribers": stats.get('subscriberCount', '0'),
            "videoCount": stats.get('videoCount', '0'),
            "viewCount": stats.get('viewCount', '0'),
            "channelTitle": channel['snippet']['title'],
            "publishedAt": channel['snippet']['publishedAt']
        }
    except Exception as e: return {"error": str(e)}

@app.get("/videos")
async def get_latest_videos(max_results: int = 6):
    try:
        channel_response = youtube.channels().list(part='contentDetails', id=CHANNEL_ID).execute()
        uploads_playlist_id = channel_response['items'][0]['contentDetails']['relatedPlaylists']['uploads']
        playlist_response = youtube.playlistItems().list(part='snippet', playlistId=uploads_playlist_id, maxResults=max_results).execute()
        videos = []
        for item in playlist_response['items']:
            video_id = item['snippet']['resourceId']['videoId']
            video_response = youtube.videos().list(part='statistics,contentDetails', id=video_id).execute()
            video_stats = video_response['items'][0] if video_response['items'] else None
            duration = "0:00"
            if video_stats and 'contentDetails' in video_stats:
                duration_iso = video_stats['contentDetails']['duration']
                duration_seconds = isodate.parse_duration(duration_iso).total_seconds()
                duration = f"{int(duration_seconds // 60)}:{int(duration_seconds % 60):02d}"
            videos.append({
                'title': item['snippet']['title'],
                'videoId': video_id,
                'url': f"https://www.youtube.com/watch?v={video_id}",
                'thumbnail': item['snippet']['thumbnails']['high']['url'],
                'publishedAt': item['snippet']['publishedAt'],
                'views': video_stats['statistics']['viewCount'] if video_stats else '0',
                'duration': duration
            })
        return {"videos": videos}
    except Exception as e: return {"error": str(e)}
```

### `backend/app/database.py`
```python
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./classes.db")
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in SQLALCHEMY_DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
```

### `backend/app/models.py`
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
    role = Column(String, default="student")
    is_active = Column(Boolean, default=True)
    taught_batches = relationship("Batch", back_populates="teacher", foreign_keys="Batch.teacher_id")
    memberships = relationship("BatchMembership", back_populates="student")

class Batch(Base):
    __tablename__ = "batches"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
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

### `backend/app/schemas.py`
```python
from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

class UserBase(BaseModel):
    username: str
    email: EmailStr
    role: str = "student"

class UserCreate(UserBase):
    password: str

class UserOut(UserBase):
    id: int
    is_active: bool
    class Config: from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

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
    class Config: from_attributes = True

class MaterialOut(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    file_path: str
    batch_id: int
    uploaded_by: int
    uploaded_at: datetime
    uploader: Optional[UserOut] = None
    class Config: from_attributes = True

class BatchDetail(BatchOut):
    members: List[UserOut] = []
    materials: List[MaterialOut] = []

class MembershipCreate(BaseModel):
    student_id: int
```

### `backend/app/auth.py`
```python
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import bcrypt
from fastapi.security import OAuth2PasswordBearer
from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
import os
from .database import SessionLocal
from . import models

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440 
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def verify_password(plain, hashed):
    return bcrypt.checkpw(plain.encode('utf-8'), hashed.encode('utf-8'))

def get_password_hash(password):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_db():
    db = SessionLocal()
    try: yield db
    finally: db.close()

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if not username: raise HTTPException(401)
        user = db.query(models.User).filter(models.User.username == username).first()
        if not user: raise HTTPException(401)
        return user
    except JWTError: raise HTTPException(401)
```

---

## Frontend Code

### `frontend/src/App.tsx`
```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { LanguageProvider } from "./contexts/LanguageContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Login from "./pages/Login.tsx";
import AdminCreateUser from "./pages/AdminCreateUser.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import CreateBatch from "./pages/CreateBatch.tsx";
import BatchDetail from "./pages/BatchDetail.tsx";
import ManageStudents from "./pages/ManageStudents.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/create-batch" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><CreateBatch /></ProtectedRoute>} />
              <Route path="/batch/:id" element={<ProtectedRoute><BatchDetail /></ProtectedRoute>} />
              <Route path="/batch/:id/manage-students" element={<ProtectedRoute allowedRoles={['teacher', 'admin']}><ManageStudents /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminCreateUser /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
```

### `frontend/src/pages/Dashboard.tsx`
```tsx
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { token, user, logout } = useAuth();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBatches = async () => {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/batches`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setBatches(await res.json());
      setLoading(false);
    };
    fetchBatches();
  }, [token]);

  return (
    <div className="container max-w-5xl mx-auto px-4 py-8 mt-20">
      <h1 className="text-3xl font-bold mb-8 flex justify-between items-center">
        My Batches
        <button onClick={logout} className="text-sm border border-border px-3 py-1.5 rounded hover:bg-muted transition">Logout</button>
      </h1>
      <div className="flex gap-4 mb-6">
        {user?.role !== 'student' && <Link to="/create-batch" className="bg-primary text-white px-4 py-2 rounded">+ Create Batch</Link>}
        {user?.role === 'admin' && <Link to="/admin/users" className="bg-accent text-white px-4 py-2 rounded">Manage Users</Link>}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {batches.map(b => (
          <Link key={b.id} to={`/batch/${b.id}`} className="border p-5 rounded-xl hover:shadow-md bg-card">
            <h2 className="text-xl font-semibold">{b.name}</h2>
            <p className="text-muted-foreground mt-2 line-clamp-3">{b.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
```

### `frontend/src/components/frontend/Header.tsx`
```tsx
import { useState, useEffect } from "react";
import { Menu, X, Globe, Moon, Sun } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

const Header = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: t.nav.about, href: "#about" },
    { name: t.nav.subjects, href: "#subjects" },
    { name: t.nav.contact, href: "#contact" },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-background/80 backdrop-blur-md border-b border-border py-3' : 'bg-transparent py-5'}`}>
      <nav className="container max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-center">
        <a href="/" className="text-xl font-bold tracking-tighter text-foreground group">
          CLASSES BY <span className="text-accent group-hover:text-blue-500 transition-colors">KOUSTAV</span>
        </a>
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a key={link.name} href={link.href} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest">{link.name}</a>
          ))}
          <div className="flex items-center gap-4 border-l border-border pl-6">
            <button onClick={toggleLanguage} className="p-2 hover:bg-muted rounded-full transition-colors flex items-center gap-2"><Globe className="w-4 h-4" /><span className="text-xs font-bold">{language.toUpperCase()}</span></button>
            <button onClick={toggleTheme} className="p-2 hover:bg-muted rounded-full transition-colors">{theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
          </div>
        </div>
        <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>{isOpen ? <X /> : <Menu />}</button>
      </nav>
    </header>
  );
};

export default Header;
```
*(Note: Remaining frontend components and pages follow the same pattern of using LanguageContext and AuthContext.)*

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

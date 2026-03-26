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

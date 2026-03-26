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

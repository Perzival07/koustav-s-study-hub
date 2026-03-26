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


from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
    Float,
    ForeignKey,
    UniqueConstraint
)

from sqlalchemy.orm import declarative_base, sessionmaker, Session

from pydantic import BaseModel, ConfigDict, Field

from typing import Optional, Literal


# ================================================
# 1. DATABASE CONFIGURATION
# ================================================

DATABASE_URL = "sqlite:///./saksham.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


# ================================================
# 2. STUDENT DATABASE MODEL
# ================================================

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)
    rollNo = Column(String(30), unique=True, nullable=False, index=True)
    department = Column(String(100), nullable=False)
    year = Column(String(30), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    status = Column(String(20), default="Active")


# ================================================
# 3. ACADEMIC RECORD DATABASE MODEL
# ================================================

class AcademicRecord(Base):
    __tablename__ = "academic_records"

    id = Column(Integer, primary_key=True, index=True)

    student_id = Column(
        Integer,
        ForeignKey("students.id"),
        nullable=False,
        index=True
    )

    semester = Column(Integer, nullable=False)
    academic_year = Column(String(20), nullable=False)

    sgpa = Column(Float, nullable=False)
    cgpa = Column(Float, nullable=True)
    percentage = Column(Float, nullable=True)

    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "semester",
            "academic_year",
            name="unique_student_semester_year"
        ),
    )


# ================================================
# 4. TECHNICAL SKILLS DATABASE MODEL
# ================================================

class TechnicalSkill(Base):
    __tablename__ = "technical_skills"

    id = Column(Integer, primary_key=True, index=True)

    student_id = Column(
        Integer,
        ForeignKey("students.id"),
        nullable=False,
        index=True
    )

    skill_name = Column(String(100), nullable=False)
    category = Column(String(100), nullable=False)
    proficiency = Column(String(30), nullable=False)

    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "skill_name",
            name="unique_student_skill"
        ),
    )


# Create all database tables automatically.
# Existing student and academic tables are preserved.
Base.metadata.create_all(bind=engine)


# ================================================
# 5. PROFICIENCY SCORING SYSTEM
# ================================================

PROFICIENCY_SCORES = {
    "Beginner": 20,
    "Basic": 40,
    "Intermediate": 60,
    "Advanced": 80,
    "Expert": 100
}


def prepare_skill_response(skill):

    return {
        "id": skill.id,
        "student_id": skill.student_id,
        "skill_name": skill.skill_name,
        "category": skill.category,
        "proficiency": skill.proficiency,
        "skill_score": PROFICIENCY_SCORES[skill.proficiency]
    }


# ================================================
# 6. PYDANTIC STUDENT SCHEMAS
# ================================================

class StudentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    rollNo: str = Field(min_length=1, max_length=30)
    department: str = Field(min_length=2, max_length=100)
    year: str
    email: str = Field(min_length=5, max_length=150)


class StudentUpdate(BaseModel):
    name: Optional[str] = None
    rollNo: Optional[str] = None
    department: Optional[str] = None
    year: Optional[str] = None
    email: Optional[str] = None
    status: Optional[str] = None


class StudentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    rollNo: str
    department: str
    year: str
    email: str
    status: str


# ================================================
# 7. PYDANTIC ACADEMIC SCHEMAS
# ================================================

class AcademicCreate(BaseModel):
    semester: int = Field(ge=1, le=12)
    academic_year: str = Field(min_length=4, max_length=20)

    sgpa: float = Field(ge=0, le=10)
    cgpa: Optional[float] = Field(default=None, ge=0, le=10)
    percentage: Optional[float] = Field(default=None, ge=0, le=100)


class AcademicUpdate(BaseModel):
    semester: Optional[int] = Field(default=None, ge=1, le=12)

    academic_year: Optional[str] = Field(
        default=None,
        min_length=4,
        max_length=20
    )

    sgpa: Optional[float] = Field(default=None, ge=0, le=10)
    cgpa: Optional[float] = Field(default=None, ge=0, le=10)
    percentage: Optional[float] = Field(default=None, ge=0, le=100)


class AcademicResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    semester: int
    academic_year: str
    sgpa: float
    cgpa: Optional[float]
    percentage: Optional[float]


# ================================================
# 8. PYDANTIC TECHNICAL SKILL SCHEMAS
# ================================================

class TechnicalSkillCreate(BaseModel):
    skill_name: str = Field(min_length=1, max_length=100)
    category: str = Field(min_length=2, max_length=100)

    proficiency: Literal[
        "Beginner",
        "Basic",
        "Intermediate",
        "Advanced",
        "Expert"
    ]


class TechnicalSkillUpdate(BaseModel):
    skill_name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    category: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    proficiency: Optional[
        Literal[
            "Beginner",
            "Basic",
            "Intermediate",
            "Advanced",
            "Expert"
        ]
    ] = None


# ================================================
# 9. FASTAPI APPLICATION
# ================================================

app = FastAPI(
    title="SAKSHAM API",
    description="Student Competency Analysis System",
    version="1.2.0"
)


# ================================================
# 10. CORS CONFIGURATION
# ================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ================================================
# 11. DATABASE SESSION
# ================================================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# ================================================
# 12. HOME API
# ================================================

@app.get("/")
def home():

    return {
        "message": "Welcome to SAKSHAM API!",
        "status": "Backend is running"
    }


# ================================================
# 13. GET ALL STUDENTS
# ================================================

@app.get("/students", response_model=list[StudentResponse])
def get_students(db: Session = Depends(get_db)):

    students = db.query(Student).order_by(
        Student.id.desc()
    ).all()

    return students


# ================================================
# 14. ADD NEW STUDENT
# ================================================

@app.post("/students", response_model=StudentResponse, status_code=201)
def add_student(student: StudentCreate, db: Session = Depends(get_db)):

    existing_roll = db.query(Student).filter(
        Student.rollNo == student.rollNo
    ).first()

    if existing_roll:
        raise HTTPException(
            status_code=409,
            detail="Roll number already exists"
        )

    existing_email = db.query(Student).filter(
        Student.email == student.email
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=409,
            detail="Email already exists"
        )

    new_student = Student(
        name=student.name,
        rollNo=student.rollNo,
        department=student.department,
        year=student.year,
        email=student.email,
        status="Active"
    )

    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    return new_student


# ================================================
# 15. GET STUDENT BY ID
# ================================================

@app.get("/students/{student_id}", response_model=StudentResponse)
def get_student(student_id: int, db: Session = Depends(get_db)):

    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return student


# ================================================
# 16. UPDATE STUDENT
# ================================================

@app.put("/students/{student_id}", response_model=StudentResponse)
def update_student(
    student_id: int,
    updated_data: StudentUpdate,
    db: Session = Depends(get_db)
):

    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    changes = updated_data.model_dump(exclude_unset=True)

    for field, value in changes.items():

        if value is not None:

            if isinstance(value, str) and not value.strip():
                raise HTTPException(
                    status_code=422,
                    detail=f"{field} cannot be empty"
                )

            if field == "rollNo":

                duplicate = db.query(Student).filter(
                    Student.rollNo == value,
                    Student.id != student_id
                ).first()

                if duplicate:
                    raise HTTPException(
                        status_code=409,
                        detail="Roll number already exists"
                    )

            if field == "email":

                duplicate = db.query(Student).filter(
                    Student.email == value,
                    Student.id != student_id
                ).first()

                if duplicate:
                    raise HTTPException(
                        status_code=409,
                        detail="Email already exists"
                    )

            setattr(student, field, value)

    db.commit()
    db.refresh(student)

    return student


# ================================================
# 17. DELETE STUDENT
# ================================================

@app.delete("/students/{student_id}")
def delete_student(student_id: int, db: Session = Depends(get_db)):

    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    # Delete academic records first
    db.query(AcademicRecord).filter(
        AcademicRecord.student_id == student_id
    ).delete(synchronize_session=False)

    # Delete technical skills first
    db.query(TechnicalSkill).filter(
        TechnicalSkill.student_id == student_id
    ).delete(synchronize_session=False)

    db.delete(student)
    db.commit()

    return {
        "message": "Student deleted successfully"
    }


# ================================================
# 18. GET ALL ACADEMIC RECORDS
# ================================================

@app.get("/academics", response_model=list[AcademicResponse])
def get_all_academics(db: Session = Depends(get_db)):

    records = db.query(AcademicRecord).order_by(
        AcademicRecord.student_id,
        AcademicRecord.semester
    ).all()

    return records


# ================================================
# 19. GET ACADEMIC RECORDS OF ONE STUDENT
# ================================================

@app.get(
    "/students/{student_id}/academics",
    response_model=list[AcademicResponse]
)
def get_student_academics(
    student_id: int,
    db: Session = Depends(get_db)
):

    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    records = db.query(AcademicRecord).filter(
        AcademicRecord.student_id == student_id
    ).order_by(AcademicRecord.semester).all()

    return records


# ================================================
# 20. ADD ACADEMIC RECORD
# ================================================

@app.post(
    "/students/{student_id}/academics",
    response_model=AcademicResponse,
    status_code=201
)
def add_academic_record(
    student_id: int,
    academic: AcademicCreate,
    db: Session = Depends(get_db)
):

    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    duplicate = db.query(AcademicRecord).filter(
        AcademicRecord.student_id == student_id,
        AcademicRecord.semester == academic.semester,
        AcademicRecord.academic_year == academic.academic_year
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="Academic record already exists for this semester and year"
        )

    new_record = AcademicRecord(
        student_id=student_id,
        semester=academic.semester,
        academic_year=academic.academic_year,
        sgpa=academic.sgpa,
        cgpa=academic.cgpa,
        percentage=academic.percentage
    )

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


# ================================================
# 21. UPDATE ACADEMIC RECORD
# ================================================

@app.put("/academics/{record_id}", response_model=AcademicResponse)
def update_academic_record(
    record_id: int,
    updated_data: AcademicUpdate,
    db: Session = Depends(get_db)
):

    record = db.query(AcademicRecord).filter(
        AcademicRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Academic record not found"
        )

    changes = updated_data.model_dump(exclude_unset=True)

    for field, value in changes.items():

        if value is not None:

            if isinstance(value, str) and not value.strip():
                raise HTTPException(
                    status_code=422,
                    detail=f"{field} cannot be empty"
                )

            setattr(record, field, value)

    duplicate = db.query(AcademicRecord).filter(
        AcademicRecord.student_id == record.student_id,
        AcademicRecord.semester == record.semester,
        AcademicRecord.academic_year == record.academic_year,
        AcademicRecord.id != record_id
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="Another record already exists for this semester and year"
        )

    db.commit()
    db.refresh(record)

    return record


# ================================================
# 22. DELETE ACADEMIC RECORD
# ================================================

@app.delete("/academics/{record_id}")
def delete_academic_record(
    record_id: int,
    db: Session = Depends(get_db)
):

    record = db.query(AcademicRecord).filter(
        AcademicRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Academic record not found"
        )

    db.delete(record)
    db.commit()

    return {
        "message": "Academic record deleted successfully"
    }


# ================================================
# 23. ACADEMIC COMPETENCY ANALYSIS
# ================================================

@app.get("/academic-competency")
def get_academic_competency(db: Session = Depends(get_db)):

    students = db.query(Student).order_by(Student.id).all()

    results = []

    for student in students:

        records = db.query(AcademicRecord).filter(
            AcademicRecord.student_id == student.id
        ).order_by(AcademicRecord.semester).all()

        if not records:

            results.append({
                "student_id": student.id,
                "name": student.name,
                "rollNo": student.rollNo,
                "department": student.department,
                "year": student.year,
                "semester_count": 0,
                "average_sgpa": None,
                "academic_score": None,
                "weighted_contribution": None,
                "assessment_status": "Not Assessed",
                "semester_records": []
            })

            continue

        total_sgpa = sum(
            record.sgpa for record in records
        )

        average_sgpa = total_sgpa / len(records)

        academic_score = (average_sgpa / 10) * 100

        weighted_contribution = academic_score * 0.25

        semester_records = []

        for record in records:

            semester_records.append({
                "semester": record.semester,
                "academic_year": record.academic_year,
                "sgpa": record.sgpa
            })

        results.append({
            "student_id": student.id,
            "name": student.name,
            "rollNo": student.rollNo,
            "department": student.department,
            "year": student.year,
            "semester_count": len(records),
            "average_sgpa": round(average_sgpa, 2),
            "academic_score": round(academic_score, 2),
            "weighted_contribution": round(
                weighted_contribution, 2
            ),
            "assessment_status": "Assessed",
            "semester_records": semester_records
        })

    return results


# ================================================
# 24. GET ALL TECHNICAL SKILLS
# ================================================

@app.get("/technical-skills")
def get_all_technical_skills(db: Session = Depends(get_db)):

    skills = db.query(TechnicalSkill).order_by(
        TechnicalSkill.student_id,
        TechnicalSkill.id
    ).all()

    return [
        prepare_skill_response(skill)
        for skill in skills
    ]


# ================================================
# 25. GET TECHNICAL SKILLS OF ONE STUDENT
# ================================================

@app.get("/students/{student_id}/technical-skills")
def get_student_technical_skills(
    student_id: int,
    db: Session = Depends(get_db)
):

    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    skills = db.query(TechnicalSkill).filter(
        TechnicalSkill.student_id == student_id
    ).order_by(TechnicalSkill.id).all()

    return [
        prepare_skill_response(skill)
        for skill in skills
    ]


# ================================================
# 26. ADD TECHNICAL SKILL
# ================================================

@app.post(
    "/students/{student_id}/technical-skills",
    status_code=201
)
def add_technical_skill(
    student_id: int,
    skill: TechnicalSkillCreate,
    db: Session = Depends(get_db)
):

    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    skill_name = skill.skill_name.strip()
    category = skill.category.strip()

    if not skill_name or not category:
        raise HTTPException(
            status_code=422,
            detail="Skill name and category cannot be empty"
        )

    existing_skill = db.query(TechnicalSkill).filter(
        TechnicalSkill.student_id == student_id,
        TechnicalSkill.skill_name.ilike(skill_name)
    ).first()

    if existing_skill:
        raise HTTPException(
            status_code=409,
            detail="This skill already exists for this student"
        )

    new_skill = TechnicalSkill(
        student_id=student_id,
        skill_name=skill_name,
        category=category,
        proficiency=skill.proficiency
    )

    db.add(new_skill)
    db.commit()
    db.refresh(new_skill)

    return prepare_skill_response(new_skill)


# ================================================
# 27. UPDATE TECHNICAL SKILL
# ================================================

@app.put("/technical-skills/{skill_id}")
def update_technical_skill(
    skill_id: int,
    updated_data: TechnicalSkillUpdate,
    db: Session = Depends(get_db)
):

    skill = db.query(TechnicalSkill).filter(
        TechnicalSkill.id == skill_id
    ).first()

    if not skill:
        raise HTTPException(
            status_code=404,
            detail="Technical skill not found"
        )

    changes = updated_data.model_dump(exclude_unset=True)

    for field, value in changes.items():

        if value is not None:

            if isinstance(value, str):

                value = value.strip()

                if not value:
                    raise HTTPException(
                        status_code=422,
                        detail=f"{field} cannot be empty"
                    )

            if field == "skill_name":

                duplicate = db.query(TechnicalSkill).filter(
                    TechnicalSkill.student_id == skill.student_id,
                    TechnicalSkill.skill_name.ilike(value),
                    TechnicalSkill.id != skill_id
                ).first()

                if duplicate:
                    raise HTTPException(
                        status_code=409,
                        detail="This skill already exists for this student"
                    )

            setattr(skill, field, value)

    db.commit()
    db.refresh(skill)

    return prepare_skill_response(skill)


# ================================================
# 28. DELETE TECHNICAL SKILL
# ================================================

@app.delete("/technical-skills/{skill_id}")
def delete_technical_skill(
    skill_id: int,
    db: Session = Depends(get_db)
):

    skill = db.query(TechnicalSkill).filter(
        TechnicalSkill.id == skill_id
    ).first()

    if not skill:
        raise HTTPException(
            status_code=404,
            detail="Technical skill not found"
        )

    db.delete(skill)
    db.commit()

    return {
        "message": "Technical skill deleted successfully"
    }


# ================================================
# 29. TECHNICAL COMPETENCY ANALYSIS
# ================================================

@app.get("/technical-competency")
def get_technical_competency(db: Session = Depends(get_db)):

    students = db.query(Student).order_by(Student.id).all()

    results = []

    for student in students:

        skills = db.query(TechnicalSkill).filter(
            TechnicalSkill.student_id == student.id
        ).order_by(TechnicalSkill.id).all()

        # Student has no technical skills
        if not skills:

            results.append({
                "student_id": student.id,
                "name": student.name,
                "rollNo": student.rollNo,
                "department": student.department,
                "year": student.year,
                "skill_count": 0,
                "technical_score": None,
                "weighted_contribution": None,
                "assessment_status": "Not Assessed",
                "skills": []
            })

            continue

        # Calculate average skill score
        total_score = sum(
            PROFICIENCY_SCORES[skill.proficiency]
            for skill in skills
        )

        technical_score = total_score / len(skills)

        # Weighted contribution out of 25
        weighted_contribution = technical_score * 0.25

        skill_details = []

        for skill in skills:

            skill_details.append({
                "id": skill.id,
                "skill_name": skill.skill_name,
                "category": skill.category,
                "proficiency": skill.proficiency,
                "skill_score": PROFICIENCY_SCORES[skill.proficiency]
            })

        results.append({
            "student_id": student.id,
            "name": student.name,
            "rollNo": student.rollNo,
            "department": student.department,
            "year": student.year,
            "skill_count": len(skills),
            "technical_score": round(technical_score, 2),
            "weighted_contribution": round(
                weighted_contribution, 2
            ),
            "assessment_status": "Assessed",
            "skills": skill_details
        })

    return results

# SAKSHAM
### Smart Student Competency Analysis & Profile Scoring System

**SAKSHAM — Track Your Growth, Shape Your Future.**

SAKSHAM is a student competency analysis and profile scoring system designed to help educational institutions understand, evaluate, and monitor students' overall development.

The platform brings academic performance, technical skills, projects, internships, certifications, achievements, soft skills, and extracurricular activities together to provide a structured view of student competencies.

Instead of focusing only on academic marks, SAKSHAM aims to provide a broader picture of student growth and placement readiness through data-driven analysis and visual dashboards.

---

## 1. Problem Statement

Traditional student evaluation systems primarily focus on academic performance. However, academic marks alone cannot represent a student's complete capabilities.

Important aspects such as technical knowledge, practical experience, project development, communication skills, and extracurricular participation are equally important.

SAKSHAM addresses this gap by providing a centralized platform for collecting student information and analysing different competency areas through a weighted scoring approach.

---

## 2. Project Objectives

- Maintain centralized student profiles.
- Record and analyse semester-wise academic performance.
- Evaluate different student competency areas.
- Calculate competency scores using a weighted scoring algorithm.
- Provide visual representations of student performance.
- Help institutions identify students' strengths and areas requiring improvement.
- Support data-driven academic and placement-readiness analysis.

---

## 3. Key Features

### Student Management
- Add new student profiles.
- View student information.
- Update student details.
- Delete student records.
- Search and manage student profiles.

### Academic Performance Analysis
- Maintain semester-wise academic records.
- Store SGPA and CGPA information.
- Calculate average SGPA.
- Generate academic competency scores.
- View individual student academic performance.

### Competency Analysis
Evaluate students across multiple competency categories using a weighted scoring model.

### Interactive Dashboard
- Student statistics.
- Competency overview.
- Performance visualizations.
- Graphical representation of student data.

### Database Integration
- Store student information using SQLite.
- Manage records through SQLAlchemy.
- Connect frontend operations with backend APIs.

---

## 4. Competency Scoring Model

SAKSHAM uses a weighted scoring algorithm to calculate an overall student competency score.

| Competency Category | Weight |
|---|---:|
| Academic Performance | 25% |
| Technical Skills | 25% |
| Projects | 15% |
| Internship | 10% |
| Certifications | 5% |
| Achievements | 5% |
| Soft Skills | 10% |
| Extracurricular Activities | 5% |
| **Total** | **100%** |

### Scoring Formula

Overall Competency Score =

(Academic Score × 0.25) +  
(Technical Score × 0.25) +  
(Project Score × 0.15) +  
(Internship Score × 0.10) +  
(Certification Score × 0.05) +  
(Achievement Score × 0.05) +  
(Soft Skills Score × 0.10) +  
(Extracurricular Score × 0.05)

Each category contributes according to its assigned weight.

**Note:** Categories without available information should be treated as unassessed rather than assigned invented scores.

---

## 5. Technology Stack

### Frontend
- React.js
- JavaScript
- Vite
- HTML5
- CSS3
- Axios
- Recharts
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic

### Database
- SQLite

### Development Tools
- Visual Studio Code
- Git
- GitHub
- PowerShell

### Deployment
- Vercel (planned deployment)

---

## 6. Project Architecture

The application follows a frontend-backend architecture.

```text
SAKSHAM/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── saksham.db
│
├── frontend/
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Students.jsx
│   │   ├── Students.css
│   │   ├── Academics.jsx
│   │   ├── Academics.css
│   │   ├── AcademicCompetency.jsx
│   │   ├── AcademicCompetency.css
│   │   ├── StudentAcademicProfile.jsx
│   │   ├── StudentAcademicProfile.css
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## 7. Installation and Setup

Follow these steps to run SAKSHAM locally.

### Prerequisites

Install the following:

- Python
- Node.js and npm
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/Poojabhadane4112/SAKSHAM.git
```

Navigate into the project:

```bash
cd SAKSHAM
```

### Step 2: Setup Backend

Navigate to the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment in Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### Step 3: Setup Frontend

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Make sure the backend server is running while using frontend features that require API access.

---

## 8. Backend API Endpoints

The FastAPI backend provides endpoints for student and academic record management.

### Student APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/students` | Retrieve all students |
| POST | `/students` | Add a student |
| GET | `/students/{student_id}` | Retrieve a student |
| PUT | `/students/{student_id}` | Update student details |
| DELETE | `/students/{student_id}` | Delete a student |

### Academic APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/academics` | Retrieve academic records |
| GET | `/students/{student_id}/academics` | Get student academic records |
| POST | `/students/{student_id}/academics` | Add academic record |
| PUT | `/academics/{record_id}` | Update academic record |
| DELETE | `/academics/{record_id}` | Delete academic record |

### Competency APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/academic-competency` | Retrieve academic competency analysis |

---

## 9. Future Scope

The following features can be incorporated in future development:

- Technical skill competency analysis.
- Project and internship evaluation.
- Certification and achievement tracking.
- Soft skills and extracurricular competency evaluation.
- AI-powered student insights.
- Retrieval-Augmented Generation (RAG) for contextual insights.
- Role-based access for students, professors, parents, and administrators.
- Advanced analytics and performance reports.
- Placement-readiness recommendations.

---

## 10. Expected Impact

SAKSHAM aims to make student evaluation more comprehensive by considering academic and non-academic development together.

It can help:

- **Students:** Understand their strengths and track their growth.
- **Professors:** Monitor student performance and identify competency gaps.
- **Parents:** Gain a broader understanding of student development.
- **Institutions:** Support data-driven academic planning and placement preparation.

---

## 11. Project Status

**Development Status:** In Progress

The current implementation includes student management, academic record management, academic competency analysis, and dashboard integration.

Additional competency modules and AI-powered insights are planned for future development.

---

## 12. Repository

GitHub Repository:

https://github.com/Poojabhadane4112/SAKSHAM

---

## 13. Author

**Pooja Bhadane**

Computer Engineering Student

---

*SAKSHAM — Track Your Growth, Shape Your Future.*
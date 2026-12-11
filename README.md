# AI Resume ATS Analyzer

Upload a PDF resume and compare it with a job description. The app estimates how closely the resume matches the job requirements and shows exact matches, related skills, missing requirements, and supporting evidence from the resume.

## How it works

PyMuPDF extracts text and layout information from the resume. The backend uses spaCy and rule-based parsing to identify resume sections, normalize skill aliases, and group job requirements. The ATS analyzer combines exact skill matching, related-skill rules, and semantic similarity from the `all-MiniLM-L6-v2` Sentence Transformers model. The React dashboard displays the resulting score and recommendations.

Use a PDF with selectable text. Image-only scans require OCR before upload. The score estimates resume-to-job alignment and may differ from scores produced by an employer's ATS.

## Run locally

You need Python with pip, Node.js 22.13 or later with npm, and internet access to install dependencies and download the embedding model.

```powershell
git clone https://github.com/sharma41abhay/Resume-ATS-Analyzer.git
cd Resume-ATS-Analyzer
```

### Start the backend

From the repository root in PowerShell, create a virtual environment and start FastAPI.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

The requirements install the spaCy English model. The first API startup downloads the Sentence Transformers model if it is missing from the local cache. Open [Swagger UI](http://127.0.0.1:8000/docs) to try the API.

### Start the frontend

From the repository root in a second terminal, run the Vite development server.

```powershell
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), select a resume PDF, paste a job description, and submit the form. The frontend sends requests to `http://127.0.0.1:8000`. The backend allows browser requests from localhost and 127.0.0.1 on ports 5173 and 5174.

## API

| Endpoint | Request | Response |
| --- | --- | --- |
| `GET /` | No body | API status message |
| `POST /resume/upload` | Multipart PDF field `file` | Filename and parsed resume |
| `POST /resume/analyze` | Multipart PDF field `file` and text field `job_description` | Filename, parsed resume, and ATS analysis in `ats` |

From the repository root, try an analysis with the included test fixture.

```powershell
curl.exe -F "file=@backend/tests/fixtures/sample_resume.pdf;type=application/pdf" -F "job_description=Seeking a backend developer with Python, FastAPI, and SQL experience." http://127.0.0.1:8000/resume/analyze
```

## Project layout

| Path | Purpose |
| --- | --- |
| `backend/app/main.py` | FastAPI entry point and CORS configuration |
| `backend/app/routes/resume.py` | PDF upload and analysis routes |
| `backend/app/services/` | PDF extraction, resume parsing, NLP, and ATS scoring |
| `backend/tests/` | pytest suite and sample PDF fixture |
| `frontend/src/` | React dashboard and styles |

## Tests and checks

Run the API, scoring, and semantic matching tests from `backend/`.

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

Run the lint and production build checks from `frontend/`.

```powershell
npm run lint
npm run build
```

## Authors

[Abhay Sharma](https://github.com/sharma41abhay) and Chaahit Sharma

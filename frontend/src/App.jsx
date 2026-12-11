
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = `${
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
}/resume/analyze`;

function formatRequirementName(name) {
  const specialNames = {
    python: "Python",
    backend_framework: "Backend Framework",
    database_sql: "Database & SQL",
    containerization: "Containerization",
    cloud: "Cloud Platform",
    version_control: "Version Control",
    data_structures: "Data Structures",
    algorithms: "Algorithms",
    rest_api: "REST API",
    skill_backend_development: "Backend Development",
  };

  return (
    specialNames[name] ||
    String(name)
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

function Icon({ name, size = 22 }) {
  const icons = {
    upload: (
      <>
        <path d="M12 16V3m-5 5 5-5 5 5" />
        <path d="M4 16v4h16v-4" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 14 4-4 4 3 5-7" />
      </>
    ),
    spark: (
      <>
        <path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V3h8v4M3 13h18" />
      </>
    ),
    shield: (
      <>
        <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5 8a8 8 0 0 1 15 4M4 12a8 8 0 0 0 15 4" />
      </>
    ),
    alert: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6m0 4h.01" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name] || icons.spark}
    </svg>
  );
}

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [filter, setFilter] = useState("all");

  const fileInput = useRef(null);
  const resultsRef = useRef(null);

  const requirements = Object.entries(
    result?.ats?.requirements || {}
  );

  const counts = {
    exact: 0,
    related: 0,
    weak: 0,
    missing: 0,
  };

  requirements.forEach(([, requirement]) => {
    const status = String(
      requirement.status || ""
    ).toLowerCase();

    if (Object.hasOwn(counts, status)) {
      counts[status]++;
    }
  });

  const score = Math.min(
    100,
    Math.max(0, Number(result?.ats?.ats_score) || 0)
  );

  const wordCount = jobDescription.trim()
    ? jobDescription.trim().split(/\s+/).length
    : 0;

  const scoreColor =
    score >= 75
      ? "#16a36a"
      : score >= 50
      ? "#e5a126"
      : "#e45858";

  const scoreLabel =
    score >= 75
      ? "Strong match"
      : score >= 50
      ? "Moderate match"
      : "Needs improvement";

  const statusLabels = {
    exact: "Strong match",
    related: "Related",
    weak: "Partial match",
    missing: "Missing",
  };

  useEffect(() => {
    if (result) {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [result]);

  function selectFile(selectedFile) {
    if (!selectedFile || loading) return;

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a valid PDF file.");
      return;
    }

    setFile(selectedFile);
    setError("");
    setResult(null);
  }

  function removeFile() {
    setFile(null);
    setResult(null);

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  }

  function resetAnalysis() {
    removeFile();
    setJobDescription("");
    setError("");
    setFilter("all");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleAnalyze(event) {
    event.preventDefault();

    setError("");
    setResult(null);
    setFilter("all");

    if (!file) {
      setError("Please upload your resume PDF.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter a job description.");
      return;
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append("job_description", jobDescription);

    try {
      setLoading(true);

      const response = await axios.post(
        API_URL,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setResult(response.data);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : err.response
          ? "Analysis failed. Please check your inputs."
          : "Unable to connect to the backend. Make sure FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  }

  const filteredRequirements = requirements.filter(
    ([, requirement]) =>
      filter === "all" ||
      String(requirement.status).toLowerCase() === filter
  );

  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">
        <a href="#home" className="brand">
          <div className="brand-icon">
            <Icon name="spark" size={25} />
          </div>

          <div>
            <span className="brand-name">
              matchwise<span>.</span>
            </span>
            <small>RESUME INTELLIGENCE</small>
          </div>
        </a>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">
          <a href="#analyzer" className="nav-item active">
            <Icon name="file" size={19} />
            Resume Analyzer
          </a>

          <a
            href={result ? "#results" : "#analyzer"}
            className="nav-item"
          >
            <Icon name="chart" size={19} />
            Analysis Report
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="privacy-card">
            <Icon name="shield" size={26} />
            <h4>Built for your career</h4>
            <p>
              Understand your resume, identify skill gaps
              and improve your applications.
            </p>
          </div>

          <div className="version">
            MATCHWISE · V1.0
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content" id="home">

        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span>
            <strong>Resume Analyzer</strong>
          </div>

          <div className="topbar-right">
            <span className="ai-label">
              <Icon name="spark" size={15} />
              AI-Powered
            </span>

            <div className="avatar">
              <Icon name="file" size={19} />
            </div>
          </div>
        </header>

        <div className="page-content">

          {/* HERO */}

          <section className="hero">
            <div className="hero-content">
              <div className="hero-tag">
                <Icon name="spark" size={15} />
                SMARTER CAREER DECISIONS
              </div>

              <h1>
                Make your next
                <br />
                move <span>count.</span>
              </h1>

              <p>
                Discover how your resume matches your
                target role. Identify missing skills
                and build a stronger application.
              </p>

              <div className="hero-features">
                <span>
                  <Icon name="check" size={16} />
                  ATS Scoring
                </span>
                <span>
                  <Icon name="check" size={16} />
                  Skill Matching
                </span>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="orbit orbit-one"></div>
              <div className="orbit orbit-two"></div>

              <div className="resume-illustration">
                <div className="document-header">
                  <div className="document-avatar"></div>
                  <div>
                    <div className="document-line medium"></div>
                    <div className="document-line short"></div>
                  </div>
                </div>

                <div className="document-divider"></div>

                <div className="document-line purple"></div>
                <div className="document-line"></div>
                <div className="document-line medium"></div>

                <div className="document-divider"></div>

                <div className="document-line purple"></div>
                <div className="document-line"></div>
                <div className="document-line short"></div>
              </div>

              <div className="floating-card">
                <div className="floating-icon">
                  <Icon name="check" size={20} />
                </div>
                <div>
                  <strong>Resume matching</strong>
                  <small>Intelligent analysis</small>
                </div>
              </div>

              <div className="floating-spark">
                <Icon name="spark" size={30} />
              </div>
            </div>
          </section>

          {/* INPUT SECTION */}

          <section id="analyzer" className="analyzer-section">
            <div className="section-heading">
              <div>
                <div className="section-label">
                  STEP 01 — YOUR INPUT
                </div>
                <h2>Analyze your resume</h2>
                <p>
                  Upload your resume and enter the target
                  job description.
                </p>
              </div>

              <span className="section-icon">
                <Icon name="file" />
              </span>
            </div>

            <form onSubmit={handleAnalyze}>
              <div className="input-grid">

                {/* RESUME UPLOAD */}

                <div className="panel">
                  <div className="panel-header">
                    <div className="panel-icon violet">
                      <Icon name="file" />
                    </div>

                    <div>
                      <h3>Upload Resume</h3>
                      <p>Select your resume document</p>
                    </div>
                  </div>

                  <input
                    ref={fileInput}
                    type="file"
                    accept=".pdf,application/pdf"
                    hidden
                    disabled={loading}
                    onChange={(event) =>
                      selectFile(event.target.files[0])
                    }
                  />

                  <button
                    type="button"
                    disabled={loading}
                    className={`dropzone ${
                      dragging ? "dragging" : ""
                    } ${file ? "uploaded" : ""}`}
                    onClick={() => fileInput.current?.click()}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragging(false);
                      selectFile(event.dataTransfer.files[0]);
                    }}
                  >
                    <div className="upload-icon">
                      <Icon
                        name={file ? "file" : "upload"}
                        size={30}
                      />
                    </div>

                    {file ? (
                      <>
                        <strong>{file.name}</strong>
                        <p>
                          {(file.size / 1024 / 1024).toFixed(2)}
                          {" "}MB · PDF document
                        </p>
                        <span className="upload-link">
                          Change file
                        </span>
                      </>
                    ) : (
                      <>
                        <strong>Drag and drop your resume</strong>
                        <p>
                          or{" "}
                          <span className="upload-link">
                            browse files
                          </span>
                        </p>
                        <small>Supported format: PDF</small>
                      </>
                    )}
                  </button>

                  {file && (
                    <button
                      type="button"
                      className="remove-file"
                      onClick={removeFile}
                      disabled={loading}
                    >
                      <Icon name="close" size={15} />
                      Remove file
                    </button>
                  )}

                  <div className="input-note">
                    <Icon name="shield" size={15} />
                    Processed by your local backend
                  </div>
                </div>

                {/* JOB DESCRIPTION */}

                <div className="panel">
                  <div className="panel-header">
                    <div className="panel-icon orange">
                      <Icon name="briefcase" />
                    </div>

                    <div>
                      <h3>Job Description</h3>
                      <p>Enter your target role requirements</p>
                    </div>
                  </div>

                  <textarea
                    id="job-description"
                    aria-label="Job description"
                    placeholder={
                      "Paste the job description here...\n\n" +
                      "Include required skills, qualifications, " +
                      "responsibilities and experience."
                    }
                    value={jobDescription}
                    disabled={loading}
                    onChange={(event) => {
                      setJobDescription(event.target.value);
                      setResult(null);
                    }}
                  />

                  <div className="textarea-footer">
                    <span>{wordCount} words</span>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setJobDescription("");
                        setResult(null);
                      }}
                    >
                      Clear text
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <div className="error-message" role="alert">
                  <Icon name="alert" />
                  <span>{error}</span>

                  <button
                    type="button"
                    aria-label="Dismiss error"
                    onClick={() => setError("")}
                  >
                    <Icon name="close" size={17} />
                  </button>
                </div>
              )}

              <div className="form-actions">
                <p>
                  ATS scores are estimates, not hiring guarantees.
                </p>

                <button
                  type="submit"
                  className="analyze-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Analyzing Resume...
                    </>
                  ) : (
                    <>
                      <Icon name="spark" size={19} />
                      Analyze Resume
                      <Icon name="arrow" size={19} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* LOADING STATE */}

          {loading && (
            <div className="loading-card" role="status">
              <div className="loading-animation">
                <Icon name="spark" size={30} />
              </div>

              <h3>Analyzing your resume</h3>
              <p>
                Extracting skills and comparing them
                with the job requirements...
              </p>

              <div className="loading-track">
                <div></div>
              </div>
            </div>
          )}

          {/* ANALYSIS RESULTS */}

          {result && (
            <section
              id="results"
              className="results-section"
              ref={resultsRef}
            >
              <div className="section-heading">
                <div>
                  <div className="section-label">
                    STEP 02 — YOUR RESULTS
                  </div>
                  <h2>Analysis Report</h2>
                  <p>
                    Your personalized resume matching breakdown.
                  </p>
                </div>

                <button
                  className="secondary-button"
                  onClick={resetAnalysis}
                >
                  <Icon name="refresh" size={17} />
                  New Analysis
                </button>
              </div>

              {/* SCORE */}

              <div className="overview-grid">
                <div className="panel score-card">
                  <div>
                    <div className="card-label">
                      OVERALL ATS SCORE
                    </div>

                    <h3>{scoreLabel}</h3>

                    <p>
                      How closely your resume aligns
                      with the target job requirements.
                    </p>
                  </div>

                  <div
                    className="score-ring"
                    style={{
                      "--score": `${score}%`,
                      "--score-color": scoreColor,
                    }}
                  >
                    <div className="score-center">
                      <strong>{score}</strong>
                      <span>OUT OF 100</span>
                    </div>
                  </div>
                </div>

                <div className="metrics-grid">
                  {[
                    ["exact", "Strong Matches", "check"],
                    ["related", "Related Skills", "spark"],
                    ["weak", "Partial Matches", "alert"],
                    ["missing", "Missing Skills", "close"],
                  ].map(([status, label, icon]) => (
                    <div className="metric-card" key={status}>
                      <div className={`metric-icon ${status}`}>
                        <Icon name={icon} size={19} />
                      </div>

                      <strong>{counts[status]}</strong>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* PROFILE AND RECOMMENDATIONS */}

              <div className="details-grid">
                <div className="panel">
                  <div className="panel-header">
                    <div className="panel-icon violet">
                      <Icon name="file" />
                    </div>

                    <div>
                      <h3>Resume Overview</h3>
                      <p>Extracted candidate information</p>
                    </div>
                  </div>

                  <div className="candidate">
                    <div className="candidate-avatar">
                      {(result.resume?.name || "?")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <h3>
                        {result.resume?.name || "Name not detected"}
                      </h3>
                      <p>Candidate profile</p>
                    </div>
                  </div>

                  <div className="profile-stats">
                    <div>
                      <strong>
                        {result.resume?.skills?.length || 0}
                      </strong>
                      <span>Skills Detected</span>
                    </div>

                    <div>
                      <strong>
                        {result.resume?.projects?.length || 0}
                      </strong>
                      <span>Projects Found</span>
                    </div>
                  </div>

                  <h4 className="skills-title">Detected Skills</h4>

                  <div className="skill-tags">
                    {Array.isArray(result.resume?.skills) &&
                    result.resume.skills.length > 0 ? (
                      result.resume.skills.map((skill, index) => (
                        <span className="skill-tag" key={index}>
                          {typeof skill === "string"
                            ? skill
                            : skill?.name || JSON.stringify(skill)}
                        </span>
                      ))
                    ) : (
                      <p>No skills detected.</p>
                    )}
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-header">
                    <div className="panel-icon orange">
                      <Icon name="spark" />
                    </div>

                    <div>
                      <h3>Recommendations</h3>
                      <p>Ways to improve your application</p>
                    </div>
                  </div>

                  {result.ats?.recommendations?.length > 0 ? (
                    <div className="recommendation-list">
                      {result.ats.recommendations.map(
                        (recommendation, index) => (
                          <div
                            className="recommendation"
                            key={index}
                          >
                            <span className="recommendation-number">
                              {String(index + 1).padStart(2, "0")}
                            </span>

                            <p>{recommendation}</p>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="empty-state">
                      No recommendations available.
                    </div>
                  )}
                </div>
              </div>

              {/* REQUIREMENT MATCHING */}

              <div className="panel requirements-panel">
                <div className="panel-header">
                  <div className="panel-icon violet">
                    <Icon name="chart" />
                  </div>

                  <div>
                    <h3>Job Requirement Matching</h3>
                    <p>
                      Detailed comparison of resume and job skills
                    </p>
                  </div>
                </div>

                <div className="filter-bar">
                  {[
                    ["all", "All"],
                    ["exact", "Strong"],
                    ["related", "Related"],
                    ["weak", "Partial"],
                    ["missing", "Missing"],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      className={
                        filter === value ? "selected" : ""
                      }
                      onClick={() => setFilter(value)}
                    >
                      {label}
                      <span>
                        {value === "all"
                          ? requirements.length
                          : counts[value]}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="requirements-list">
                  {filteredRequirements.map(
                    ([key, requirement]) => {
                      const status = String(
                        requirement.status || "unknown"
                      ).toLowerCase();

                      return (
                        <div className="requirement" key={key}>
                          <div className={`metric-icon ${status}`}>
                            <Icon
                              name={
                                status === "exact"
                                  ? "check"
                                  : status === "missing"
                                  ? "close"
                                  : "spark"
                              }
                              size={18}
                            />
                          </div>

                          <strong>
                            {formatRequirementName(
                              requirement.label || key
                            )}
                          </strong>

                          <span className={`status ${status}`}>
                            {statusLabels[status] || status}
                          </span>
                        </div>
                      );
                    }
                  )}

                  {filteredRequirements.length === 0 && (
                    <div className="empty-state">
                      No requirements in this category.
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          <footer className="footer">
            <strong>matchwise.</strong>
            <span>
              AI Resume ATS Analyzer · Final Year Project
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;

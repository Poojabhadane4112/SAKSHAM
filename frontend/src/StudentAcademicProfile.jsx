
import { useEffect, useState } from "react";
import axios from "axios";
import {
  UserRound,
  GraduationCap,
  TrendingUp,
  Award,
  RefreshCw,
  BookOpen
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import "./StudentAcademicProfile.css";

const API_URL = "http://127.0.0.1:8000";

function StudentAcademicProfile() {
  const [students, setStudents] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/academic-competency`
      );

      setStudents(response.data);

      // Select the first student when the page opens
      if (response.data.length > 0) {
        setSelectedId((currentId) => {
          const stillExists = response.data.some(
            (student) => String(student.student_id) === String(currentId)
          );

          return stillExists
            ? currentId
            : String(response.data[0].student_id);
        });
      } else {
        setSelectedId("");
      }
    } catch (err) {
      console.error("Unable to fetch student profile:", err);
      setError("Unable to load student academic information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const student = students.find(
    (item) => String(item.student_id) === String(selectedId)
  );

  const semesterRecords = student?.semester_records || [];

  return (
    <div className="student-profile-page">

      {/* HEADER */}

      <div className="profile-page-header">
        <div>
          <p className="profile-eyebrow">STUDENT PERFORMANCE</p>
          <h1>Individual Academic Analysis</h1>
          <p>
            Detailed academic performance and semester-wise progress.
          </p>
        </div>

        <button
          className="profile-refresh"
          onClick={fetchStudents}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="profile-error">{error}</div>
      )}

      {/* STUDENT SELECTOR */}

      <section className="profile-selector-panel">
        <div className="profile-selector-icon">
          <UserRound size={21} />
        </div>

        <div className="profile-selector-content">
          <label htmlFor="studentSelector">
            Select student
          </label>

          <select
            id="studentSelector"
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            disabled={loading || students.length === 0}
          >
            {students.map((item) => (
              <option
                key={item.student_id}
                value={item.student_id}
              >
                {item.name} — {item.rollNo}
              </option>
            ))}
          </select>
        </div>
      </section>

      {loading ? (
        <div className="profile-empty">Loading academic profile...</div>
      ) : !student ? (
        <div className="profile-empty">
          No student information available.
        </div>
      ) : (
        <>
          {/* STUDENT INFORMATION */}

          <section className="profile-student-card">
            <div className="profile-student-avatar">
              {student.name.charAt(0).toUpperCase()}
            </div>

            <div className="profile-student-details">
              <h2>{student.name}</h2>
              <p>{student.rollNo}</p>

              <div className="profile-student-meta">
                <span>{student.department}</span>
                <span>{student.year}</span>
              </div>
            </div>

            <span
              className={
                student.assessment_status === "Assessed"
                  ? "profile-status assessed"
                  : "profile-status pending"
              }
            >
              {student.assessment_status}
            </span>
          </section>

          {/* SCORE CARDS */}

          <section className="profile-stats-grid">

            <div className="profile-stat-card">
              <div className="profile-stat-icon">
                <TrendingUp size={20} />
              </div>
              <p>Average SGPA</p>
              <h2>
                {student.average_sgpa !== null
                  ? student.average_sgpa.toFixed(2)
                  : "—"}
              </h2>
              <span>Across recorded semesters</span>
            </div>

            <div className="profile-stat-card">
              <div className="profile-stat-icon">
                <GraduationCap size={20} />
              </div>
              <p>Academic Score</p>
              <h2>
                {student.academic_score !== null
                  ? `${student.academic_score.toFixed(2)}%`
                  : "—"}
              </h2>
              <span>Out of 100</span>
            </div>

            <div className="profile-stat-card">
              <div className="profile-stat-icon">
                <Award size={20} />
              </div>
              <p>Weighted Contribution</p>
              <h2>
                {student.weighted_contribution !== null
                  ? `${student.weighted_contribution.toFixed(2)}`
                  : "—"}
              </h2>
              <span>Out of 25</span>
            </div>

            <div className="profile-stat-card">
              <div className="profile-stat-icon">
                <BookOpen size={20} />
              </div>
              <p>Semesters Recorded</p>
              <h2>{student.semester_count}</h2>
              <span>Available academic records</span>
            </div>

          </section>

          {/* SCORE CALCULATION */}

          <section className="profile-calculation-panel">
            <h3>Academic score calculation</h3>

            {student.assessment_status === "Assessed" ? (
              <>
                <div className="calculation-row">
                  <span>Average SGPA</span>
                  <strong>{student.average_sgpa.toFixed(2)} / 10</strong>
                </div>

                <div className="calculation-row">
                  <span>Academic score</span>
                  <strong>
                    ({student.average_sgpa.toFixed(2)} / 10) × 100
                    = {student.academic_score.toFixed(2)}
                  </strong>
                </div>

                <div className="calculation-row">
                  <span>Weighted contribution</span>
                  <strong>
                    {student.academic_score.toFixed(2)} × 0.25
                    = {student.weighted_contribution.toFixed(2)} / 25
                  </strong>
                </div>
              </>
            ) : (
              <p>
                This student has no academic records yet.
                Add semester records to calculate the academic score.
              </p>
            )}
          </section>

          {/* SEMESTER PERFORMANCE CHART */}

          <section className="profile-chart-panel">
            <div className="profile-section-heading">
              <div>
                <h3>Semester-wise performance</h3>
                <p>SGPA progress across recorded semesters.</p>
              </div>
            </div>

            {semesterRecords.length === 0 ? (
              <div className="profile-empty">
                No semester records available.
              </div>
            ) : (
              <div className="profile-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={semesterRecords}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="semester"
                      tickFormatter={(value) => `Sem ${value}`}
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      domain={[0, 10]}
                      tick={{ fontSize: 11 }}
                    />

                    <Tooltip
                      formatter={(value) => [
                        `${Number(value).toFixed(2)}`,
                        "SGPA"
                      ]}
                    />

                    <Line
                      type="monotone"
                      dataKey="sgpa"
                      stroke="#71864F"
                      strokeWidth={3}
                      activeDot={{ r: 6 }}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* SEMESTER HISTORY TABLE */}

          <section className="profile-history-panel">
            <div className="profile-section-heading">
              <div>
                <h3>Academic history</h3>
                <p>Recorded semester-wise results.</p>
              </div>
            </div>

            {semesterRecords.length === 0 ? (
              <div className="profile-empty">
                No academic history available.
              </div>
            ) : (
              <div className="profile-table-wrapper">
                <table className="profile-table">
                  <thead>
                    <tr>
                      <th>Semester</th>
                      <th>Academic Year</th>
                      <th>SGPA</th>
                      <th>Performance</th>
                    </tr>
                  </thead>

                  <tbody>
                    {semesterRecords.map((record, index) => (
                      <tr key={`${record.semester}-${index}`}>
                        <td>Semester {record.semester}</td>
                        <td>{record.academic_year}</td>
                        <td>{Number(record.sgpa).toFixed(2)}</td>
                        <td>
                          <span className="profile-result-badge">
                            Recorded
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <p className="profile-disclaimer">
            Academic competency is calculated from the average of recorded
            semester SGPAs. CGPA and percentage are not added separately
            to avoid counting the same academic performance twice.
          </p>
        </>
      )}
    </div>
  );
}

export default StudentAcademicProfile;

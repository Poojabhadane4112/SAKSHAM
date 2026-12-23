
import { useEffect, useState } from "react";
import axios from "axios";
import {
  GraduationCap,
  Users,
  TrendingUp,
  Award,
  Search,
  RefreshCw,
  BookOpen
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import "./AcademicCompetency.css";

const API_URL = "http://127.0.0.1:8000";

function AcademicCompetency() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch academic competency data
  const fetchCompetency = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/academic-competency`
      );

      setStudents(response.data);
    } catch (err) {
      console.error("Academic competency error:", err);
      setError(
        "Unable to load academic analysis. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompetency();
  }, []);

  // Only assessed students are included in score calculations
  const assessedStudents = students.filter(
    (student) => student.assessment_status === "Assessed"
  );

  const averageScore = assessedStudents.length
    ? (
        assessedStudents.reduce(
          (total, student) => total + student.academic_score,
          0
        ) / assessedStudents.length
      ).toFixed(2)
    : "0.00";

  const highestScore = assessedStudents.length
    ? Math.max(
        ...assessedStudents.map((student) => student.academic_score)
      ).toFixed(2)
    : "0.00";

  const averageContribution = assessedStudents.length
    ? (
        assessedStudents.reduce(
          (total, student) => total + student.weighted_contribution,
          0
        ) / assessedStudents.length
      ).toFixed(2)
    : "0.00";

  // Search students
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    return (
      student.name.toLowerCase().includes(searchText) ||
      student.rollNo.toLowerCase().includes(searchText) ||
      student.department.toLowerCase().includes(searchText)
    );
  });

  // Prepare chart data
  const chartData = assessedStudents.map((student) => ({
    name: student.name.split(" ")[0],
    score: student.academic_score
  }));

  return (
    <div className="competency-page">

      {/* HEADER */}

      <div className="competency-header">
        <div>
          <p className="competency-eyebrow">
            PERFORMANCE EVALUATION
          </p>

          <h1>Academic Competency Analysis</h1>

          <p>
            Analyse student academic performance using semester-wise SGPA.
          </p>
        </div>

        <button
          className="competency-refresh"
          onClick={fetchCompetency}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh analysis
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="competency-error">
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="competency-stats">

        <div className="competency-stat-card">
          <div className="competency-stat-icon">
            <Users size={21} />
          </div>

          <div>
            <span>Students assessed</span>
            <h2>{loading ? "—" : assessedStudents.length}</h2>
            <small>With academic records</small>
          </div>
        </div>

        <div className="competency-stat-card">
          <div className="competency-stat-icon">
            <TrendingUp size={21} />
          </div>

          <div>
            <span>Average academic score</span>
            <h2>{loading ? "—" : `${averageScore}%`}</h2>
            <small>Out of 100</small>
          </div>
        </div>

        <div className="competency-stat-card">
          <div className="competency-stat-icon">
            <Award size={21} />
          </div>

          <div>
            <span>Highest academic score</span>
            <h2>{loading ? "—" : `${highestScore}%`}</h2>
            <small>Among assessed students</small>
          </div>
        </div>

        <div className="competency-stat-card">
          <div className="competency-stat-icon">
            <GraduationCap size={21} />
          </div>

          <div>
            <span>Average contribution</span>
            <h2>{loading ? "—" : `${averageContribution}/25`}</h2>
            <small>Academic weightage</small>
          </div>
        </div>

      </div>

      {/* FORMULA INFORMATION */}

      <section className="competency-formula">
        <div className="formula-icon">
          <BookOpen size={21} />
        </div>

        <div>
          <h3>Academic scoring formula</h3>

          <p>
            Academic Score = (Average SGPA / 10) × 100
          </p>

          <p>
            Weighted Contribution = Academic Score × 0.25
          </p>
        </div>

        <div className="formula-weight">
          25% Weight
        </div>
      </section>

      {/* CHART */}

      <section className="competency-chart-panel">
        <div className="competency-section-heading">
          <div>
            <h3>Student academic performance</h3>
            <p>Comparison of academic scores across students.</p>
          </div>
        </div>

        {loading ? (
          <div className="competency-empty">
            Loading chart...
          </div>
        ) : chartData.length === 0 ? (
          <div className="competency-empty">
            No assessed students available for the chart.
          </div>
        ) : (
          <div className="competency-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 15, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11 }}
                />

                <Tooltip
                  formatter={(value) => [`${value}%`, "Academic score"]}
                />

                <Bar
                  dataKey="score"
                  fill="#7b8d5b"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={55}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* STUDENT SCORE TABLE */}

      <section className="competency-table-panel">

        <div className="competency-section-heading">
          <div>
            <h3>Student competency scores</h3>
            <p>Individual academic assessment results.</p>
          </div>
        </div>

        <div className="competency-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search by student name, roll number or department..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="competency-empty">
            Loading student results...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="competency-empty">
            No matching students found.
          </div>
        ) : (
          <div className="competency-table-wrapper">
            <table className="competency-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Semesters</th>
                  <th>Average SGPA</th>
                  <th>Academic score</th>
                  <th>Contribution</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.student_id}>
                    <td>
                      <div className="competency-student">
                        <div className="competency-avatar">
                          {student.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{student.name}</strong>
                          <span>{student.rollNo}</span>
                        </div>
                      </div>
                    </td>

                    <td>{student.department}</td>

                    <td>{student.semester_count}</td>

                    <td>
                      {student.average_sgpa !== null
                        ? student.average_sgpa.toFixed(2)
                        : "—"}
                    </td>

                    <td>
                      {student.academic_score !== null
                        ? `${student.academic_score.toFixed(2)} / 100`
                        : "—"}
                    </td>

                    <td>
                      {student.weighted_contribution !== null
                        ? `${student.weighted_contribution.toFixed(2)} / 25`
                        : "—"}
                    </td>

                    <td>
                      <span
                        className={
                          student.assessment_status === "Assessed"
                            ? "competency-status assessed"
                            : "competency-status not-assessed"
                        }
                      >
                        {student.assessment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {/* SCORING EXPLANATION */}

      <div className="competency-note">
        <strong>Note:</strong> Academic scores are calculated using the
        average of available semester SGPAs. Students without academic
        records are marked Not Assessed and are excluded from average
        score calculations.
      </div>

    </div>
  );
}

export default AcademicCompetency;

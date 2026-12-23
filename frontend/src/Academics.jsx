
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  BookOpen,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  GraduationCap,
  Users,
  TrendingUp,
  RefreshCw
} from "lucide-react";
import "./Academics.css";

const API_URL = "http://127.0.0.1:8000";

const emptyForm = {
  student_id: "",
  semester: "1",
  academic_year: "2026-27",
  sgpa: "",
  cgpa: "",
  percentage: ""
};

function Academics() {
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // --------------------------------
  // FETCH STUDENTS AND ACADEMIC RECORDS
  // --------------------------------

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [studentResponse, academicResponse] = await Promise.all([
        axios.get(`${API_URL}/students`),
        axios.get(`${API_URL}/academics`)
      ]);

      setStudents(studentResponse.data);
      setRecords(academicResponse.data);
    } catch (err) {
      console.error("Unable to load academic data:", err);
      setError("Unable to load academic records. Please check the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --------------------------------
  // GET STUDENT NAME USING STUDENT ID
  // --------------------------------

  const getStudent = (studentId) => {
    return students.find(
      (student) => student.id === studentId
    );
  };

  // --------------------------------
  // SEARCH RECORDS
  // --------------------------------

  const filteredRecords = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return records.filter((record) => {
      const student = getStudent(record.student_id);

      return (
        student?.name.toLowerCase().includes(searchText) ||
        student?.rollNo.toLowerCase().includes(searchText) ||
        record.academic_year.toLowerCase().includes(searchText) ||
        String(record.semester).includes(searchText)
      );
    });
  }, [records, students, search]);

  // --------------------------------
  // STATISTICS
  // --------------------------------

  const averageSGPA = records.length
    ? (
        records.reduce((total, record) => total + record.sgpa, 0) /
        records.length
      ).toFixed(2)
    : "0.00";

  const studentsCovered = new Set(
    records.map((record) => record.student_id)
  ).size;

  // --------------------------------
  // HANDLE FORM INPUTS
  // --------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // --------------------------------
  // OPEN ADD FORM
  // --------------------------------

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // --------------------------------
  // OPEN EDIT FORM
  // --------------------------------

  const handleEdit = (record) => {
    setEditingId(record.id);

    setForm({
      student_id: String(record.student_id),
      semester: String(record.semester),
      academic_year: record.academic_year,
      sgpa: String(record.sgpa),
      cgpa: record.cgpa ?? "",
      percentage: record.percentage ?? ""
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // --------------------------------
  // SAVE ACADEMIC RECORD
  // --------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!editingId && !form.student_id) {
      setError("Please select a student.");
      return;
    }

    const sgpa = Number(form.sgpa);
    const cgpa = form.cgpa === "" ? null : Number(form.cgpa);
    const percentage =
      form.percentage === "" ? null : Number(form.percentage);

    if (
      !Number.isFinite(sgpa) ||
      sgpa < 0 ||
      sgpa > 10 ||
      (cgpa !== null && (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10)) ||
      (percentage !== null &&
        (!Number.isFinite(percentage) || percentage < 0 || percentage > 100))
    ) {
      setError("Please enter valid SGPA, CGPA and percentage values.");
      return;
    }

    const payload = {
      semester: Number(form.semester),
      academic_year: form.academic_year.trim(),
      sgpa,
      cgpa,
      percentage
    };

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(
          `${API_URL}/academics/${editingId}`,
          payload
        );

        setSuccess("Academic record updated successfully.");
      } else {
        await axios.post(
          `${API_URL}/students/${form.student_id}/academics`,
          payload
        );

        setSuccess("Academic record added successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchData();
    } catch (err) {
      console.error("Unable to save academic record:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to save the academic record."
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // DELETE ACADEMIC RECORD
  // --------------------------------

  const handleDelete = async (recordId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this academic record?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await axios.delete(`${API_URL}/academics/${recordId}`);

      setSuccess("Academic record deleted successfully.");

      await fetchData();
    } catch (err) {
      console.error("Unable to delete record:", err);
      setError("Unable to delete this academic record.");
    }
  };

  // --------------------------------
  // CLOSE FORM
  // --------------------------------

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  return (
    <div className="academics-page">

      {/* PAGE HEADER */}

      <div className="academics-header">
        <div>
          <p className="academics-eyebrow">STUDENT PERFORMANCE</p>
          <h1>Academic Records</h1>
          <p className="academics-description">
            Manage semester-wise academic performance and student results.
          </p>
        </div>

        <button className="academic-add-button" onClick={openAddForm}>
          <Plus size={18} />
          Add academic record
        </button>
      </div>

      {/* NOTIFICATIONS */}

      {error && (
        <div className="academic-message error-message">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="academic-message success-message">
          {success}
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="academic-stats-grid">

        <div className="academic-stat-card">
          <div className="academic-stat-icon">
            <BookOpen size={21} />
          </div>
          <div>
            <p>Total records</p>
            <h2>{records.length}</h2>
            <span>Semester records saved</span>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="academic-stat-icon">
            <Users size={21} />
          </div>
          <div>
            <p>Students covered</p>
            <h2>{studentsCovered}</h2>
            <span>Students with academic data</span>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="academic-stat-icon">
            <TrendingUp size={21} />
          </div>
          <div>
            <p>Average SGPA</p>
            <h2>{averageSGPA}</h2>
            <span>Across saved records</span>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="academic-stat-icon">
            <GraduationCap size={21} />
          </div>
          <div>
            <p>Available students</p>
            <h2>{students.length}</h2>
            <span>Registered in SAKSHAM</span>
          </div>
        </div>

      </div>

      {/* RECORDS TABLE */}

      <section className="academic-records-panel">

        <div className="academic-panel-header">
          <div>
            <h3>Student academic performance</h3>
            <p>View and manage semester-wise records.</p>
          </div>

          <button
            className="academic-refresh-button"
            onClick={fetchData}
            title="Refresh records"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="academic-toolbar">
          <div className="academic-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search student, roll number, semester..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <span className="academic-record-count">
            {filteredRecords.length} records
          </span>
        </div>

        {loading ? (
          <div className="academic-empty">
            Loading academic records...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="academic-empty">
            <GraduationCap size={34} />
            <h3>No academic records found</h3>
            <p>
              Add a student's semester result to see it here.
            </p>
          </div>
        ) : (
          <div className="academic-table-wrapper">
            <table className="academic-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Semester</th>
                  <th>Academic year</th>
                  <th>SGPA</th>
                  <th>CGPA</th>
                  <th>Percentage</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => {
                  const student = getStudent(record.student_id);

                  return (
                    <tr key={record.id}>
                      <td>
                        <div className="academic-student-cell">
                          <div className="academic-student-avatar">
                            {student?.name?.charAt(0).toUpperCase() || "?"}
                          </div>

                          <div>
                            <strong>
                              {student?.name || "Unknown student"}
                            </strong>
                            <span>
                              {student?.rollNo || "—"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="semester-badge">
                          Semester {record.semester}
                        </span>
                      </td>

                      <td>{record.academic_year}</td>

                      <td>
                        <strong>{record.sgpa.toFixed(2)}</strong>
                      </td>

                      <td>
                        {record.cgpa !== null
                          ? record.cgpa.toFixed(2)
                          : "—"}
                      </td>

                      <td>
                        {record.percentage !== null
                          ? `${record.percentage}%`
                          : "—"}
                      </td>

                      <td>
                        <div className="academic-actions">
                          <button
                            className="academic-edit-button"
                            onClick={() => handleEdit(record)}
                            title="Edit record"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="academic-delete-button"
                            onClick={() => handleDelete(record.id)}
                            title="Delete record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div className="academic-modal-overlay" onClick={closeForm}>
          <div
            className="academic-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="academic-modal-header">
              <div>
                <h2>
                  {editingId ? "Edit academic record" : "Add academic record"}
                </h2>
                <p>Enter the student's academic details below.</p>
              </div>

              <button onClick={closeForm} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="academic-form-group">
                <label>Select student *</label>

                <select
                  name="student_id"
                  value={form.student_id}
                  onChange={handleChange}
                  required
                  disabled={editingId !== null}
                >
                  <option value="">Choose a student</option>

                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} — {student.rollNo}
                    </option>
                  ))}
                </select>

                {students.length === 0 && (
                  <small>Please add a student before adding academic records.</small>
                )}
              </div>

              <div className="academic-form-row">

                <div className="academic-form-group">
                  <label>Semester *</label>
                  <select
                    name="semester"
                    value={form.semester}
                    onChange={handleChange}
                    required
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(
                      (semester) => (
                        <option key={semester} value={semester}>
                          Semester {semester}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="academic-form-group">
                  <label>Academic year *</label>
                  <input
                    type="text"
                    name="academic_year"
                    placeholder="2026-27"
                    value={form.academic_year}
                    onChange={handleChange}
                    required
                    minLength={4}
                    maxLength={20}
                  />
                </div>

              </div>

              <div className="academic-form-row">

                <div className="academic-form-group">
                  <label>SGPA *</label>
                  <input
                    type="number"
                    name="sgpa"
                    placeholder="Example: 8.5"
                    value={form.sgpa}
                    onChange={handleChange}
                    min="0"
                    max="10"
                    step="0.01"
                    required
                  />
                </div>

                <div className="academic-form-group">
                  <label>CGPA</label>
                  <input
                    type="number"
                    name="cgpa"
                    placeholder="Example: 8.2"
                    value={form.cgpa}
                    onChange={handleChange}
                    min="0"
                    max="10"
                    step="0.01"
                  />
                </div>

              </div>

              <div className="academic-form-group">
                <label>Percentage (%)</label>
                <input
                  type="number"
                  name="percentage"
                  placeholder="Example: 82"
                  value={form.percentage}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.01"
                />
              </div>

              <p className="academic-form-note">
                SGPA is required. CGPA and percentage are optional.
              </p>

              {error && (
                <div className="academic-form-error">
                  {error}
                </div>
              )}

              <div className="academic-modal-actions">
                <button
                  type="button"
                  className="academic-cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="academic-save-button"
                  disabled={saving || (!editingId && students.length === 0)}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update record"
                    : "Save record"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Academics;

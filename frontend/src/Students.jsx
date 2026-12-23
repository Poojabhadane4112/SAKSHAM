
import { useState, useEffect } from "react";
import axios from "axios";

import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Users,
  Eye,
} from "lucide-react";

import "./Students.css";

// Backend API address
const API_URL = "http://127.0.0.1:8000";

function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const emptyForm = {
    name: "",
    rollNo: "",
    department: "",
    year: "",
    email: "",
  };

  const [form, setForm] = useState(emptyForm);

  // --------------------------------
  // 1. FETCH STUDENTS FROM DATABASE
  // --------------------------------

  async function loadStudents() {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/students`);

      setStudents(response.data);
    } catch (err) {
      console.error("Error fetching students:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load students. Please check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  // Load students when page opens
  useEffect(() => {
    loadStudents();
  }, []);

  // --------------------------------
  // 2. SEARCH STUDENTS
  // --------------------------------

  const filteredStudents = students.filter((student) =>
    [
      student.name,
      student.rollNo,
      student.department,
      student.email,
    ].some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    )
  );

  // --------------------------------
  // 3. HANDLE FORM INPUTS
  // --------------------------------

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  // --------------------------------
  // 4. ADD OR UPDATE STUDENT
  // --------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        // Update existing student
        await axios.put(
          `${API_URL}/students/${editingId}`,
          form
        );

        alert("Student updated successfully!");
      } else {
        // Add new student
        await axios.post(`${API_URL}/students`, form);

        alert("Student added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

      // Fetch updated database records
      await loadStudents();

    } catch (err) {
      console.error("Error saving student:", err);

      const message =
        err.response?.data?.detail ||
        "Something went wrong while saving the student.";

      setError(message);
      alert(message);

    } finally {
      setSaving(false);
    }
  }

  // --------------------------------
  // 5. EDIT STUDENT
  // --------------------------------

  function handleEdit(student) {
    setForm({
      name: student.name,
      rollNo: student.rollNo,
      department: student.department,
      year: student.year,
      email: student.email,
    });

    setEditingId(student.id);
    setShowForm(true);
  }

  // --------------------------------
  // 6. DELETE STUDENT
  // --------------------------------

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await axios.delete(`${API_URL}/students/${id}`);

      alert("Student deleted successfully!");

      await loadStudents();

    } catch (err) {
      console.error("Error deleting student:", err);

      const message =
        err.response?.data?.detail ||
        "Unable to delete student.";

      setError(message);
      alert(message);
    }
  }

  // --------------------------------
  // 7. OPEN ADD STUDENT FORM
  // --------------------------------

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  // --------------------------------
  // 8. FRONTEND UI
  // --------------------------------

  return (
    <div className="students-page">

      {/* PAGE HEADING */}

      <div className="students-heading">
        <div>
          <p className="students-eyebrow">
            STUDENT DIRECTORY
          </p>

          <h1>Students</h1>

          <p>
            Manage student profiles and academic information.
          </p>
        </div>

        <button
          className="add-student-btn"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Add student
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            background: "#fff0ee",
            color: "#b42318",
            borderRadius: "8px",
          }}
        >
          {error}
        </div>
      )}

      {/* STUDENT SUMMARY */}

      <div className="student-summary">
        <div className="student-summary-icon">
          <Users size={23} />
        </div>

        <div>
          <span>Total students</span>
          <strong>{students.length}</strong>
        </div>
      </div>

      {/* STUDENT TABLE */}

      <div className="students-table-panel">

        <div className="students-toolbar">
          <div>
            <h3>All students</h3>
            <p>Student records registered in SAKSHAM</p>
          </div>

          <div className="students-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>
        </div>

        <div className="table-scroll">

          <table className="students-table">

            <thead>
              <tr>
                <th>STUDENT</th>
                <th>ROLL NUMBER</th>
                <th>DEPARTMENT</th>
                <th>YEAR</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {/* LOADING */}

              {loading && (
                <tr>
                  <td colSpan="6" className="empty-students">
                    Loading students...
                  </td>
                </tr>
              )}

              {/* STUDENT RECORDS */}

              {!loading && filteredStudents.map((student) => (
                <tr key={student.id}>

                  <td>
                    <div className="student-name-cell">

                      <div className="student-avatar">
                        {student.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{student.name}</strong>
                        <span>{student.email}</span>
                      </div>

                    </div>
                  </td>

                  <td>{student.rollNo}</td>

                  <td>{student.department}</td>

                  <td>{student.year}</td>

                  <td>
                    <span className="student-status">
                      {student.status}
                    </span>
                  </td>

                  <td>
                    <div className="student-actions">

                      <button
                        title="View student"
                        onClick={() =>
                          setSelectedStudent(student)
                        }
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title="Edit student"
                        onClick={() => handleEdit(student)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Delete student"
                        className="delete-action"
                        onClick={() =>
                          handleDelete(student.id)
                        }
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {/* EMPTY RESULT */}

              {!loading && filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-students">
                    {search
                      ? "No matching students found."
                      : "No students registered yet. Add your first student!"}
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>

      {/* ADD / EDIT STUDENT MODAL */}

      {showForm && (
        <div className="student-modal-overlay">

          <div className="student-modal">

            <div className="modal-heading">

              <div>
                <h2>
                  {editingId !== null
                    ? "Edit student"
                    : "Add new student"}
                </h2>

                <p>
                  Enter the student's basic information.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <label>
                Student name

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                  minLength={2}
                />
              </label>

              <label>
                Roll number

                <input
                  name="rollNo"
                  value={form.rollNo}
                  onChange={handleChange}
                  placeholder="Enter roll number"
                  required
                />
              </label>

              <label>
                Department

                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  placeholder="Enter department"
                  required
                  minLength={2}
                />
              </label>

              <label>
                Academic year

                <select
                  name="year"
                  value={form.year}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select year</option>
                  <option>First Year</option>
                  <option>Second Year</option>
                  <option>Third Year</option>
                  <option>Final Year</option>
                </select>
              </label>

              <label>
                Email address

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="student@example.com"
                  required
                />
              </label>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-student-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save changes"
                      : "Add student"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* VIEW STUDENT DETAILS */}

      {selectedStudent && (
        <div className="student-modal-overlay">

          <div className="student-modal">

            <div className="modal-heading">

              <div>
                <h2>Student details</h2>
                <p>Basic profile information</p>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
              >
                <X size={20} />
              </button>

            </div>

            <div className="student-detail-list">

              <p>
                <strong>Name:</strong>{" "}
                {selectedStudent.name}
              </p>

              <p>
                <strong>Roll number:</strong>{" "}
                {selectedStudent.rollNo}
              </p>

              <p>
                <strong>Department:</strong>{" "}
                {selectedStudent.department}
              </p>

              <p>
                <strong>Year:</strong>{" "}
                {selectedStudent.year}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {selectedStudent.email}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {selectedStudent.status}
              </p>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Students;

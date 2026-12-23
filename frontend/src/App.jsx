
import { useState, useEffect } from "react";
import axios from "axios";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  FolderKanban,
  Award,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Search,
  ChevronDown,
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Lightbulb,
  Menu,
  Moon,
  Sun,
  CircleHelp,
  UserRound,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import Students from "./Students";
import Academics from "./Academics";
import AcademicCompetency from "./AcademicCompetency";
import StudentAcademicProfile from "./StudentAcademicProfile";
import "./App.css";

const navigation = [
  { title: "Overview", icon: LayoutDashboard },
  { title: "Students", icon: Users },
  { title: "Academics", icon: GraduationCap },
  { title: "Academic Competency", icon: Lightbulb },
  { title: "Student Academic Profile", icon: UserRound },
  { title: "Projects", icon: FolderKanban },
  { title: "Achievements", icon: Award },
  { title: "Analytics", icon: ChartNoAxesCombined },
];

const performanceData = [
  { month: "Jan", score: 52 },
  { month: "Feb", score: 58 },
  { month: "Mar", score: 55 },
  { month: "Apr", score: 64 },
  { month: "May", score: 68 },
  { month: "Jun", score: 72 },
  { month: "Jul", score: 70 },
  { month: "Aug", score: 78 },
  { month: "Sep", score: 82 },
  { month: "Oct", score: 80 },
  { month: "Nov", score: 86 },
  { month: "Dec", score: 89 },
];

const competencyData = [
  { name: "Academic", value: 25, color: "#647746" },
  { name: "Technical", value: 25, color: "#9AAA75" },
  { name: "Projects", value: 15, color: "#C5CFAB" },
  { name: "Internship", value: 10, color: "#D5B77A" },
  { name: "Other", value: 25, color: "#E8E9E0" },
];

const activities = [
  {
    icon: BookOpen,
    title: "Academic performance updated",
    detail: "Semester 5 results added",
    time: "2 hours ago",
  },
  {
    icon: FolderKanban,
    title: "New project added",
    detail: "Smart AI Finance",
    time: "Yesterday",
  },
  {
    icon: Award,
    title: "Achievement recorded",
    detail: "Technical competition",
    time: "2 days ago",
  },
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [darkMode, setDarkMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Student count fetched from the FastAPI backend
  const [totalStudents, setTotalStudents] = useState(0);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState(false);

  // Fetch the latest student count when the dashboard page is opened
  useEffect(() => {
    async function fetchStudentCount() {
      try {
        setStudentsLoading(true);

        const response = await axios.get(
          "http://127.0.0.1:8000/students"
        );

        setTotalStudents(response.data.length);
        setStudentsError(false);
      } catch (error) {
        console.error("Unable to fetch student count:", error);
        setStudentsError(true);
      } finally {
        setStudentsLoading(false);
      }
    }

    fetchStudentCount();
  }, [activePage]);

  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>

      {/* SIDEBAR */}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>

        <div className="brand">
          <div className="brand-mark">S</div>

          <div>
            <h2>SAKSHAM</h2>
            <span>STUDENT ANALYTICS</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                className={`nav-item ${
                  activePage === item.title ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.title);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />

                <span>{item.title}</span>

                {item.title === "Students" && (
                  <span className="nav-count">
                    {studentsLoading
                      ? "..."
                      : studentsError
                        ? "!"
                        : totalStudents}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-label">PREFERENCES</div>

          <button
            className="nav-item"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}

            <span>{darkMode ? "Light mode" : "Dark mode"}</span>
          </button>

          <button className="nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-profile">
            <div className="avatar">AD</div>

            <div className="profile-info">
              <strong>Admin User</strong>
              <span>Administrator</span>
            </div>

            <ChevronDown size={16} />
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">

          <div className="topbar-left">

            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Menu size={21} />
            </button>

            <div className="breadcrumb">
              Workspace <span>/</span> {activePage}
            </div>

          </div>

          <div className="topbar-actions">

            <label className="search-box">
              <Search size={17} />

              <input placeholder="Search anything..." />

              <kbd>⌘ K</kbd>
            </label>

            <button className="icon-button" aria-label="Help">
              <CircleHelp size={19} />
            </button>

            <button
              className="icon-button notification"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span />
            </button>

            <div className="topbar-user">
              <div className="avatar">AD</div>
            </div>

          </div>
        </header>

        {/* DASHBOARD PAGE */}
        <div
          className="page-content"
          style={{
            display: ["Students", "Academics", "Academic Competency","Student Academic Profile"].includes(activePage)
              ? "none"
              : "block",
          }}
        >

          {/* WELCOME SECTION */}
          <section className="welcome-section">

            <div>
              <p className="eyebrow">
                WEDNESDAY, DECEMBER 23, 2026
              </p>

              <h1>
                {activePage === "Overview"
                  ? "Good afternoon!"
                  : activePage}
              </h1>

              <p className="welcome-description">
                Here's what's happening with your student competency analysis.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setActivePage("Students")}
            >
              <UserRound size={17} />
              Manage students
              <ArrowUpRight size={16} />
            </button>

          </section>

          {/* STATISTICS */}
          <section className="stats-grid">

            <div className="stat-card">

              <div className="stat-top">
                <div className="stat-icon olive">
                  <Users size={20} />
                </div>

                <span className="stat-change">+8.2%</span>
              </div>

              <p>Total students</p>

              <h2>
                {studentsLoading
                  ? "..."
                  : studentsError
                    ? "—"
                    : totalStudents.toLocaleString("en-IN")}
              </h2>

              <span className="stat-caption">
                {studentsError
                  ? "Unable to connect to database"
                  : "Registered student records in SAKSHAM"}
              </span>

            </div>

            <div className="stat-card">

              <div className="stat-top">
                <div className="stat-icon sand">
                  <ChartNoAxesCombined size={20} />
                </div>

                <span className="stat-change">+5.4%</span>
              </div>

              <p>Average competency</p>

              <h2>
                76.8<span className="unit">/100</span>
              </h2>

              <span className="stat-caption">
                Across all assessed students
              </span>

            </div>

            <div className="stat-card">

              <div className="stat-top">
                <div className="stat-icon blue">
                  <BriefcaseBusiness size={20} />
                </div>

                <span className="stat-change">+12.5%</span>
              </div>

              <p>Placement ready</p>
              <h2>684</h2>

              <span className="stat-caption">
                Students meeting readiness criteria
              </span>

            </div>

            <div className="stat-card">

              <div className="stat-top">
                <div className="stat-icon purple">
                  <FolderKanban size={20} />
                </div>

                <span className="stat-neutral">This semester</span>
              </div>

              <p>Projects completed</p>
              <h2>392</h2>

              <span className="stat-caption">
                Projects submitted by students
              </span>

            </div>

          </section>

          {/* CHARTS */}
          <section className="charts-grid">

            <div className="panel performance-panel">

              <div className="panel-heading">

                <div>
                  <h3>Competency overview</h3>

                  <p>
                    Average student performance throughout the year
                  </p>
                </div>

                <select defaultValue="2026" aria-label="Select year">
                  <option value="2026">Year 2026</option>
                  <option value="2025">Year 2025</option>
                </select>

              </div>

              <div className="chart-summary">
                <strong>89.0</strong>
                <span className="positive">↑ 12.4%</span>
                <span>overall growth</span>
              </div>

              <div className="area-chart">

                <ResponsiveContainer width="100%" height="100%">

                  <AreaChart data={performanceData}>

                    <defs>
                      <linearGradient
                        id="scoreGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#73884F"
                          stopOpacity={0.24}
                        />

                        <stop
                          offset="95%"
                          stopColor="#73884F"
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E9EADF"
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#92988B", fontSize: 12 }}
                    />

                    <YAxis
                      domain={[0, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#92988B", fontSize: 12 }}
                    />

                    <Tooltip />

                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#73884F"
                      strokeWidth={3}
                      fill="url(#scoreGradient)"
                      activeDot={{ r: 5 }}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>

            </div>

            <div className="panel distribution-panel">

              <div className="panel-heading">

                <div>
                  <h3>Competency distribution</h3>
                  <p>Weighted score categories</p>
                </div>

                <button className="more-button">•••</button>

              </div>

              <div className="donut-wrap">

                <ResponsiveContainer width="100%" height="100%">

                  <PieChart>

                    <Pie
                      data={competencyData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={67}
                      outerRadius={91}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {competencyData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip />

                  </PieChart>

                </ResponsiveContainer>

                <div className="donut-center">
                  <strong>100%</strong>
                  <span>Weightage</span>
                </div>

              </div>

              <div className="legend-list">

                {competencyData.map((item) => (
                  <div className="legend-item" key={item.name}>

                    <span className="legend-name">
                      <i style={{ background: item.color }} />
                      {item.name}
                    </span>

                    <strong>{item.value}%</strong>

                  </div>
                ))}

              </div>

            </div>

          </section>

          {/* RECENT ACTIVITY AND INSIGHTS */}
          <section className="bottom-grid">

            <div className="panel activity-panel">

              <div className="panel-heading">

                <div>
                  <h3>Recent activity</h3>
                  <p>Latest updates from your workspace</p>
                </div>

                <button className="text-button">
                  View all <ArrowRight size={15} />
                </button>

              </div>

              <div className="activity-list">

                {activities.map((activity, index) => {
                  const Icon = activity.icon;

                  return (
                    <div className="activity-item" key={index}>

                      <div className="activity-icon">
                        <Icon size={18} />
                      </div>

                      <div className="activity-details">
                        <strong>{activity.title}</strong>
                        <span>{activity.detail}</span>
                      </div>

                      <time>{activity.time}</time>

                    </div>
                  );
                })}

              </div>

            </div>

            <div className="insight-card">

              <div className="insight-icon">
                <Lightbulb size={21} />
              </div>

              <span className="insight-label">
                SAKSHAM INSIGHT
              </span>

              <h3>Focus on skill development</h3>

              <p>
                Technical skills and project experience are important
                areas to monitor. Explore student profiles to identify
                development opportunities.
              </p>

              <button onClick={() => setActivePage("Analytics")}>
                Explore analytics <ArrowRight size={16} />
              </button>

            </div>

          </section>

          <footer className="footer">
            <span>
              © 2026 SAKSHAM. Student Competency Analysis System.
            </span>

            <span>Built for student growth.</span>
          </footer>

        </div>

        {/* STUDENTS PAGE */}
        {activePage === "Students" && <Students />}

        {/* ACADEMICS PAGE */}
        {activePage === "Academics" && <Academics />}

        {/* ACADEMIC COMPETENCY PAGE */}
        {activePage === "Academic Competency" && <AcademicCompetency />}

        {/* INDIVIDUAL STUDENT ACADEMIC PROFILE */}
        {activePage === "Student Academic Profile" && (
              <StudentAcademicProfile />
        )}

      </main>
    </div>
  );
}

export default App;

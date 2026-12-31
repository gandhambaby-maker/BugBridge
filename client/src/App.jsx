import {
  Bug,
  LayoutDashboard,
  CircleAlert,
  CircleCheck,
  Target,
  Rocket,
  ClipboardList,
  Lightbulb,
  Search,
  BarChart3,
  User,
  PlusCircle
} from "lucide-react";
import { useState, useEffect } from "react";
import "./App.css";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line
} from "recharts";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/bugs`;

function App({ token, user, onLogout }) {
  const [bugs, setBugs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("Low");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [activePage, setActivePage] = useState("Dashboard");

  useEffect(() => {
    fetchBugs();
  }, []);

  async function fetchBugs() {
    try {
      const response = await fetch(API_URL, { headers: { Authorization: `Bearer ${token}` } });

      if (!response.ok) throw new Error("Failed to fetch bugs");

      const data = await response.json();
      setBugs(data);
    } catch (error) {
      console.error(error);
      alert("Unable to load bugs. Please check your backend.");
    }
  }

  async function addBug(event) {
    event.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("Please fill in all fields");
      return;
    }

    if (title.trim().length < 3 || title.trim().length > 80) {
      alert("Title must contain 3 to 80 characters");
      return;
    }

    if (
      description.trim().length < 10 ||
      description.trim().length > 500
    ) {
      alert("Description must contain 10 to 500 characters");
      return;
    }

    const bugData = {
      title: title.trim(),
      description: description.trim(),
      severity
    };

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json", Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(bugData)
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Unable to save bug");
      }

      const savedBug = await response.json();

      if (editingId) {
        setBugs((previous) =>
          previous.map((bug) =>
            bug._id === editingId ? savedBug : bug
          )
        );
      } else {
        setBugs((previous) => [...previous, savedBug]);
      }

      resetForm();
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to save bug");
    }
  }

  function editBug(bug) {
    setTitle(bug.title);
    setDescription(bug.description);
    setSeverity(bug.severity);
    setEditingId(bug._id);
    setShowForm(true);
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setSeverity("Low");
    setEditingId(null);
    setShowForm(false);
  }

  async function resolveBug(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json", Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: "Resolved" })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Unable to resolve bug");
      }

      const updatedBug = await response.json();

      setBugs((previous) =>
        previous.map((bug) =>
          bug._id === id ? updatedBug : bug
        )
      );
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to resolve bug");
    }
  }

  async function deleteBug(id) {
    if (!window.confirm("Are you sure you want to delete this bug?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Unable to delete bug");
      }

      setBugs((previous) =>
        previous.filter((bug) => bug._id !== id)
      );
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to delete bug");
    }
  }

  // Dashboard statistics
  const openBugs = bugs.filter(
    (bug) => bug.status === "Open"
  ).length;

  const resolvedBugs = bugs.filter(
    (bug) => bug.status === "Resolved"
  ).length;

  const highBugs = bugs.filter(
    (bug) => bug.severity === "High"
  ).length;

  const resolutionRate = bugs.length
    ? Math.round((resolvedBugs / bugs.length) * 100)
    : 0;

  // Status chart
  const statusData = [
    { name: "Open", value: openBugs },
    { name: "Resolved", value: resolvedBugs }
  ];

  const statusColors = ["#5488f5", "#22c58b"];

  // Severity chart
  const severityData = ["High", "Medium", "Low"].map((level) => ({
    name: level,
    count: bugs.filter((bug) => bug.severity === level).length
  }));

  // Last seven days activity
  const activityData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const count = bugs.filter((bug) => {
      const created = new Date(bug.createdAt);
      return created >= date && created < nextDate;
    }).length;

    return {
      day: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
      }),
      count
    };
  });

  // Search and filters
  const filteredBugs = bugs.filter((bug) => {
    const matchesSearch =
      bug.title.toLowerCase().includes(search.toLowerCase()) ||
      bug.description.toLowerCase().includes(search.toLowerCase()) ||
      bug._id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || bug.status === statusFilter;

    const matchesSeverity =
      severityFilter === "All" || bug.severity === severityFilter;

    const matchesPage =
      activePage === "All" || bug.status === activePage;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesSeverity &&
      matchesPage
    );
  });

  // Recent activity
  const recentBugs = [...bugs]
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt) -
        new Date(a.updatedAt || a.createdAt)
    )
    .slice(0, 4);

  // Export CSV
  function exportCSV() {
    if (bugs.length === 0) {
      alert("No bugs available to export");
      return;
    }

    const headers = [
      "Bug ID",
      "Title",
      "Description",
      "Severity",
      "Status",
      "Created Date"
    ];

    const rows = bugs.map((bug) => [
      `BUG-${bug._id.slice(-6).toUpperCase()}`,
      bug.title,
      bug.description,
      bug.severity,
      bug.status,
      new Date(bug.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      headers,
      ...rows
    ]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "BugBridge-Reports.csv";
    link.click();

    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon"><Bug size={24} /></div>

          <div>
            <h2>BugBridge</h2>
            <span>SMART BUG TRACKING</span>
          </div>
        </div>

        <p className="sidebar-heading">WORKSPACE</p>

        {[
          ["Dashboard", "Dashboard", LayoutDashboard],
          ["All", "All Bugs", ClipboardList],
          ["Open", "Open Bugs", CircleAlert],
          ["Resolved", "Resolved Bugs", CircleCheck],
          ["Analytics", "Analytics", BarChart3],
          ["Report", "Report Bug", PlusCircle],
          ["Profile", "Profile", User]
        ].map(([page, label, Icon]) => (
          <button
            key={page}
            type="button"
            className={`nav-item ${activePage === page ? "active" : ""}`}
            onClick={() => {
              resetForm();
              setActivePage(page);
              setSearch("");
              setStatusFilter("All");
              setSeverityFilter("All");
            }}
          >
            <span className="nav-icon"><Icon size={20} /></span>
            {label}
            {page === "Open" && <span className="nav-count">{openBugs}</span>}
            {page === "Resolved" && <span className="nav-count">{resolvedBugs}</span>}
          </button>
        ))}
        <div className="sidebar-promo">
          <div className="promo-icon"><Rocket size={24} /></div>
          <h3>Build Better</h3>
          <h3>With BugBridge</h3>
          <p>Track  |  Organize  |  Resolve</p>
        </div>

        <div className="sidebar-footer">
          <div className="profile-icon">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="sidebar-user-info">
            <strong>{user?.name || "User"}</strong>
            <small>{user?.email || ""}</small>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
            title="Logout"
          >
            Logout
          </button>
        </div>

      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{{Dashboard:"Dashboard",All:"All Bugs",Open:"Open Bugs",Resolved:"Resolved Bugs",Analytics:"Analytics",Report:"Report Bug",Profile:"Profile"}[activePage]}</h2>
            <p>Smart Software Bug Tracking System</p>
          </div>

          <div className="user-profile">
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <strong>{user?.name || "User"}</strong>
              <small>{user?.email || ""}</small>
            </div>
          </div>
        </header>

        {activePage === "Profile" && (
          <section className="profile-page">
            <h2>My Profile</h2>
            <p>Account information</p>

            <div className="profile-details">
              <div className="profile-icon">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>

              <h3>{user?.name || "User"}</h3>
              <p>{user?.email || "No email available"}</p>

              <button className="logout-button" onClick={onLogout}>
                Logout
              </button>
            </div>
          </section>
        )}
        {/* DASHBOARD TITLE */}
        <div className="page-heading" style={{display: activePage === "Dashboard" ? undefined : "none"}}>

          <div>
            <h2>Welcome back! {"\uD83D\uDC4B"}</h2>
            <p>Here's what's happening with your projects today.</p>
          </div>

          <button
            className="add-btn"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
          >
            + Report a Bug
          </button>

        </div>

        {/* STATISTICS */}
        <section className="stats" style={{display: activePage === "Dashboard" ? undefined : "none"}}>

          <div className="stat-card total-card">
            <div className="stat-top">
              <div className="stat-icon total-icon"><LayoutDashboard size={24} /></div>
              <span className="stat-tag">ALL ISSUES</span>
            </div>

            <p>Total Bugs</p>
            <h2>{bugs.length}</h2>
            <small>All reported issues</small>
          </div>

          <div className="stat-card open-card">
            <div className="stat-top">
              <div className="stat-icon open-icon"><CircleAlert size={24} /></div>
              <span className="stat-tag">IN PROGRESS</span>
            </div>

            <p>Open Bugs</p>
            <h2>{openBugs}</h2>
            <small>Need attention</small>
          </div>

          <div className="stat-card resolved-card">
            <div className="stat-top">
              <div className="stat-icon resolved-icon"><CircleCheck size={24} /></div>
              <span className="stat-tag">COMPLETED</span>
            </div>

            <p>Resolved Bugs</p>
            <h2>{resolvedBugs}</h2>
            <small>Successfully fixed</small>
          </div>

          <div className="stat-card rate-card">
            <div className="stat-top">
              <div className="stat-icon rate-icon"><Target size={24} /></div>
              <span className="stat-tag">PERFORMANCE</span>
            </div>

            <p>Resolution Rate</p>
            <h2>{resolutionRate}%</h2>

            <div className="rate-progress">
              <div
                className="rate-progress-fill"
                style={{ width: `${resolutionRate}%` }}
              ></div>
            </div>

            <small>{resolvedBugs} of {bugs.length} bugs resolved</small>
          </div>

        </section>

        {/* ANALYTICS */}
        <div className="section-title" style={{display: activePage === "Analytics" ? undefined : "none"}}>
          <div>
            <h2>Analytics Overview</h2>
            <p>Understand your bug reports at a glance.</p>
          </div>
        </div>

        <section className="analytics-grid" style={{display: activePage === "Analytics" ? undefined : "none"}}>

          {/* STATUS CHART */}
          <div className="chart-card">

            <div className="chart-heading">
              <div className="chart-title-icon blue-chart-icon">O</div>
              <div>
                <h3>Bug Status</h3>
                <p>Open vs Resolved bugs</p>
              </div>
            </div>

            <div className="chart-content">

              <div className="donut-chart">
                <ResponsiveContainer width="100%" height={210}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={57}
                      outerRadius={82}
                      paddingAngle={5}
                      stroke="none"
                    >
                      {statusData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={statusColors[index]}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="donut-center">
                  <strong>{bugs.length}</strong>
                  <span>Total</span>
                </div>
              </div>

              <div className="chart-legend">
                <div>
                  <span className="legend-dot open-dot"></span>
                  <div>
                    <strong>{openBugs}</strong>
                    <small>Open</small>
                  </div>
                </div>

                <div>
                  <span className="legend-dot resolved-dot"></span>
                  <div>
                    <strong>{resolvedBugs}</strong>
                    <small>Resolved</small>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* SEVERITY CHART */}
          <div className="chart-card">

            <div className="chart-heading">
              <div className="chart-title-icon orange-chart-icon">#</div>
              <div>
                <h3>Bug Severity</h3>
                <p>Issues by severity level</p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={225}>
              <BarChart
                data={severityData}
                margin={{ top: 15, right: 5, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0f5"
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8490a5", fontSize: 11 }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8490a5", fontSize: 11 }}
                />

                <Tooltip />

                <Bar
                  dataKey="count"
                  radius={[7, 7, 0, 0]}
                  barSize={32}
                >
                  {severityData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.name === "High"
                          ? "#f36b78"
                          : entry.name === "Medium"
                          ? "#f5a64a"
                          : "#27bd91"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

          </div>

          {/* ACTIVITY CHART */}
          <div className="chart-card">

            <div className="chart-heading">
              <div className="chart-title-icon purple-chart-icon">/</div>
              <div>
                <h3>Bug Activity</h3>
                <p>Bugs reported in the last 7 days</p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={225}>
              <LineChart
                data={activityData}
                margin={{ top: 15, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0f5"
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8490a5", fontSize: 10 }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8490a5", fontSize: 11 }}
                />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#6575ed"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#6575ed",
                    strokeWidth: 2,
                    stroke: "#fff"
                  }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>

          </div>

        </section>

        {/* LOWER SECTION */}
        <section className="lower-grid" style={{display: activePage === "Dashboard" ? undefined : "none"}}>

          {/* RECENT ACTIVITY */}
          <div className="activity-card">

            <div className="section-heading">
              <div>
                <h2>Recent Activity</h2>
                <p>Latest updates on reported bugs</p>
              </div>
              <span className="activity-symbol">O</span>
            </div>

            {recentBugs.length === 0 ? (
              <div className="activity-empty">
                <span>{"\uD83D\uDCCB"}</span>
                <p>No recent activity yet.</p>
              </div>
            ) : (
              <div className="activity-list">

                {recentBugs.map((bug) => (
                  <div className="activity-item" key={bug._id}>

                    <div
                      className={`activity-marker ${
                        bug.status === "Resolved"
                          ? "marker-green"
                          : "marker-blue"
                      }`}
                    >
                      {bug.status === "Resolved" ? "✓" : "+"}
                    </div>

                    <div className="activity-info">
                      <strong>{bug.title}</strong>
                      <p>
                        {bug.status === "Resolved"
                          ? "Bug marked as resolved"
                          : "Bug reported"}
                      </p>
                      <small>
                        {new Date(
                          bug.updatedAt || bug.createdAt
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        })}
                      </small>
                    </div>

                    <span
                      className={`status-badge ${bug.status.toLowerCase()}`}
                    >
                      {bug.status}
                    </span>

                  </div>
                ))}

              </div>
            )}

          </div>

          {/* QUICK SUMMARY */}
          <div className="summary-card">

            <div className="section-heading">
              <div>
                <h2>Quick Summary</h2>
                <p>Current project health</p>
              </div>
            </div>

            <div className="summary-stat">
              <div className="summary-label">
                <span>High priority issues</span>
                <strong>{highBugs}</strong>
              </div>

              <div className="summary-track">
                <div
                  className="summary-fill high-fill"
                  style={{
                    width: `${bugs.length ? (highBugs / bugs.length) * 100 : 0}%`
                  }}
                ></div>
              </div>
            </div>

            <div className="summary-stat">
              <div className="summary-label">
                <span>Resolved issues</span>
                <strong>{resolutionRate}%</strong>
              </div>

              <div className="summary-track">
                <div
                  className="summary-fill resolved-fill"
                  style={{ width: `${resolutionRate}%` }}
                ></div>
              </div>
            </div>

            <div className="summary-note">
              <span>{"\uD83D\uDCA1"}</span>
              <p>
                Keep tracking your issues regularly to maintain
                better software quality.
              </p>
            </div>

          </div>

        </section>

        {/* REPORTED BUGS */}
        <section className="bug-section" style={{display: ["All","Open","Resolved"].includes(activePage) ? undefined : "none"}}>

          <div className="section-heading">

            <div>
              <h2>{activePage === "Open" ? "Open Bugs" : activePage === "Resolved" ? "Resolved Bugs" : "Reported Bugs"}</h2>
              <p>View, organize and manage all reported issues.</p>
            </div>

            <button className="export-btn" onClick={exportCSV}>
              Download Export CSV
            </button>

          </div>

          {/* FILTERS */}
          <div className="filters">

            <div className="filter-search">
              <span>?</span>
              <input
                type="text"
                placeholder="Search by title, description or ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Open">Open</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value)}
            >
              <option value="All">All Severity</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

          </div>

          {/* BUG TABLE */}
          <div className="table-container">

            <table>
              <thead>
                <tr>
                  <th>BUG ID</th>
                  <th>BUG DETAILS</th>
                  <th>SEVERITY</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {filteredBugs.map((bug) => (
                  <tr key={bug._id}>

                    <td>
                      <span className="bug-id">
                        BUG-{bug._id.slice(-6).toUpperCase()}
                      </span>
                    </td>

                    <td className="bug-details">
                      <strong>{bug.title}</strong>
                      <p>{bug.description}</p>
                    </td>

                    <td>
                      <span
                        className={`severity-badge ${bug.severity.toLowerCase()}`}
                      >
                        {bug.severity}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${bug.status.toLowerCase()}`}
                      >
                        <span className="status-dot"></span>
                        {bug.status}
                      </span>
                    </td>

                    <td>
                      <div className="table-actions">

                        <button
                          className="edit-btn"
                          onClick={() => editBug(bug)}
                        >
                          Edit
                        </button>

                        {bug.status === "Open" && (
                          <button
                            className="resolve-btn"
                            onClick={() => resolveBug(bug._id)}
                          >
                            Resolve
                          </button>
                        )}

                        <button
                          className="delete-btn"
                          onClick={() => deleteBug(bug._id)}
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>

            {bugs.length === 0 && (
              <div className="empty-state">
                <div>{"\uD83D\uDCE5"}</div>
                <h3>No bugs reported yet</h3>
                <p>Click Report a Bug to create your first bug report.</p>
              </div>
            )}

            {bugs.length > 0 && filteredBugs.length === 0 && (
              <div className="empty-state">
                <div>{"\uD83D\uDD0D"}</div>
                <h3>No matching bugs found</h3>
                <p>Try changing your search or filters.</p>
              </div>
            )}

          </div>

          <div className="table-footer">
            Showing {filteredBugs.length} of {bugs.length} reported bugs
          </div>

        </section>

        <footer className="app-footer">
          <p>(c) 2026 BugBridge  |  Smart Software Bug Tracking System</p>
          <span>Built with MERN Stack</span>
        </footer>

      </main>

      {/* ADD / EDIT MODAL */}
      {(showForm || activePage === "Report") && (
        <div
          className={activePage === "Report" && !showForm ? "report-page-overlay" : "modal-overlay"}
          onClick={(event) => {
            if (event.target === event.currentTarget) resetForm();
          }}
        >

          <form className="bug-modal" onSubmit={addBug}>

            <div className="modal-heading">

              <div>
                <span className="modal-label">BUG MANAGEMENT</span>
                <h2>
                  {editingId ? "Edit Bug Report" : "Report a New Bug"}
                </h2>
                <p>Provide the details of the software issue.</p>
              </div>

              <button
                type="button"
                className="close-btn"
                onClick={resetForm}
              >
                &times;
              </button>

            </div>

            <label>Bug Title</label>

            <input
              type="text"
              placeholder="e.g. Login button not working"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              minLength={3}
              maxLength={80}
            />

            <label>Description</label>

            <textarea
              placeholder="Describe the issue in detail..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
              minLength={10}
              maxLength={500}
            />

            <label>Severity Level</label>

            <select
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <div className="modal-actions">

              <button
                type="button"
                className="cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button type="submit" className="add-btn">
                {editingId ? "Update Bug" : "Save Bug"}
              </button>

            </div>

          </form>

        </div>
      )}

    </div>
  );
}

export default App;

















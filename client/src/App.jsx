import React, { useEffect, useState } from "react";
import axios from "axios";
const API = "http://localhost:5000/api";
const categories = [
  "Innovative Thoughts",
  "Company Events",
  "Technical Discussions",
  "Work Experience",
  "Property Sales & Rentals",
  "Company Growth",
  "Employee Referrals",
  "Matrimonial",
  "Birthdays",
  "Travel & Get-togethers",
];
const client = axios.create({ baseURL: API });
client.interceptors.request.use((c) => {
  const t = localStorage.getItem("cewToken");
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
export default function App() {
  const [token, setToken] = useState(localStorage.getItem("cewToken") || "");
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("cewUser") || "null"),
  );
  const [mode, setMode] = useState("login"),
    [message, setMessage] = useState(""),
    [posts, setPosts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    employeeId: "",
    company: "",
    department: "",
  });
  const [post, setPost] = useState({
    title: "",
    description: "",
    category: categories[0],
    image: null,
  });
  const [filter, setFilter] = useState(""),
    [reportPassword, setReportPassword] = useState(""),
    [report, setReport] = useState(null);
  const [users, setUsers] = useState([]);
  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  async function submitAuth(e) {
    e.preventDefault();
    setMessage("");
    try {
      if (mode === "register") {
        const { data } = await client.post("/auth/register", form);
        setMessage(data.message);
        setMode("login");
      } else {
        const { data } = await client.post("/auth/login", {
          email: form.email,
          password: form.password,
        });
        localStorage.setItem("cewToken", data.token);
        localStorage.setItem("cewUser", JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        setMessage("Login successful");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Request failed");
    }
  }
  function logout() {
    localStorage.clear();
    setToken("");
    setUser(null);
    setPosts([]);
    setReport(null);
  }
  async function loadPosts() {
    try {
      const { data } = await client.get("/posts", {
        params: filter ? { category: filter } : {},
      });
      setPosts(data);
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not load posts");
    }
  }
  useEffect(() => {
    if (token && user?.verified) loadPosts();
  }, [token, user?.verified, filter]);
  async function createPost(e) {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(post).forEach(([k, v]) => {
        if (v) fd.append(k, v);
      });
      await client.post("/posts", fd);
      setPost({ ...post, title: "", description: "", image: null });
      setMessage("Post published");
      loadPosts();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not publish post");
    }
  }
  async function loadUsers() {
    try {
      const { data } = await client.get("/admin/users");
      setUsers(data);
    } catch (e) {
      setMessage(e.response?.data?.message || "Admin access required");
    }
  }
  async function verify(id, verified) {
    try {
      await client.patch(`/admin/users/${id}/verify`, { verified });
      loadUsers();
    } catch (e) {
      setMessage(e.response?.data?.message || "Update failed");
    }
  }
  async function getReport() {
    try {
      const { data } = await client.post("/reports/summary", {
        reportPassword,
      });
      setReport(data);
      setMessage("");
    } catch (e) {
      setMessage(e.response?.data?.message || "Report access failed");
    }
  }
  async function downloadReport() {
    try {
      const { data } = await client.post(
        "/reports/employees.csv",
        { reportPassword },
        { responseType: "blob" },
      );
      const url = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "cew-employee-report.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage("Could not download report");
    }
  }
  if (!token)
    return (
      <main className="auth">
        <section className="auth-card">
          <div className="brand">
            CEW<span> NETWORK</span>
          </div>
          <p className="muted">Corporate Employee Welfare Network</p>
          <h2>
            {mode === "login" ? "Welcome back" : "Create employee account"}
          </h2>
          <form onSubmit={submitAuth}>
            {mode === "register" && (
              <>
                <input
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  required
                />
                <input
                  placeholder="Employee ID"
                  value={form.employeeId}
                  onChange={(e) => update("employeeId", e.target.value)}
                  required
                />
                <input
                  placeholder="Company name"
                  value={form.company}
                  onChange={(e) => update("company", e.target.value)}
                  required
                />
                <input
                  placeholder="Department"
                  value={form.department}
                  onChange={(e) => update("department", e.target.value)}
                />
              </>
            )}
            <input
              type="email"
              placeholder="Work email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password (minimum 8 characters)"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              required
            />
            <button>{mode === "login" ? "Login" : "Register"}</button>
          </form>
          <p>
            {mode === "login" ? "New employee?" : "Already registered?"}{" "}
            <a onClick={() => setMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? "Create account" : "Login"}
            </a>
          </p>
          {message && <p className="notice">{message}</p>}
        </section>
      </main>
    );
  return (
    <div className="layout">
      <aside>
        <div className="brand">
          CEW<span> NETWORK</span>
        </div>
        <p className="muted">Employee community</p>
        <nav>
          <a
            onClick={() => {
              setFilter("");
            }}
          >
            ⌂ &nbsp; Dashboard
          </a>
          <a onClick={() => setFilter("Company Events")}>
            ▣ &nbsp; Company Events
          </a>
          <a onClick={() => setFilter("Technical Discussions")}>
            ⌘ &nbsp; Technical
          </a>
          <a onClick={() => setFilter("Employee Referrals")}>
            ♧ &nbsp; Referrals
          </a>
          {user?.role === "admin" && (
            <a onClick={loadUsers}>⚙ &nbsp; User Management</a>
          )}
        </nav>
        <button className="secondary" onClick={logout}>
          Logout
        </button>
      </aside>
      <main className="content">
        <header>
          <div>
            <h1>Employee Community</h1>
            <p className="muted">Welcome, {user?.name}</p>
          </div>
          <span className="status">
            {user?.verified ? "Verified employee" : "Pending verification"}
          </span>
        </header>
        {message && <p className="notice">{message}</p>}
        {!user?.verified && user?.role !== "admin" ? (
          <section className="panel">
            <h2>Verification pending</h2>
            <p>
              Your registration has been received. An administrator must verify
              your employee ID before you can access the community.
            </p>
          </section>
        ) : (
          <>
            <section className="panel">
              <h2>Share with your colleagues</h2>
              <form onSubmit={createPost} className="postform">
                <input
                  placeholder="Post title"
                  value={post.title}
                  onChange={(e) => setPost({ ...post, title: e.target.value })}
                  required
                />
                <select
                  value={post.category}
                  onChange={(e) =>
                    setPost({ ...post, category: e.target.value })
                  }
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <textarea
                  placeholder="Write your post..."
                  value={post.description}
                  onChange={(e) =>
                    setPost({ ...post, description: e.target.value })
                  }
                  required
                />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) =>
                    setPost({ ...post, image: e.target.files[0] })
                  }
                />
                <button>Publish post</button>
              </form>
            </section>
            <div className="feed-head">
              <h2>Community posts</h2>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="feed">
              {posts.map((p) => (
                <article className="panel" key={p._id}>
                  <span className="tag">{p.category}</span>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  {p.image && (
                    <img
                      className="post-image"
                      src={`http://localhost:5000${p.image}`}
                      alt="Post attachment"
                    />
                  )}
                  <small>
                    By {p.author?.name || "Employee"} ·{" "}
                    {new Date(p.createdAt).toLocaleString()}
                  </small>
                </article>
              ))}
              {posts.length === 0 && (
                <p className="muted">
                  No posts yet. Be the first to share something.
                </p>
              )}
            </div>
            {user?.role === "admin" && (
              <section className="panel">
                <h2>Administration & reports</h2>
                <button className="secondary" onClick={loadUsers}>
                  Refresh employee list
                </button>
                {users.map((u) => (
                  <div className="user-row" key={u._id}>
                    <span>
                      {u.name} · {u.employeeId} · {u.company} ·{" "}
                      {u.verified ? "Verified" : "Pending"}
                    </span>
                    {!u.verified && (
                      <button onClick={() => verify(u._id, true)}>
                        Verify
                      </button>
                    )}
                  </div>
                ))}
                <h3>Protected reports</h3>
                <input
                  type="password"
                  placeholder="Re-enter report password"
                  value={reportPassword}
                  onChange={(e) => setReportPassword(e.target.value)}
                />
                <button onClick={getReport}>View report</button>
                <button className="secondary" onClick={downloadReport}>
                  Download employee CSV
                </button>
                {report && (
                  <p>
                    Employees: {report.totalEmployees} · Posts:{" "}
                    {report.totalPosts}
                  </p>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Circle,
  ClipboardList,
  Clock3,
  Plus,
  Search,
  Trash2,
  Pencil,
  CheckCircle2,
  ListTodo,
} from "lucide-react";

const API = "http://localhost:5000/api/tasks";

// LOGIN COMPONENT
function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleLogin(e) {
    e.preventDefault();

    if (
      email === "admin@taskflow.com" &&
      password === "123456"
    ) {
      onLogin();
    } else {
      setError("Invalid email or password");
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#f5f6fc",
      }}
    >
      <form
        onSubmit={handleLogin}
        style={{
          background: "white",
          padding: "40px",
          borderRadius: "16px",
          width: "320px",
          boxShadow: "0 5px 25px #0001",
        }}
      >
        <h1 style={{ color: "#6856e8" }}>TaskFlow</h1>

        <p>Welcome back! Login to continue.</p>

        <label>Email</label>

        <input
          style={{
            width: "100%",
            padding: "12px",
            margin: "10px 0",
          }}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter email"
          required
        />

        <label>Password</label>

        <input
          style={{
            width: "100%",
            padding: "12px",
            margin: "10px 0",
          }}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          required
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button
          style={{
            width: "100%",
            padding: "13px",
            background: "#6856e8",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Login
        </button>

        <p style={{ fontSize: "12px", color: "#777" }}>
          Demo: admin@taskflow.com / 123456
        </p>
      </form>
    </div>
  );
}

// MAIN APP
export default function App() {
  const [loggedIn, setLoggedIn] = useState(
    localStorage.getItem("taskflow_login") === "true"
  );

  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  // LOAD TASKS
  async function load() {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Failed to load tasks");
      }

      const data = await response.json();
      setTasks(data);
      setError("");
    } catch {
      setError(
        "Backend connect agilla. Terminal alli backend running ideya check maadi."
      );
    }
  }

  useEffect(() => {
    if (loggedIn) {
      load();
    }
  }, [loggedIn]);

  // DASHBOARD STATISTICS
  const stats = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((x) => !x.completed).length,
      done: tasks.filter((x) => x.completed).length,
    }),
    [tasks]
  );

  // SEARCH AND FILTER
  const shown = tasks.filter(
    (x) =>
      x.title.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All" ||
        (filter === "Pending" && !x.completed) ||
        (filter === "Completed" && x.completed))
  );

  // RESET FORM
  function reset() {
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setEditing(null);
  }

  // ADD OR UPDATE TASK
  async function submit(e) {
    e.preventDefault();

    try {
      const response = await fetch(
        editing ? API + "/" + editing : API,
        {
          method: editing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            description,
            priority,
          }),
        }
      );

      if (!response.ok) {
        setError("Could not save task");
        return;
      }

      reset();
      load();
    } catch {
      setError("Unable to connect to backend");
    }
  }

  // COMPLETE TASK
  async function toggle(x) {
    try {
      await fetch(API + "/" + x.id, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !x.completed,
        }),
      });

      load();
    } catch {
      setError("Could not update task");
    }
  }

  // DELETE TASK
  async function remove(id) {
    if (confirm("Delete this task?")) {
      try {
        await fetch(API + "/" + id, {
          method: "DELETE",
        });

        load();
      } catch {
        setError("Could not delete task");
      }
    }
  }

  // EDIT TASK
  function edit(x) {
    setEditing(x.id);
    setTitle(x.title);
    setDescription(x.description || "");
    setPriority(x.priority);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // LOGOUT
  function logout() {
    localStorage.removeItem("taskflow_login");
    setLoggedIn(false);
    reset();
  }

  // SHOW LOGIN SCREEN
  if (!loggedIn) {
    return (
      <LoginScreen
        onLogin={() => {
          localStorage.setItem("taskflow_login", "true");
          setLoggedIn(true);
        }}
      />
    );
  }

  // TASKFLOW DASHBOARD
  return (
    <div className="layout">
      <aside>
        <div className="logo">
          <span>
            <ListTodo />
          </span>
          TaskFlow
        </div>

        <small>WORKSPACE</small>

        <div className="nav">
          <ClipboardList /> My Tasks
        </div>

        <p className="hint">
          Keep your day organized, one task at a time.
        </p>

        <div className="profile">
          <b>TF</b>

          <div>
            My Workspace
            <small>Personal planner</small>
          </div>
        </div>
      </aside>

      <main>
        <header>
          <div>
            <small>YOUR WORKSPACE</small>
            <h1>My Tasks</h1>
          </div>

          <div
            style={{
              display: "flex",
              gap: "12px",
              alignItems: "center",
            }}
          >
            <label className="pill">
              <Clock3 /> Stay productive
            </label>

            <button onClick={logout}>Logout</button>
          </div>
        </header>

        <section className="hero">
          <div>
            <small>TASK MANAGEMENT</small>
            <h2>Make today count.</h2>
            <p>
              Plan your work and keep track of your progress.
            </p>
          </div>

          <CheckCircle2 size={76} />
        </section>

        <section className="stats">
          <div>
            <i>
              <ClipboardList />
            </i>

            <span>
              Total tasks
              <strong>{stats.total}</strong>
            </span>
          </div>

          <div>
            <i className="orange">
              <Clock3 />
            </i>

            <span>
              Pending
              <strong>{stats.pending}</strong>
            </span>
          </div>

          <div>
            <i className="green">
              <CheckCircle2 />
            </i>

            <span>
              Completed
              <strong>{stats.done}</strong>
            </span>
          </div>
        </section>

        <section className="grid">
          {/* CREATE TASK PANEL */}
          <div className="panel">
            <small>GET THINGS DONE</small>

            <h3>
              {editing ? "Edit task" : "Create a task"}
            </h3>

            <form onSubmit={submit}>
              <label>Task title</label>

              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                required
              />

              <label>
                Description <em>Optional</em>
              </label>

              <textarea
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a few details..."
              />

              <label>Priority</label>

              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>

              <div className="buttons">
                <button className="primary">
                  {editing ? "Save changes" : "Add task"}
                  <Plus size={16} />
                </button>

                {editing && (
                  <button type="button" onClick={reset}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* TASK LIST PANEL */}
          <div className="panel">
            <small>YOUR TO-DO LIST</small>

            <h3>
              Task list <em>{shown.length}</em>
            </h3>

            <div className="tools">
              <div>
                {["All", "Pending", "Completed"].map((f) => (
                  <button
                    className={filter === f ? "active" : ""}
                    onClick={() => setFilter(f)}
                    key={f}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <label className="search">
                <Search size={15} />

                <input
                  placeholder="Search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
            </div>

            {error && <p className="error">{error}</p>}

            {shown.length === 0 ? (
              <div className="empty">
                No tasks here yet.
                <small>Add a task to get started.</small>
              </div>
            ) : (
              shown.map((x) => (
                <article
                  className={x.completed ? "done" : ""}
                  key={x.id}
                >
                  <button
                    className="check"
                    onClick={() => toggle(x)}
                  >
                    {x.completed ? <Check /> : <Circle />}
                  </button>

                  <div className="task">
                    <b>{x.title}</b>

                    {x.description && <p>{x.description}</p>}

                    <small
                      className={
                        "priority " + x.priority.toLowerCase()
                      }
                    >
                      {x.priority} priority
                    </small>
                  </div>

                  <button
                    className="icon"
                    onClick={() => edit(x)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="icon"
                    onClick={() => remove(x.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </article>
              ))
            )}
          </div>
        </section>

        <footer>
          TaskFlow · Simple planning. Better progress.
        </footer>
      </main>
    </div>
  );
}
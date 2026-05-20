import "./App.css";
import { useState } from "react";
import { auth, db } from "./firebase/firebase";

import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from "firebase/auth";

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
  updateDoc
} from "firebase/firestore";

function App() {
  const [user, setUser] = useState(null);
  const [task, setTask] = useState("");
  const [category, setCategory] = useState("Study");
  const [priority, setPriority] = useState("Low");
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const provider = new GoogleAuthProvider();

  async function loginGoogle() {
    try {
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      await loadTasks(result.user.uid);
    } catch (error) {
      console.log(error);
    }
  }

  async function logout() {
    await signOut(auth);
    setUser(null);
    setTasks([]);
  }

  async function loadTasks(uid) {
    const q = query(
      collection(db, "tasks"),
      where("userId", "==", uid)
    );

    const snapshot = await getDocs(q);

    const taskList = snapshot.docs.map((docItem) => ({
      id: docItem.id,
      ...docItem.data()
    }));

    setTasks(taskList);
  }

  async function addTask() {
    if (task.trim() === "" || !user) return;

    const newTask = {
      text: task,
      category: category,
      priority: priority,
      completed: false,
      userId: user.uid,
      createdAt: new Date().toLocaleString()
    };

    const docRef = await addDoc(collection(db, "tasks"), newTask);

    setTasks([...tasks, { id: docRef.id, ...newTask }]);
    setTask("");
  }

  async function deleteTask(id) {
    await deleteDoc(doc(db, "tasks", id));
    setTasks(tasks.filter((item) => item.id !== id));
  }

  async function toggleComplete(item) {
    const taskRef = doc(db, "tasks", item.id);

    await updateDoc(taskRef, {
      completed: !item.completed
    });

    const updatedTasks = tasks.map((taskItem) => {
      if (taskItem.id === item.id) {
        return {
          ...taskItem,
          completed: !taskItem.completed
        };
      }

      return taskItem;
    });

    setTasks(updatedTasks);
  }

  const completedTasks = tasks.filter((item) => item.completed).length;

  const filteredTasks = tasks.filter((item) => {
    const text = item.text ? item.text.toLowerCase() : "";
    const searchText = search.toLowerCase();

    const matchesSearch = text.includes(searchText);

    if (filter === "Completed") {
      return item.completed && matchesSearch;
    }

    if (filter === "Pending") {
      return !item.completed && matchesSearch;
    }

    if (filter === "High") {
      return item.priority === "High" && matchesSearch;
    }

    return matchesSearch;
  });

  return (
    <div className="container">
      <h1>DevTask Pro ⚡</h1>

      {!user && (
        <button className="login-btn" onClick={loginGoogle}>
          Login with Google
        </button>
      )}

      {user && (
        <>
          <div className="profile">
            <img src={user.photoURL} alt="profile" />

            <h2>Welcome, {user.displayName}</h2>

            <p>{user.email}</p>

            <button className="logout-btn" onClick={logout}>
              Logout
            </button>
          </div>

          <div className="dashboard">
            <div className="card">
              <h3>Total</h3>
              <p>{tasks.length}</p>
            </div>

            <div className="card">
              <h3>Completed</h3>
              <p>{completedTasks}</p>
            </div>

            <div className="card">
              <h3>Pending</h3>
              <p>{tasks.length - completedTasks}</p>
            </div>
          </div>

          <div className="task-box">
            <input
              type="text"
              placeholder="Add a task..."
              value={task}
              onChange={(e) => setTask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addTask();
                }
              }}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Study">Study</option>
              <option value="Work">Work</option>
              <option value="Fitness">Fitness</option>
              <option value="Coding">Coding</option>
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <button onClick={addTask}>Add</button>
          </div>

          <div className="filters">
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button onClick={() => setFilter("All")}>All</button>
            <button onClick={() => setFilter("Completed")}>Completed</button>
            <button onClick={() => setFilter("Pending")}>Pending</button>
            <button onClick={() => setFilter("High")}>High</button>
          </div>

          {filteredTasks.length === 0 && (
            <p className="empty">No tasks found.</p>
          )}

          <div className="tasks">
            {filteredTasks.map((item) => (
              <div
                className={item.completed ? "task-item completed" : "task-item"}
                key={item.id}
              >
                <div>
                  <h3>{item.text}</h3>
                  <p>📂 {item.category}</p>
                  <p>🔥 {item.priority}</p>
                  <small>{item.createdAt}</small>
                </div>

                <div className="actions">
                  <button
                    className="done-btn"
                    onClick={() => toggleComplete(item)}
                  >
                    ✔
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(item.id)}
                  >
                    X
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default App;
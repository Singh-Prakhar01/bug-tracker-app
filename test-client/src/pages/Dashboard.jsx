import { useEffect, useState } from "react";
import axios from "axios";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";


function Dashboard() {
  const token = localStorage.getItem("token");

  const [bugs, setBugs] = useState([]);
  const [users, setUsers] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium"
  });
  const logout = () => {
  localStorage.removeItem("token");
  window.location.href = "/"; // go to login
};

  //  GET BUGS
  const getBugs = async () => {
    const res = await axios.get("http://localhost:5000/api/bugs", {
      headers: { Authorization: token }
    });
    setBugs(res.data);
  };

  //  GET USERS
  const getUsers = async () => {
    const res = await axios.get("http://localhost:5000/api/auth/users");
    setUsers(res.data);
  };

useEffect(() => {
  getBugs();
  getUsers();

  const interval = setInterval(() => {
    getBugs(); // 🔁 auto refresh
  }, 3000);

  return () => clearInterval(interval); // cleanup
}, []);

  //  FORM HANDLE
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  //  CREATE BUG
  const createBug = async () => {
    if (!form.title) return alert("Title required!");

    await axios.post("http://localhost:5000/api/bugs", form, {
      headers: { Authorization: token }
    });

    setForm({ title: "", description: "", priority: "Medium" });
    getBugs();
  };

  //  DELETE BUG
  const deleteBug = async (id) => {
    await axios.delete(`http://localhost:5000/api/bugs/${id}`, {
      headers: { Authorization: token }
    });
    getBugs();
  };

  //  UPDATE STATUS
  const updateStatus = async (id, status) => {
    await axios.put(
      `http://localhost:5000/api/bugs/${id}`,
      { status },
      { headers: { Authorization: token } }
    );
    getBugs();
  };

  //  ASSIGN USER
  const assignBug = async (bugId, userId) => {
    await axios.put(
      `http://localhost:5000/api/bugs/assign/${bugId}`,
      { userId },
      { headers: { Authorization: token } }
    );
    getBugs();
  };

  //  DRAG DROP
  const onDragEnd = async (result) => {
    if (!result.destination) return;

    await axios.put(
      `http://localhost:5000/api/bugs/${result.draggableId}`,
      { status: result.destination.droppableId },
      { headers: { Authorization: token } }
    );

    getBugs();
  };

  //  FILTER BUGS
  const openBugs = bugs.filter((b) => b.status === "Open");
  const progressBugs = bugs.filter((b) => b.status === "In Progress");
  const closedBugs = bugs.filter((b) => b.status === "Closed");

  //  BUG CARD
  const BugCard = ({ bug }) => (
    <div style={cardStyle}>
      <h4>{bug.title}</h4>
      <p style={{ color: "#666" }}>{bug.description}</p>

      {/* ASSIGNED USER */}
      <p>
        👤 Assigned:{" "}
        <strong>
          {bug.assignedTo ? bug.assignedTo.name : "Unassigned"}
        </strong>
      </p>

      {/* DROPDOWN */}
      <select
        value={bug.assignedTo?._id || ""}
        onChange={(e) => assignBug(bug._id, e.target.value)}
        style={selectStyle}
      >
        <option value="">Unassigned</option>

        {users.map((user) => (
          <option key={user._id} value={user._id}>
            {user.name}
          </option>
        ))}
      </select>

      {/* PRIORITY */}
      <p>
        Priority:{" "}
        <span
          style={{
            color:
              bug.priority === "High"
                ? "#ff6b6b"
                : bug.priority === "Medium"
                ? "#ffa94d"
                : "#51cf66",
            fontWeight: "bold"
          }}
        >
          {bug.priority}
        </span>
      </p>

      {/* BUTTONS */}
      <div style={{ marginTop: 10 }}>
        <button style={btn} onClick={() => updateStatus(bug._id, "Open")}>
          Open
        </button>
        <button style={btn} onClick={() => updateStatus(bug._id, "In Progress")}>
          Progress
        </button>
        <button style={btn} onClick={() => updateStatus(bug._id, "Closed")}>
          Close
        </button>
        <button style={deleteBtn} onClick={() => deleteBug(bug._id)}>
          Delete
        </button>
      </div>
    </div>
  );

  const columnStyle = (color) => ({
    flex: 1,
    padding: 15,
    borderRadius: 20,
    background: color,
    minHeight: "70vh"
  });

  return (
    <div style={container}>
      <h1 style={title}>🐞 Bug Tracker Dashboard</h1>

      {/* FORM */}
      <div style={formBox}>
        <input
          name="title"
          placeholder="Bug title"
          value={form.title}
          onChange={handleChange}
          style={inputStyle}
        />

        <input
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          style={inputStyle}
        />

        <select
          name="priority"
          value={form.priority}
          onChange={handleChange}
          style={inputStyle}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>

        <button onClick={createBug} style={addBtn}>
          + Add Bug
        </button>
      </div>

      {/* BOARD */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div style={{ display: "flex", gap: 20 }}>
          <Droppable droppableId="Open">
            {(p) => (
              <div ref={p.innerRef} {...p.droppableProps} style={columnStyle("#e6f7f1")}>
                <h2>🟢 Open</h2>
                {openBugs.map((bug, i) => (
                  <Draggable key={bug._id} draggableId={bug._id} index={i}>
                    {(p) => (
                      <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>
                        <BugCard bug={bug} />
                      </div>
                    )}
                  </Draggable>
                ))}
                {p.placeholder}
              </div>
            )}
          </Droppable>

          <Droppable droppableId="In Progress">
            {(p) => (
              <div ref={p.innerRef} {...p.droppableProps} style={columnStyle("#fff4e5")}>
                <h2>🟡 In Progress</h2>
                {progressBugs.map((bug, i) => (
                  <Draggable key={bug._id} draggableId={bug._id} index={i}>
                    {(p) => (
                      <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>
                        <BugCard bug={bug} />
                      </div>
                    )}
                  </Draggable>
                ))}
                {p.placeholder}
              </div>
            )}
          </Droppable>

          <Droppable droppableId="Closed">
            {(p) => (
              <div ref={p.innerRef} {...p.droppableProps} style={columnStyle("#fde8e8")}>
                <h2>🔴 Closed</h2>
                {closedBugs.map((bug, i) => (
                  <Draggable key={bug._id} draggableId={bug._id} index={i}>
                    {(p) => (
                      <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>
                        <BugCard bug={bug} />
                      </div>
                    )}
                  </Draggable>
                ))}
                {p.placeholder}
              </div>
            )}
          </Droppable>
        </div>
        </DragDropContext>
        <div style={container}>
  
    {/*  LOGOUT BUTTON */}
      <button
      onClick={logout}
      style={{
        position: "absolute",
        top: 20,
        right: 20,
        background: "#ff6b6b",
        color: "#fff",
        border: "none",
        padding: "8px 14px",
        borderRadius: 8,
        cursor: "pointer"
      }}
    >
      Logout
    </button>
    </div>
      
      </div>
    );
  }


// 🎨 STYLES
const container = {
  position: "relative",   // ✅ ADD THIS
  minHeight: "100vh",
  padding: 20,
  background: "linear-gradient(135deg, #f5f7fa, #e4ecf7)"
};

const title = {
  marginBottom: 20,
  fontSize: 28
};

const formBox = {
  background: "#fff",
  padding: 15,
  borderRadius: 12,
  marginBottom: 25,
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
};

const inputStyle = {
  marginRight: 10,
  padding: 10,
  borderRadius: 8,
  border: "1px solid #ccc"
};

const addBtn = {
  background: "#4a90e2",
  color: "#fff",
  padding: "10px 16px",
  border: "none",
  borderRadius: 8,
  cursor: "pointer"
};

const cardStyle = {
  background: "#ffffff",
  padding: 15,
  borderRadius: 12,
  marginBottom: 12,
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
};

const selectStyle = {
  marginTop: 8,
  marginBottom: 10,
  padding: 6,
  borderRadius: 6
};

const btn = {
  marginRight: 5,
  padding: "5px 10px",
  borderRadius: 6,
  border: "1px solid #ccc",
  cursor: "pointer"
};

const deleteBtn = {
  background: "#ff6b6b",
  color: "#fff",
  padding: "5px 10px",
  borderRadius: 6,
  border: "none",
  cursor: "pointer"
};

export default Dashboard;
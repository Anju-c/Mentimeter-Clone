import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Modal from "./Modal"; // Import the new Modal component

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER"
  });
  const [modalMessage, setModalMessage] = useState(""); // State for modal message
  const navigate = useNavigate();

  const signup = async () => {
    try {
      await axios.post("http://localhost:3003/signup", form);
      setModalMessage("Signup successful. You can now log in."); // Set modal message
      setTimeout(() => {
        setModalMessage("");
        navigate("/");
      }, 1500); // Redirect after a short delay
    } catch (err) {
      setModalMessage("Signup failed. User might already exist or invalid data."); // Set modal message
    }
  };

  return (
    <div className="card"> {/* Apply the card class */}
      <h1>Sign Up</h1>
      <input placeholder="Name" onChange={e => setForm({ ...form, name: e.target.value })} />
      <input placeholder="Email" onChange={e => setForm({ ...form, email: e.target.value })} />
      <input placeholder="Password" type="password" onChange={e => setForm({ ...form, password: e.target.value })} />
      <select onChange={e => setForm({ ...form, role: e.target.value })}>
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
      </select>
      <button onClick={signup}>Sign Up</button>
      <Modal message={modalMessage} onClose={() => setModalMessage("")} /> {/* Render Modal */}
    </div>
  );
}

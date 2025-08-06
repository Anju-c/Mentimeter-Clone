import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Modal from "./Modal"; // Import the new Modal component

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [modalMessage, setModalMessage] = useState(""); // State for modal message
  const navigate = useNavigate();

  const login = async () => {
    try {
      const res = await axios.post("http://localhost:3003/signin", { email, password });
      localStorage.setItem("token", res.data.token);
      const profile = await axios.get("http://localhost:3003/profile", {
        headers: { Authorization: res.data.token }
      });

      if (profile.data.role === "ADMIN") navigate("/create");
      else navigate("/join");
    } catch (err) {
      setModalMessage("Login failed. Please check your credentials."); // Set modal message
    }
  };

  return (
    <div className="card"> {/* Apply the card class */}
      <h1>Login</h1>
      <input type="email" placeholder="Email" onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
      <button onClick={login}>Login</button>
      <Modal message={modalMessage} onClose={() => setModalMessage("")} /> {/* Render Modal */}
    </div>
  );
}

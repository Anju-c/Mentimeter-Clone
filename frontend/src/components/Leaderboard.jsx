import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Modal from "./Modal"; // Import the new Modal component

export default function Leaderboard() {
  const { quizId } = useParams();
  const [results, setResults] = useState([]);
  const [modalMessage, setModalMessage] = useState(""); // State for modal message

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios.get(`http://localhost:3003/result/${quizId}`, {
      headers: { Authorization: token }
    }).then(res => {
      setResults(res.data.results);
    }).catch(err => {
      setModalMessage("Error loading leaderboard. Please try again later."); // Set modal message
    });
  }, [quizId]);

  return (
    <div className="card"> {/* Apply the card class */}
      <h2>Leaderboard</h2>
      {results.length > 0 ? (
        <div className="space-y-2">
          {results.map((r, i) => (
            <div key={i} className="flex justify-between items-center bg-gray-50 p-3 rounded-md shadow-sm">
              <span className="font-semibold text-lg">{i + 1}. {r.name}</span>
              <span className="text-primary-color font-bold text-xl">{r.score}/{r.total}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-600">No results yet for this quiz.</p>
      )}
      <Modal message={modalMessage} onClose={() => setModalMessage("")} /> {/* Render Modal */}
    </div>
  );
}

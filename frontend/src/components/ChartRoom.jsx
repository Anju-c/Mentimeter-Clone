import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import io from "socket.io-client";
import Modal from "./Modal"; // Import the new Modal component
// Import Recharts components - Make sure you have installed 'recharts' (npm install recharts)
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const socket = io("http://localhost:3003");

export default function ChartRoom() {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [modalMessage, setModalMessage] = useState(""); // State for modal message
  const navigate = useNavigate();
  const [voteCounts, setVoteCounts] = useState({}); // To store live vote counts

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios.get(`http://localhost:3003/quiz/${quizId}`, {
      headers: { Authorization: token }
    }).then(res => {
      setQuiz(res.data);
      // Initialize vote counts for each question and option
      const initialCounts = {};
      res.data.questions.forEach(q => {
        initialCounts[q.id] = {
          [q.option1]: 0,
          [q.option2]: 0,
          [q.option3]: 0,
          [q.option4]: 0,
        };
      });
      setVoteCounts(initialCounts);
    }).catch(() => {
      setModalMessage("Failed to load quiz for charting.");
    });

    // Join the poll room
    socket.emit("join_poll", quizId);

    // Listen for vote updates
    socket.on("vote_update", ({ questionId, selectedOption }) => {
      setVoteCounts(prevCounts => {
        const newCounts = { ...prevCounts };
        if (newCounts[questionId] && newCounts[questionId][selectedOption] !== undefined) {
          newCounts[questionId] = {
            ...newCounts[questionId],
            [selectedOption]: newCounts[questionId][selectedOption] + 1
          };
        }
        return newCounts;
      });
    });

    return () => {
      socket.off("vote_update");
    };
  }, [quizId]);

  const handleOptionChange = (questionId, selectedOption) => {
    setAnswers(prev => ({ ...prev, [questionId]: selectedOption }));

    // Emit vote to WebSocket
    socket.emit("submit_vote", {
      quizId,
      questionId,
      selectedOption
    });
  };

  const handleSubmit = () => {
    const token = localStorage.getItem("token");

    const formattedAnswers = Object.entries(answers).map(([questionId, selectedOption]) => ({
      questionId: parseInt(questionId),
      selectedOption
    }));

    axios.post(`http://localhost:3003/quiz/${quizId}/submit`, {
      answers: formattedAnswers
    }, {
      headers: { Authorization: token }
    }).then(() => {
      navigate(`/result/${quizId}`);
    }).catch(() => {
      setModalMessage("Failed to submit quiz.");
    });
  };

  if (!quiz) return <div>Loading...</div>;

  return (
    <div className="card"> {/* Apply the card class */}
      <h2>{quiz.title}</h2>
      {quiz.questions.map(q => (
        <div key={q.id} className="my-4 p-4 border rounded-lg bg-gray-50 shadow-sm">
          <h4 className="text-lg font-semibold mb-3">{q.title}</h4>
          <div className="flex flex-col space-y-2">
            {[q.option1, q.option2, q.option3, q.option4].map((opt, idx) => {
              const optKey = `option${idx + 1}`;
              const currentVoteCount = voteCounts[q.id]?.[opt] || 0; // Get vote count for this option
              return (
                <div key={optKey} className="flex items-center justify-between p-2 bg-white rounded-md border border-gray-200">
                  <label className="flex items-center flex-grow cursor-pointer">
                    {/* Changed value to option text for consistency with vote_update */}
                    <input
                      type="radio"
                      name={`q_${q.id}`}
                      value={opt}
                      checked={answers[q.id] === opt}
                      onChange={() => handleOptionChange(q.id, opt)} // Pass option text
                      className="mr-2"
                    />
                    <span className="text-gray-800">{opt}</span>
                  </label>
                  <span className="text-primary-color font-bold text-right min-w-[30px]">{currentVoteCount}</span>
                </div>
              );
            })}
          </div>
          {/* Integrate a chart here using Recharts */}
          <div className="chart-container mt-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={Object.entries(voteCounts[q.id] || {}).map(([name, value]) => ({ name, value }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ))}
      <button onClick={handleSubmit} className="mt-4 bg-primary-color"> {/* Apply specific button class */}
        Submit Quiz
      </button>
      <Modal message={modalMessage} onClose={() => setModalMessage("")} /> {/* Render Modal */}
    </div>
  );
}

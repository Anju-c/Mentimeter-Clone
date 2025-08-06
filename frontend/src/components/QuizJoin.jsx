import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function QuizJoin() {
  const [quizId, setQuizId] = useState("");
  const navigate = useNavigate();

  return (
    <div className="card"> {/* Apply the card class */}
      <h1>Join Quiz</h1>
      <input type="text" placeholder="Enter Quiz ID" onChange={e => setQuizId(e.target.value)} />
      <button onClick={() => navigate(`/quiz/${quizId}`)}>Join</button>
    </div>
  );
}

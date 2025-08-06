import { useState } from "react";
import axios from "axios";
import Modal from "./Modal"; // Import the new Modal component

export default function QuizCreate() {
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([]);
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [answer, setAnswer] = useState("");
  const [quizId, setQuizId] = useState(null);
  const [modalMessage, setModalMessage] = useState(""); // State for modal message

  const addQuestion = () => {
    if (!questionText || options.includes("") || !answer) {
      setModalMessage("Please fill out all fields for the question.");
      return;
    }

    setQuestions(prevQuestions => [ // Use functional update for setQuestions
      ...prevQuestions,
      {
        title: questionText,
        option1: options[0],
        option2: options[1],
        option3: options[2],
        option4: options[3],
        answer
      }
    ]);
    setQuestionText("");
    setOptions(["", "", "", ""]);
    setAnswer("");
    setModalMessage("Question added successfully!");
  };

  const createQuiz = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setModalMessage("Login required to create a quiz.");
      return;
    }

    if (!title || questions.length === 0) {
      setModalMessage("Quiz title and at least one question are required.");
      return;
    }

    axios.post("http://localhost:3003/quiz", {
      title,
      questions
    }, {
      headers: { Authorization: token }
    }).then(res => {
      setQuizId(res.data.quizId);
      setModalMessage("Quiz created successfully!");
    }).catch(err => {
      setModalMessage("Failed to create quiz. Please try again.");
    });
  };

  const copyToClipboard = () => {
    // navigator.clipboard.writeText(quizId); // This might not work in some iframe environments
    const el = document.createElement('textarea');
    el.value = quizId;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    setModalMessage("Quiz ID copied to clipboard!");
  };

  return (
    <div className="card"> {/* Apply the card class */}
      <h2>📝 Create Quiz</h2>
      <input
        type="text"
        placeholder="Quiz Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <h3>Add Question</h3>
      <input
        type="text"
        placeholder="Question"
        value={questionText}
        onChange={e => setQuestionText(e.target.value)}
      />
      {options.map((opt, i) => (
        <input
          key={i}
          type="text"
          placeholder={`Option ${i + 1}`}
          value={opt}
          onChange={e => {
            const newOptions = [...options];
            newOptions[i] = e.target.value;
            setOptions(newOptions);
          }}
        />
      ))}
      <input
        type="text"
        placeholder="Correct Answer (must match one of the options)"
        value={answer}
        onChange={e => setAnswer(e.target.value)}
      />

      <button
        onClick={addQuestion}
        className="bg-blue-600" // Use the specific button class
      >
        ➕ Add Question
      </button>

      {questions.length > 0 && (
        <div className="mt-6 p-4 bg-gray-100 rounded-lg shadow-inner">
          <h4 className="text-lg font-semibold text-secondary-color mb-3">Questions Added ({questions.length}):</h4>
          <ul className="list-disc list-inside text-left space-y-1">
            {questions.map((q, index) => (
              <li key={index} className="text-gray-700">
                <strong>{index + 1}.</strong> {q.title} (Correct: {q.answer})
              </li>
            ))}
          </ul>
        </div>
      )}

      <br />

      <button
        onClick={createQuiz}
        className="bg-green-600" // Use the specific button class
      >
        ✅ Create Quiz
      </button>

      {quizId && (
        <div className="quiz-id-display"> {/* Apply the quiz-id-display class */}
          <h3 className="text-xl font-bold text-green-700">Quiz Created!</h3>
          <p className="text-gray-800">Quiz ID: <strong>{quizId}</strong></p>
          <button
            onClick={copyToClipboard}
            className="bg-indigo-600" // Use the specific button class
          >
            📋 Copy Quiz ID
          </button>
        </div>
      )}
      <Modal message={modalMessage} onClose={() => setModalMessage("")} /> {/* Render Modal */}
    </div>
  );
}

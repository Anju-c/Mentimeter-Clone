import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Modal from "./Modal"; // Import the new Modal component

export default function QuizRoom() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [modalMessage, setModalMessage] = useState(""); // State for modal message
  const [selectedOptionForCurrentQuestion, setSelectedOptionForCurrentQuestion] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get(`http://localhost:3003/quiz/${quizId}`, {
        headers: { Authorization: token }
      })
      .then(res => {
        setQuiz(res.data);
        console.log("Quiz loaded:", res.data); // Debug: See full quiz data
        console.log("Number of questions:", res.data.questions.length); // Debug: Check question count
      })
      .catch(() => setModalMessage("Failed to load quiz. Please check the Quiz ID.")); // Set modal message
  }, [quizId]);

  const handleAnswer = (selectedText) => {
    if (selectedOptionForCurrentQuestion) return; // Prevent multiple selections for the same question

    const q = quiz.questions[currentIndex];
    const isCorrect = selectedText === q.ans;

    setFeedback(isCorrect ? "✅ Correct!" : "❌ Wrong!");
    setSelectedOptionForCurrentQuestion(selectedText); // Store selected option for styling

    if (isCorrect) setScore(prev => prev + 1);

    setSelectedAnswers(prev => [
      ...prev,
      {
        questionId: q.id,
        selectedOption: selectedText
      }
    ]);

    // Debug: Log current state before timeout
    console.log(`Question ${currentIndex + 1} answered. Correct: ${isCorrect}`);
    console.log(`Current Index: ${currentIndex}, Total Questions: ${quiz.questions.length}`);

    setTimeout(() => {
      setFeedback("");
      setSelectedOptionForCurrentQuestion(null); // Clear selection for next question
      if (currentIndex + 1 < quiz.questions.length) {
        setCurrentIndex(prev => prev + 1);
        console.log("Moving to next question:", currentIndex + 1); // Debug: Confirm progression
      } else {
        submitQuiz();
        console.log("Last question answered. Submitting quiz."); // Debug: Confirm submission
      }
    }, 1500); // Give user time to see feedback
  };

  const submitQuiz = () => {
    const token = localStorage.getItem("token");
    axios
      .post(`http://localhost:3003/quiz/${quizId}/submit`, { answers: selectedAnswers }, {
        headers: { Authorization: token }
      })
      .then(res => {
        setIsFinished(true);
        console.log("Quiz submitted successfully:", res.data); // Debug: Submission confirmation
      })
      .catch(() => setModalMessage("Submission failed. Please try again.")); // Set modal message
  };

  if (!quiz) return <div>Loading...</div>;

  if (isFinished) {
    return (
      <div className="card text-center"> {/* Apply the card class */}
        <h2 className="2xl font-bold mb-4">Quiz Completed!</h2>
        <p className="result">Your Score: {score} / {quiz.questions.length}</p> {/* Apply result class */}
        <button onClick={() => navigate(-1)} className="mt-4 bg-blue-600"> {/* Use specific button class */}
          Back to Join Quiz
        </button>
      </div>
    );
  }

  const q = quiz.questions[currentIndex];

  return (
    <div className="card"> {/* Apply the card class */}
      <h2>{quiz.title}</h2>
      <h3>Question {currentIndex + 1}: {q.title}</h3>

      <div className="flex flex-col space-y-3">
        {[q.option1, q.option2, q.option3, q.option4].map((opt, idx) => {
          const isSelected = selectedOptionForCurrentQuestion === opt;
          const isCorrectOption = q.ans === opt;
          let optionClass = "option";

          if (selectedOptionForCurrentQuestion) { // If an option has been selected
            if (isSelected && isCorrectOption) {
              optionClass += " correct";
            } else if (isSelected && !isCorrectOption) {
              optionClass += " wrong";
            } else if (!isSelected && isCorrectOption) {
              optionClass += " correct"; // Highlight correct option even if not selected
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleAnswer(opt)}
              className={optionClass} // Apply dynamic classes
              disabled={selectedOptionForCurrentQuestion !== null} // Disable after selection
            >
              {opt}
            </button>
          );
        })}
      </div>

      {feedback && (
        <p className={`feedback-message ${feedback.startsWith("✅") ? "correct" : "wrong"}`}>
          {feedback}
        </p>
      )}
      <Modal message={modalMessage} onClose={() => setModalMessage("")} /> {/* Render Modal */}
    </div>
  );
}

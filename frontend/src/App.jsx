import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Signup from "./components/Signup";
import QuizJoin from "./components/QuizJoin";
import QuizRoom from "./components/QuizRoom";
import QuizCreate from "./components/QuizCreate";
import Leaderboard from "./components/Leaderboard";
import ChartRoom from "./components/ChartRoom";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/join" element={<QuizJoin />} />
        <Route path="/quiz/:quizId" element={<QuizRoom />} />
        <Route path="/create" element={<QuizCreate />} />
        <Route path="/result/:quizId" element={<Leaderboard />} />
        <Route path="/chart/:quizId" element={<ChartRoom />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

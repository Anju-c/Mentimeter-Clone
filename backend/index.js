const express = require('express');
const { createuserinput, SigninInput } = require("./tyoes1");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const prisma = new PrismaClient();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

io.on("connection", (socket) => {
  console.log("User connected");

  socket.on("join_poll", (quizId) => {
    socket.join(`poll_${quizId}`);
  });

  socket.on("submit_vote", ({ quizId, questionId, selectedOption }) => {
    io.to(`poll_${quizId}`).emit("vote_update", { questionId, selectedOption });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.post("/signup", async (req, res) => {
  const response = createuserinput.safeParse(req.body);
  if (!response.success) return res.status(400).send("Incorrect inputs");

  const { name, email, password, role } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).send("User already exists");

  await prisma.user.create({
    data: { name, email, password, role }
  });

  res.json({ message: "Signup successful" });
});

app.post("/signin", async (req, res) => {
  const response = SigninInput.safeParse(req.body);
  if (!response.success) return res.status(400).send("Incorrect inputs");

  const { email, password } = req.body;
  const user = await prisma.user.findFirst({ where: { email, password } });

  if (!user) return res.status(401).send("Invalid credentials");

  const token = jwt.sign({ id: user.id }, "123");
  res.json({ token });
});

app.get("/profile", async (req, res) => {
  try {
    const token = req.headers.authorization;
    const { id } = jwt.verify(token, "123");

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).send("User not found");

    res.json(user);
  } catch (err) {
    res.status(403).send("Invalid token");
  }
});

app.post("/quiz", async (req, res) => {
  try {
    const token = req.headers.authorization;
    const { id } = jwt.verify(token, "123");

    const user = await prisma.user.findUnique({ where: { id } });
    if (user.role !== "ADMIN") return res.status(403).send("Only admin can create quiz");

    const { title, questions } = req.body;
    if (!title || !Array.isArray(questions)) return res.status(400).send("Invalid input");

    const quiz = await prisma.quiz.create({
      data: {
        title,
        creatorId: id,
        questions: {
          create: questions.map((q) => ({
            title: q.title,
            option1: q.option1,
            option2: q.option2,
            option3: q.option3,
            option4: q.option4,
            ans: q.answer
          }))
        }
      },
      include: { questions: true }
    });

    res.json({ quizId: quiz.id, message: "Quiz created" });
  } catch (err) {
    res.status(403).send("Invalid token or error");
  }
});

app.get("/quiz/:quizId", async (req, res) => {
  try {
    const token = req.headers.authorization;
    const { id } = jwt.verify(token, "123");

    const quizId = parseInt(req.params.quizId);
    const quiz = await prisma.quiz.findFirst({
      where: { id: quizId },
      include: { questions: true }
    });

    if (!quiz) return res.status(404).send("Quiz not found");

    const questions = quiz.questions.map((q) => ({
      id: q.id,
      title: q.title,
      option1: q.option1,
      option2: q.option2,
      option3: q.option3,
      option4: q.option4,
      ans: q.ans 
    }));

    res.json({ id: quiz.id, title: quiz.title, questions });
  } catch (err) {
    res.status(403).send("Invalid token");
  }
});

app.post("/quiz/:quizId/submit", async (req, res) => {
  try {
    const token = req.headers.authorization;
    const { id } = jwt.verify(token, "123");

    const quizId = parseInt(req.params.quizId);
    const answers = req.body.answers;

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true }
    });

    const quizAnsMap = {};
    quiz.questions.forEach(q => quizAnsMap[q.id] = q.ans);

    let score = 0;
    answers.forEach(a => {
      const correct = quizAnsMap[a.questionId];
      if (correct === a.selectedOption) score++;
    });

    await prisma.result.create({
      data: {
        userId: id,
        quizId,
        score,
        total: quiz.questions.length
      }
    });

    res.json({ score, total: quiz.questions.length, message: "Submitted" });
  } catch (err) {
    res.status(403).send("Invalid token");
  }
});

app.get("/result/:quizId", async (req, res) => {
  try {
    const token = req.headers.authorization;
    jwt.verify(token, "123");

    const quizId = parseInt(req.params.quizId);
    const results = await prisma.result.findMany({
      where: { quizId },
      include: { user: true },
      orderBy: { score: "desc" }
    });

    const leaderboard = results.map(r => ({
      name: r.user.name,
      score: r.score,
      total: r.total
    }));

    res.json({ results: leaderboard });
  } catch (err) {
    res.status(403).send("Invalid token");
  }
});

server.listen(3003, () => {
  console.log("Server running on http://localhost:3003");
});

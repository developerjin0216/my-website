const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const omok = require("./omok");

const app = express();

// 허용 출처는 운영 도메인과 로컬 개발만. ALLOWED_ORIGINS(쉼표 구분)로 교체 가능.
// 기존 "*"는 아무 사이트나 이 서버에 붙어 방을 만들 수 있게 열어둔 상태였습니다.
const ALLOWED_ORIGINS = (
  process.env.ALLOWED_ORIGINS ||
  "https://8282114.xyz,https://www.8282114.xyz,http://localhost:3000"
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

function originAllowed(origin) {
  // Origin 헤더가 없는 요청(헬스체크, 네이티브 클라이언트)은 통과시킵니다.
  return !origin || ALLOWED_ORIGINS.includes(origin);
}

app.use(cors({ origin: (origin, cb) => cb(null, originAllowed(origin)) }));

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: (origin, cb) => cb(null, originAllowed(origin)),
    methods: ["GET", "POST"],
  },
  // 비정상적으로 큰 페이로드로 메모리를 채우지 못하게 제한 (기본 1MB → 256KB)
  maxHttpBufferSize: 256 * 1024,
});

const MAX_ROOMS = 500;

function cleanNickname(value) {
  return String(value || "").trim().slice(0, 20);
}

function reply(cb, payload) {
  if (typeof cb === "function") cb(payload);
}

// ── Room State ──
const rooms = new Map();

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function getRoomList() {
  const list = [];
  rooms.forEach((room) => {
    if (room.state === "waiting") {
      const host = room.players.find((p) => p.isHost);
      list.push({
        roomId: room.id,
        category: room.category,
        hostNickname: host?.nickname || "???",
        playerCount: room.players.length,
        maxPlayers: 10,
      });
    }
  });
  return list;
}

function broadcastRoom(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;
  const players = room.players.map((p) => ({
    id: p.id,
    nickname: p.nickname,
    score: p.score,
    answered: p.answered,
    isHost: p.isHost,
  }));
  io.to(roomId).emit("room-update", {
    roomId,
    players,
    state: room.state,
    currentQuestion: room.currentQuestion,
    totalQuestions: room.questions.length,
    category: room.category,
  });
  // 로비에 있는 사람들에게 방 리스트 갱신
  io.to("lobby").emit("room-list", getRoomList());
}

function leaveQuizRoom(socket) {
  const roomId = socket.roomId;
  if (!roomId) return;
  socket.roomId = null;
  socket.leave(roomId);
  const room = rooms.get(roomId);
  if (!room) return;

  room.players = room.players.filter((p) => p.id !== socket.id);

  if (room.players.length === 0) {
    clearTimeout(room.timer);
    rooms.delete(roomId);
    io.to("lobby").emit("room-list", getRoomList());
    return;
  }

  if (!room.players.some((p) => p.isHost)) {
    room.players[0].isHost = true;
  }

  broadcastRoom(roomId);
}

io.on("connection", (socket) => {
  // 1:1 오목 — 퀴즈와 방 저장소·이벤트 이름이 분리돼 있습니다
  omok.register(io, socket);

  console.log("connected:", socket.id);

  // ── 로비 입장 (방 리스트 구독) ──
  socket.on("join-lobby", () => {
    socket.join("lobby");
    socket.emit("room-list", getRoomList());
  });

  socket.on("leave-lobby", () => {
    socket.leave("lobby");
  });

  // ── 방 만들기 ──
  socket.on("create-room", (payload, cb) => {
    const nickname = cleanNickname(payload?.nickname);
    const category = String(payload?.category || "").trim().slice(0, 30);
    if (!nickname)
      return reply(cb, { success: false, error: "닉네임을 입력해 주세요." });
    if (rooms.size >= MAX_ROOMS)
      return reply(cb, { success: false, error: "방이 너무 많습니다. 잠시 후 다시 시도해 주세요." });
    // 이미 방에 있으면 그 방부터 정리 — 방을 계속 만들며 쌓는 것을 막습니다.
    leaveQuizRoom(socket);
    // 모든 방에서 닉네임 중복 체크
    for (const [, room] of rooms) {
      if (room.players.some((p) => p.nickname === nickname)) {
        return reply(cb, { success: false, error: "이미 다른 방에서 사용 중인 닉네임입니다." });
      }
    }

    let code;
    do { code = generateCode(); } while (rooms.has(code));

    const room = {
      id: code,
      category,
      state: "waiting",
      players: [{ id: socket.id, nickname, score: 0, answered: 0, isHost: true }],
      questions: [],
      currentQuestion: -1,
      timer: null,
      answers: {},
    };
    rooms.set(code, room);
    socket.join(code);
    socket.leave("lobby");
    socket.roomId = code;
    reply(cb, { success: true, roomId: code });
    broadcastRoom(code);
  });

  // ── 방 참가 ──
  socket.on("join-room", (payload, cb) => {
    const code = String(payload?.roomId || "").trim().toUpperCase().slice(0, 12);
    const nickname = cleanNickname(payload?.nickname);
    if (!nickname)
      return reply(cb, { success: false, error: "닉네임을 입력해 주세요." });
    const room = rooms.get(code);
    if (!room) return reply(cb, { success: false, error: "방을 찾을 수 없습니다." });
    if (room.state !== "waiting") return reply(cb, { success: false, error: "이미 게임이 진행 중입니다." });
    if (room.players.length >= 10) return reply(cb, { success: false, error: "방이 가득 찼습니다. (최대 10명)" });
    if (room.players.some((p) => p.id === socket.id))
      return reply(cb, { success: false, error: "이미 이 방에 있습니다." });

    // 같은 방 닉네임 중복 체크
    if (room.players.some((p) => p.nickname === nickname))
      return reply(cb, { success: false, error: "이미 사용 중인 닉네임입니다." });
    leaveQuizRoom(socket);

    room.players.push({ id: socket.id, nickname, score: 0, answered: 0, isHost: false });
    socket.join(code);
    socket.leave("lobby");
    socket.roomId = code;
    reply(cb, { success: true, roomId: code, category: room.category });
    broadcastRoom(code);
  });

  // ── 게임 시작 (방장만) ──
  socket.on("start-game", (payload) => {
    const room = rooms.get(socket.roomId);
    if (!room) return;
    const player = room.players.find((p) => p.id === socket.id);
    if (!player?.isHost) return;
    // 질문은 방장이 보내지만 형태는 검증합니다 — 배열이 아니거나 거대하면
    // 타이머/채점에서 서버가 죽을 수 있습니다.
    const questions = payload?.questions;
    if (!Array.isArray(questions) || questions.length === 0 || questions.length > 50)
      return;
    if (!questions.every((q) => q && typeof q === "object" && Number.isInteger(q.answer)))
      return;

    room.questions = questions;
    room.state = "playing";
    room.currentQuestion = 0;
    room.answers = {};
    room.players.forEach((p) => { p.score = 0; p.answered = 0; });

    io.to(socket.roomId).emit("game-start", {
      question: room.questions[0],
      index: 0,
      total: room.questions.length,
    });
    broadcastRoom(socket.roomId);
    startTimer(socket.roomId);
  });

  // ── 답변 제출 ──
  socket.on("submit-answer", (payload) => {
    const answerIndex = payload?.answerIndex;
    const hintUsed = payload?.hintUsed === true;
    if (!Number.isInteger(answerIndex) || answerIndex < -1 || answerIndex > 20)
      return;
    const room = rooms.get(socket.roomId);
    if (!room || room.state !== "playing") return;

    const qi = room.currentQuestion;
    const key = `${socket.id}_${qi}`;
    if (room.answers[key]) return;

    const q = room.questions[qi];
    if (!q) return;
    const correct = answerIndex === q.answer;
    const points = correct ? (hintUsed ? 5 : 10) : 0;

    room.answers[key] = { answerIndex, correct, points };

    const player = room.players.find((p) => p.id === socket.id);
    if (player) {
      player.score += points;
      player.answered++;
    }

    io.to(socket.roomId).emit("score-update", {
      playerId: socket.id,
      nickname: player?.nickname,
      correct,
      points,
      totalScore: player?.score || 0,
    });

    const allAnswered = room.players.every((p) =>
      room.answers[`${p.id}_${qi}`]
    );
    if (allAnswered) {
      clearTimeout(room.timer);
      advanceQuestion(socket.roomId);
    }
  });

  // ── 연결 해제 ──
  socket.on("disconnect", () => leaveQuizRoom(socket));
});

// ── Timer & Question Advance ──
function startTimer(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.timer = setTimeout(() => {
    const qi = room.currentQuestion;
    room.players.forEach((p) => {
      const key = `${p.id}_${qi}`;
      if (!room.answers[key]) {
        room.answers[key] = { answerIndex: -1, correct: false, points: 0 };
      }
    });
    advanceQuestion(roomId);
  }, 16000);
}

function advanceQuestion(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;

  const qi = room.currentQuestion;
  const q = room.questions[qi];
  if (!q) return;

  io.to(roomId).emit("question-result", {
    index: qi,
    correctAnswer: q.answer,
    explanation: q.explanation || "",
    scores: room.players.map((p) => ({
      nickname: p.nickname,
      score: p.score,
      correct: room.answers[`${p.id}_${qi}`]?.correct || false,
    })),
  });

  setTimeout(() => {
    room.currentQuestion++;
    if (room.currentQuestion >= room.questions.length) {
      // 게임 종료 → 방 유지, 대기실로 복귀
      room.state = "waiting";
      room.questions = [];
      room.currentQuestion = -1;
      room.answers = {};
      const rankings = [...room.players]
        .sort((a, b) => b.score - a.score)
        .map((p, i) => ({ rank: i + 1, nickname: p.nickname, score: p.score }));
      io.to(roomId).emit("game-end", { rankings });
      broadcastRoom(roomId);
    } else {
      room.answers = {};
      io.to(roomId).emit("next-question", {
        question: room.questions[room.currentQuestion],
        index: room.currentQuestion,
        total: room.questions.length,
      });
      startTimer(roomId);
    }
  }, 2500);
}

// ── Health check + Room list API ──
app.get("/", (req, res) => {
  res.json({ status: "ok", rooms: rooms.size, omokRooms: omok.omokRooms.size });
});

app.get("/rooms", (req, res) => {
  res.json(getRoomList());
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Quiz Battle + Omok Server running on port ${PORT}`);
});

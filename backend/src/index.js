const express = require("express");
const path = require("path");

require("dotenv").config();

const app = express();

const main = require("./config/db");
const redisClient = require("./config/redis");

const cookieParser = require("cookie-parser");
const cors = require("cors");

const authRouter = require("./routes/userAuth");
const problemRouter = require("./routes/problemCreator");
const submitRouter = require("./routes/submit");
const aiRouter = require("./routes/aiChatting");
const videoRouter = require("./routes/videoCreator");

const PORT = process.env.PORT || 3000;

const isProduction =
  process.env.NODE_ENV === "production";

// Allow local frontend during development

if (!isProduction) {
  app.use(
    cors({
      origin: "http://localhost:5173",
      credentials: true,
    })
  );
}

// Middleware

app.use(express.json());

app.use(cookieParser());

// Health check

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CodeArena server is running",
  });
});

// API routes

app.use("/api/user", authRouter);

app.use("/api/problem", problemRouter);

app.use("/api/submission", submitRouter);

app.use("/api/ai", aiRouter);

app.use("/api/video", videoRouter);

// Handle unknown API routes

app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Serve React frontend in production

if (isProduction) {
  const frontendPath = path.resolve(
    __dirname,
    "../../frontend/dist"
  );

  app.use(express.static(frontendPath));

  app.get("/{*splat}", (req, res) => {
    res.sendFile(
      path.join(frontendPath, "index.html")
    );
  });
}

// Initialize database and Redis

const initializeConnection = async () => {
  try {
    await Promise.all([
      main(),
      redisClient.connect(),
    ]);

    console.log("Database connected successfully");

    console.log("Redis connected successfully");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `CodeArena server running on port ${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "Server initialization failed:",
      error.message
    );

    process.exit(1);
  }
};

initializeConnection();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const routes = require("./routes");
const { notFound, errorHandler } = require("./middlewares/errorHandler");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(express.static("src/public"));

app.get("/", (req, res) => {
  res.json({
    success: true,
    name: "Smart LMS API",
    version: "1.0.0",
    modules: ["auth", "courses", "enrollments", "progress", "quizzes", "smart", "ai", "admin-ai", "admin-full", "ecommerce", "instructor", "student", "support", "public", "media"]
  });
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

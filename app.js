const express = require("express");
const AppError = require("./errors/app-error");
const errorHandler = require("./middleware/error-handler");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const app = express();

app.set("trust proxy", false);

app.use(cookieParser());
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:4040"],
    credentials: true,
  })
);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// if (process.env.NODE_ENV === "development") {
app.use(morgan("dev"));
// }
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));

app.use("/api/cnews", require("./routes/cnews"));
app.use("/api/comments", require("./routes/comments"));

app.use("/api/like", require("./routes/like"));

app.use("/api/shorts", require("./routes/shorts"));

app.use("/api/pictures", require("./routes/pictures"));

app.use("/api/videos", require("./routes/videos"));

app.use("/api/thumbnails", require("./routes/thumbnails"));

app.use("/api/archive", require("./routes/archive"));

app.use("/api/report", require("./routes/report"));

app.use("/api/category", require("./routes/category"));
app.use("/api/subcategory", require("./routes/subcategory"));
app.use("/api/teacher", require("./routes/teacher"));
app.use("/api/upload", require("./routes/files"));
app.use("/api/student", require("./routes/student"));
app.use("/api/worker", require("./routes/worker"));
app.use("/api/faculty", require("./routes/faculty"));
app.use("/api/department", require("./routes/department"));
app.use("/api/jobs", require("./routes/jobs"));
app.use("/api/courses", require("./routes/course"));
app.use("/api/stream", require("./routes/stream"));
app.use("/api/media", require("./routes/media"));
app.use("/api/feedback", require("./routes/feedback"));

app.use("/api/search", require("./routes/search"));

app.use("/api/dashboard", require("./routes/dashboard"));

app.all("*", (req, res, next) => {
  throw new AppError(`Can't find ${req.originalUrl} on this server!`, 404);
});

app.use(errorHandler);

module.exports = app;

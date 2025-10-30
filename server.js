import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

// store posts in memory
let posts = [];

// Ensure uploads folder exists
const uploadDir = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Multer storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Upload route
app.post("/upload", upload.single("file"), (req, res) => {
  const { description, location } = req.body;
  const fileUrl = `/uploads/${req.file.filename}`;

  const newPost = { description, location, fileUrl };
  posts.unshift(newPost); // add to top
  res.json({ success: true, post: newPost });
});

// Get posts route
app.get("/posts", (req, res) => {
  res.json(posts);
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));

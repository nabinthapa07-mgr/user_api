
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = 4174;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, "dist");
const indexPath = path.join(distPath, "index.html");

// API responses: do not cache
app.use("/api", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(404).json({ message: "API route not found" });
});

// Hashed Vite assets: cache for one year
app.use(
  "/assets",
  express.static(path.join(distPath, "assets"), {
    immutable: true,
    maxAge: "1y",
    setHeaders(res) {
      res.setHeader(
        "Cache-Control",
        "public, max-age=31536000, immutable"
      );
    },
  })
);

// Other static files
app.use(
  express.static(distPath, {
    setHeaders(res, filePath) {
      if (filePath === indexPath) {
        res.setHeader("Cache-Control", "no-cache");
      }
    },
  })
);

// React Router fallback
app.get("/{*splat}", (req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.sendFile(indexPath);
});

app.listen(PORT, () => {
  console.log(`Production server running at http://localhost:${PORT}`);
});

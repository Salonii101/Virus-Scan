import dotenv from "dotenv";
dotenv.config();
import express from "express";
import axios from "axios";
import FormData from "form-data";
import multer from "multer";
import fs from "fs";

const router = express.Router();
const upload = multer({ dest: "uploads/" }); // temp storage

// ✅ Always load API key once
const VT_API_KEY = process.env.VIRUSTOTAL_API_KEY;
console.log("Loaded API Key:", VT_API_KEY ? "✅ Found" : "❌ Missing");
if (!VT_API_KEY) {
  console.warn("⚠️ VIRUSTOTAL_API_KEY not set in .env");
}

/**
 * POST /api/scan/file
 * Body: multipart/form-data file field named "file"
 * Upload file to VirusTotal and return analysis response object
 */
router.post("/file", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const filePath = req.file.path;
    const form = new FormData();
    form.append("file", fs.createReadStream(filePath), req.file.originalname);

    const resp = await axios.post("https://www.virustotal.com/api/v3/files", form, {
      headers: {
        ...form.getHeaders(),
        "x-apikey": VT_API_KEY, // ✅ always use this
        accept: "application/json",
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    // cleanup temp file
    fs.unlink(filePath, (err) => {
      if (err) console.error("File cleanup failed:", err.message);
    });

    return res.json(resp.data);
  } catch (err) {
    console.error("VirusTotal Error:", err?.response?.data || err.message);
    return res.status(500).json({
      error: "VirusTotal file upload error",
      details: err?.response?.data || err.message,
    });
  }
});

/**
 * POST /api/scan/url
 */
router.post("/url", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "Missing url in body" });

    const form = new FormData();
    form.append("url", url);

    const resp = await axios.post("https://www.virustotal.com/api/v3/urls", form, {
      headers: {
        ...form.getHeaders(),
        "x-apikey": VT_API_KEY, // ✅ fixed
        accept: "application/json",
      },
    });

    return res.json(resp.data);
  } catch (err) {
    console.error("VirusTotal Error:", err?.response?.data || err.message);
    return res.status(500).json({
      error: "VirusTotal URL scan error",
      details: err?.response?.data || err.message,
    });
  }
});

/**
 * GET /api/scan/analysis/:id
 */
router.get("/analysis/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const resp = await axios.get(`https://www.virustotal.com/api/v3/analyses/${id}`, {
      headers: {
        "x-apikey": VT_API_KEY, // ✅ fixed
        accept: "application/json",
      },
    });
    return res.json(resp.data);
  } catch (err) {
    console.error("VirusTotal Error:", err?.response?.data || err.message);
    return res.status(500).json({
      error: "Error fetching analysis",
      details: err?.response?.data || err.message,
    });
  }
});

/**
 * POST /api/scan/ai
 */
router.post("/ai", async (req, res) => {
  try {
    const { model, input } = req.body;
    if (!model || !input) return res.status(400).json({ error: "model and input required" });

    const hfResp = await axios.post(
      `https://api-inference.huggingface.co/models/${model}`,
      { inputs: input },
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      }
    );

    return res.json(hfResp.data);
  } catch (err) {
    console.error("Hugging Face Error:", err?.response?.data || err.message);
    return res.status(500).json({
      error: "AI model call failed",
      details: err?.response?.data || err.message,
    });
  }
});

export default router;

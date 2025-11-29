import express from "express";
import axios from "axios";
import * as dotenv from "dotenv";

dotenv.config();
const router = express.Router();

router.post("/", async (req, res) => {
  console.log("PROMPT:", req.body);

  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const HF_API_URL =
      "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0";

    const response = await axios.post(
      HF_API_URL,
      { inputs: prompt },
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
          Accept: "image/png",
        },
        responseType: "arraybuffer",
      }
    );

    const base64 = Buffer.from(response.data).toString("base64");

    res.status(200).json({ photo: base64 });
  } catch (error) {
    try {
      const decoded = Buffer.from(error.response?.data || "").toString();
      console.log("HUGGINGFACE ERROR (decoded):", decoded);
    } catch (e) {
      console.log("HUGGINGFACE ERROR (raw):", error.message);
    }

    res.status(500).json({
      success: false,
      message: "HuggingFace failed",
    });
  }
});

export default router;

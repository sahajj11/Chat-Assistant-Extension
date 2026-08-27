import express from "express";
import { improveText } from "../service/ai.service.js";

const router = express.Router();

router.post("/improve", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required",
      });
    }

    const improvedText = await improveText(text);

    res.json({
      success: true,
      data: {
        originalText: text,
        improvedText,
      },
    });
  } catch (error) {
    console.error("Improve text error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to improve text",
    });
  }
});

export default router;
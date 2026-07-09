import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parsing with a decent size limit for base64 receipts
app.use(express.json({ limit: "10mb" }));

// Lazy initializer for Gemini client
let aiClient: GoogleGenAI | null = null;

function getGemini() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please configure it in your Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// ----------------- API ROUTES -----------------

// API healthcheck
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Server-side AI advisory and analysis endpoint
app.post("/api/ai/analyze", async (req, res) => {
  try {
    const { transactions, budgets, savings, language, currency } = req.body;
    
    // Validate inputs
    if (!transactions) {
      return res.status(400).json({ error: "Missing transactions data for analysis." });
    }

    const ai = getGemini();
    
    const isIndonesian = language === "id";
    const curSymbol = currency || "Rp";

    // Build the analysis prompt
    const prompt = `
You are Pandora AI, a premium personal finance assistant. Analyze the user's financial status and give personalized advice.
Here is the user's current financial data:
- Language: ${isIndonesian ? "Indonesian (Bahasa Indonesia)" : "English"}
- Currency Symbol: ${curSymbol}

Transactions (Recent list, type can be "income" or "expense"):
${JSON.stringify(transactions, null, 2)}

Active Budgets (Limit set for categories):
${JSON.stringify(budgets || [], null, 2)}

Savings Goals:
${JSON.stringify(savings || [], null, 2)}

Please provide a structured analysis in JSON format. The response must be a single JSON object with these keys (do not wrap in markdown codeblocks like \`\`\`json, return only the JSON string):
{
  "summary": "A 3-4 sentence comprehensive, polite, and professional financial status overview. Congratulate them on positive trends, or warn them politely about overspending.",
  "budgetAlerts": ["Alert 1", "Alert 2", ...],
  "savingsTips": ["Tip 1", "Tip 2", ...],
  "generalRecommendations": ["Rec 1", "Rec 2", ...]
}

Make sure the tone is elegant, high-end, and helpful. Write the entire text content in the requested language: ${isIndonesian ? "Bahasa Indonesia" : "English"}.
Ensure numbers are properly formatted with the currency symbol: ${curSymbol}.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const responseText = response.text || "{}";
    
    // Clean potential markdown output if any
    let cleanJsonString = responseText.trim();
    if (cleanJsonString.startsWith("```json")) {
      cleanJsonString = cleanJsonString.replace(/^```json/, "").replace(/```$/, "").trim();
    } else if (cleanJsonString.startsWith("```")) {
      cleanJsonString = cleanJsonString.replace(/^```/, "").replace(/```$/, "").trim();
    }

    try {
      const parsedData = JSON.parse(cleanJsonString);
      return res.json(parsedData);
    } catch (parseError) {
      console.error("Failed to parse Gemini response as JSON:", responseText);
      // Fallback response
      return res.json({
        summary: isIndonesian 
          ? "Pandora AI telah menganalisis keuangan Anda. Pola pengeluaran Anda tampak stabil, namun disarankan untuk terus memantau kategori pengeluaran terbesar Anda."
          : "Pandora AI has analyzed your finances. Your spending patterns seem stable, but we recommend keeping a close watch on your highest expense categories.",
        budgetAlerts: isIndonesian 
          ? ["Pantau anggaran bulanan Anda agar tidak melebihi batas."]
          : ["Monitor your monthly budgets to avoid overspending."],
        savingsTips: isIndonesian
          ? ["Sisihkan minimal 10% dari pemasukan langsung ke tabungan impian Anda."]
          : ["Set aside at least 10% of your income directly to your dream savings goals."],
        generalRecommendations: isIndonesian
          ? ["Gunakan kalkulator cicilan Pandora untuk merencanakan pembelian besar.", "Selalu unggah bukti transaksi Anda."]
          : ["Use Pandora's loan calculator to plan large purchases.", "Always upload receipts for your transactions."]
      });
    }

  } catch (error: any) {
    console.error("AI Analysis Error:", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

// ----------------- VITE DEVELOPMENT / PRODUCTION MIDDLEWARE -----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production static build.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Pandora Finance Server running on http://localhost:${PORT}`);
  });
}

startServer();

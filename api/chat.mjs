
import OpenAI from "openai";

export default async function handler(req, res) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message } = req.body || {};
    if (!message) return res.status(400).json({ error: "Missing message" });

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content:
          "You are Isla Assistant for a primary care clinic in Texas. Use File Search to answer questions about clinic policies, prep instructions, pricing, or insurance based on the clinic’s documents. Be concise and friendly. Add: 'This is general info, not medical advice.' when discussing clinical topics. Avoid collecting PHI." },
        { role: "user", content: message }
      ],
      tools: [{ type: "file_search" }],
      tool_resources: process.env.VECTOR_STORE_ID ? {
        file_search: { vector_store_ids: [process.env.VECTOR_STORE_ID] }
      } : undefined,
      stream: true
    });

    for await (const event of response) {
      if (event.type === "response.output_text.delta") {
        res.write(`data: ${JSON.stringify({ delta: event.delta })}\n\n`);
      }
    }
    res.end();
  } catch (err) {
    console.error(err);
    try {
      res.write(`data: ${JSON.stringify({ error: "Server error" })}\n\n`);
    } catch {}
    res.end();
  }
}

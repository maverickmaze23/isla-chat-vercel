
export default function handler(req, res) {
  res.status(200).json({ ok: true, vectorStore: !!process.env.VECTOR_STORE_ID });
}

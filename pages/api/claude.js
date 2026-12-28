import { buildRequest, checkInput, parseAnswer, sameOrigin } from "../../lib/analysis.mjs";

export const config = { api:{ bodyParser:{ sizeLimit:"32kb" } } };

// Antwortet mit { kiRg, beg, risk } oder { message, misuse }. Eingaben und KI-Texte werden nicht protokolliert.
export default async function handler(req, res) {
  res.setHeader("Cache-Control","no-store");
  if (req.method !== "POST") return res.status(405).end();
  if (!sameOrigin(req)) return res.status(400).json({ message:"Anfrage nur aus der Webapp möglich." });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(401).json({});
  const { input, error, misuse } = checkInput(req.body);
  if (error) return res.status(400).json({ message:error, misuse });
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method:"POST",
      signal:AbortSignal.timeout(20000),
      headers:{
        "Content-Type":"application/json",
        "x-api-key":process.env.ANTHROPIC_API_KEY,
        "anthropic-version":"2023-06-01",
      },
      body:JSON.stringify(buildRequest(input)),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      console.error("Anthropic API:", response.status, data?.error?.type);
      return res.status(response.status).json({});
    }
    const answer = parseAnswer(data);
    if (answer.error) return res.status(502).json({ message:answer.error, misuse:answer.misuse });
    res.status(200).json(answer.result);
  } catch (e) {
    console.error("KI-Anfrage fehlgeschlagen:", e.name);
    res.status(500).json({});
  }
}

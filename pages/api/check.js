import { checkQuestionnaire, sameOrigin } from "../../lib/analysis.mjs";

export const config = { api:{ bodyParser:{ sizeLimit:"3mb" } } };

// Prüft alle Antworten, bevor die KI-Analyse beginnt. Ruft die KI nicht auf und speichert nichts.
export default function handler(req, res) {
  res.setHeader("Cache-Control","no-store");
  if (req.method !== "POST") return res.status(405).end();
  if (!sameOrigin(req)) return res.status(400).json({ message:"Anfrage nur aus der Webapp möglich." });
  res.status(200).json({ problems:checkQuestionnaire(req.body?.answers) });
}

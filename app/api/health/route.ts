import { dataBackend } from "@/lib/data/mode";
import { json } from "@/lib/api/http";

export function GET() {
  return json({ ok: true, mode: dataBackend(), writesEnabled: dataBackend() === "firestore" });
}

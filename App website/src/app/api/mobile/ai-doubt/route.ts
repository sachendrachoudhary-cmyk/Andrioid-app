import { NextRequest } from "next/server";
import {
  getSupabaseAdmin,
  isMissingTableError,
  isSupabaseConfigured,
} from "@/lib/server/supabase";
import { mobileJson, mobileOptions } from "@/lib/server/cors";

export const dynamic = "force-dynamic";

interface AiDoubtRequest {
  studentId?: string;
  subject?: string;
  questionText?: string;
  imageUrl?: string;
  cloudinaryPublicId?: string;
  classLevel?: string;
}

function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim() ?? "";
  return Boolean(key && key.length > 12 && !key.includes("your_gemini"));
}

async function fetchImageAsBase64(
  url: string
): Promise<{ data: string; mimeType: string } | null> {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const mimeType =
      res.headers.get("content-type")?.split(";")[0]?.trim() || "image/jpeg";
    const arrBuf = await res.arrayBuffer();
    if (arrBuf.byteLength > 8 * 1024 * 1024) return null;
    return {
      data: Buffer.from(arrBuf).toString("base64"),
      mimeType,
    };
  } catch {
    return null;
  }
}

async function solveWithGemini(
  subject: string,
  questionText: string,
  imageUrl?: string
): Promise<{ solution: string; model: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const systemPrompt = [
    "You are GYAVU's Academic Doubt Solver for Indian Class 11, Class 12, JEE Main, JEE Advanced, NEET, IISER IAT, NEST, and BSc-MSc Dual students.",
    "Provide a clear, accurate, step-by-step NCERT-aligned solution:",
    "1. Identify the chapter & core formula / law.",
    "2. List all given values with SI units.",
    "3. Show clean intermediate algebraic or conceptual steps.",
    "4. Highlight the final answer clearly and note one common exam trap to avoid.",
    "Keep explanations concise, rigorous, and easy to read on mobile.",
  ].join("\n");

  const parts: Array<Record<string, unknown>> = [
    {
      text: `${systemPrompt}\n\nSubject: ${subject}\nStudent Question: ${
        questionText || "Solve the question shown in the attached photo step by step."
      }`,
    },
  ];

  if (imageUrl) {
    const img = await fetchImageAsBase64(imageUrl);
    if (img) {
      parts.push({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data,
        },
      });
    } else {
      parts.push({
        text: `Image reference URL provided by student: ${imageUrl}`,
      });
    }
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1200,
      },
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text = payload.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("\n")
    .trim();

  if (!text) return null;
  return { solution: text, model: "gemini-2.5-flash" };
}

function safeEvalArithmetic(expr: string): number | null {
  const cleaned = expr.replace(/[^0-9+\-*/().\s^]/g, "").trim();
  if (!cleaned || !/\d/.test(cleaned) || cleaned.length > 80) return null;
  const jsExpr = cleaned.replace(/\^/g, "**");
  try {
    const fn = new Function(`"use strict"; return (${jsExpr});`);
    const result = fn();
    if (typeof result === "number" && Number.isFinite(result)) {
      return Math.round(result * 100000) / 100000;
    }
    return null;
  } catch {
    return null;
  }
}

function solveOfflineSymbolic(
  subject: string,
  questionText: string,
  hasImage: boolean
): string {
  const q = questionText.trim();
  const lower = q.toLowerCase();

  // 1. Quadratic equation detector: ax^2 + bx + c = 0
  const quadMatch = q.replace(/\s+/g, "").match(
    /^([+-]?\d*\.?\d*)x\^?2([+-]\d*\.?\d*)x([+-]\d+\.?\d*)=0$/i
  );
  if (quadMatch) {
    const parseCoeff = (s: string) =>
      s === "" || s === "+" ? 1 : s === "-" ? -1 : Number(s);
    const a = parseCoeff(quadMatch[1]);
    const b = parseCoeff(quadMatch[2]);
    const c = Number(quadMatch[3]);
    if (a !== 0 && Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
      const D = b * b - 4 * a * c;
      if (D >= 0) {
        const sqrtD = Math.sqrt(D);
        const r1 = ((-b + sqrtD) / (2 * a)).toFixed(4);
        const r2 = ((-b - sqrtD) / (2 * a)).toFixed(4);
        return [
          `### Step-by-Step Solution (Quadratic Equation — ${subject})`,
          `**1. Coefficients:** a = ${a}, b = ${b}, c = ${c}`,
          `**2. Discriminant:** D = b² − 4ac = (${b})² − 4(${a})(${c}) = **${D}**`,
          `**3. Quadratic Formula:** x = (−b ± √D) / (2a)`,
          `**Final Answer:** x₁ = **${r1}**, x₂ = **${r2}**`,
          `*(Sum of roots = ${(-b / a).toFixed(3)}, Product of roots = ${(c / a).toFixed(3)})*`,
        ].join("\n\n");
      }
      const realPart = (-b / (2 * a)).toFixed(4);
      const imagPart = (Math.sqrt(-D) / (2 * a)).toFixed(4);
      return [
        `### Step-by-Step Solution (Complex Roots — ${subject})`,
        `**1. Discriminant:** D = ${D} < 0 (complex conjugate roots)`,
        `**Final Answer:** x = **${realPart} ± ${imagPart}i**`,
      ].join("\n\n");
    }
  }

  // 2. Kinematics numerical solver (u, a, t given)
  if (
    lower.includes("acceleration") ||
    lower.includes("velocity") ||
    /\bu\s*=/.test(lower)
  ) {
    const uM = lower.match(/\bu\s*=\s*(-?\d+(?:\.\d+)?)/);
    const aM = lower.match(/\ba\s*=\s*(-?\d+(?:\.\d+)?)/);
    const tM = lower.match(/\bt\s*=\s*(-?\d+(?:\.\d+)?)/);
    if (uM && aM && tM) {
      const u = Number(uM[1]);
      const a = Number(aM[1]);
      const t = Number(tM[1]);
      const v = u + a * t;
      const s = u * t + 0.5 * a * t * t;
      return [
        `### Step-by-Step Solution (Kinematics — NCERT Class 11 Physics Ch. 3)`,
        `**Given:** u = ${u} m/s, a = ${a} m/s², t = ${t} s`,
        `**1. First Equation of Motion:** v = u + at = ${u} + (${a})(${t}) = **${v.toFixed(3)} m/s**`,
        `**2. Displacement:** s = ut + ½at² = (${u})(${t}) + 0.5(${a})(${t})² = **${s.toFixed(3)} m**`,
        `**Exam Tip:** Verify sign convention for deceleration (negative a) and convert km/h to m/s by multiplying by 5/18.`,
      ].join("\n\n");
    }
  }

  // 3. Ohm's Law / Circuit numerical (V, I, R)
  if (lower.includes("ohm") || lower.includes("resistance") || lower.includes("current")) {
    const vM = lower.match(/\bv\s*=\s*(\d+(?:\.\d+)?)/);
    const rM = lower.match(/\br\s*=\s*(\d+(?:\.\d+)?)/);
    const iM = lower.match(/\bi\s*=\s*(\d+(?:\.\d+)?)/);
    if (vM && rM) {
      const V = Number(vM[1]);
      const R = Number(rM[1]);
      const I = V / R;
      const P = V * I;
      return [
        `### Step-by-Step Solution (Current Electricity — NCERT Class 12 Physics Ch. 3)`,
        `**Formula:** V = I·R  ⇒  I = V / R`,
        `**Calculation:** I = ${V} / ${R} = **${I.toFixed(4)} A**`,
        `**Power Dissipated:** P = V·I = **${P.toFixed(3)} W**`,
      ].join("\n\n");
    }
    if (iM && rM) {
      const I = Number(iM[1]);
      const R = Number(rM[1]);
      return [
        `### Step-by-Step Solution (Ohm's Law — Physics)`,
        `**Formula:** V = I·R = (${I})(${R}) = **${(I * R).toFixed(4)} V**`,
        `**Power:** P = I²R = **${(I * I * R).toFixed(3)} W**`,
      ].join("\n\n");
    }
  }

  // 4. Direct arithmetic evaluation
  if (/^[0-9+\-*/().\s^]+$/.test(q)) {
    const val = safeEvalArithmetic(q);
    if (val !== null) {
      return [
        `### Symbolic Evaluation (${subject})`,
        `**Expression:** \`${q}\``,
        `**Final Answer:** **${val}**`,
      ].join("\n\n");
    }
  }

  // 5. Topic-aware NCERT structured breakdown
  const topicGuide: Record<string, string> = {
    Physics: [
      "**Core Approach (Physics):**",
      "1. Draw a clean Free-Body / Ray / Circuit diagram and mark positive coordinate axes.",
      "2. Convert all quantities into SI units (m, kg, s, A, K, mol).",
      "3. Check conservation laws first (Mechanical Energy, Linear Momentum, Angular Momentum, Charge) before expanding equations.",
      "4. Verify dimensional consistency of your final expression.",
    ].join("\n"),
    Chemistry: [
      "**Core Approach (Chemistry):**",
      "1. Write the balanced chemical equation and identify the limiting reagent (for Physical/Stoichiometry).",
      "2. For Organic mechanisms, trace nucleophile/electrophile centres and check carbocation rearrangement or resonance stability.",
      "3. For Inorganic / Coordination Chemistry, determine oxidation state, d-electron count, and ligand field strength (spectrochemical series).",
    ].join("\n"),
    Mathematics: [
      "**Core Approach (Mathematics):**",
      "1. State domain & constraints first (avoid extraneous roots in logarithms, square roots, or rational denominators).",
      "2. Check symmetry, standard identities (King's property for definite integrals, AM ≥ GM, Vieta's formulas), or substitution.",
      "3. Test boundary values (x = 0, 1, π/2) to quickly sanity-check MCQ options.",
    ].join("\n"),
    Biology: [
      "**Core Approach (Biology — NCERT Line-by-Line):**",
      "1. Anchor the question to the exact NCERT chapter diagram, table, or bold keyword.",
      "2. Distinguish closely confused terms (e.g., Mitosis vs Meiosis I, C₃ vs C₄ cycle, DNA replication vs Transcription).",
      "3. Eliminate distractors that reverse directionality (5'→3' vs 3'→5', afferent vs efferent, xylem vs phloem).",
    ].join("\n"),
  };

  const guide = topicGuide[subject] ?? topicGuide.Physics;

  return [
    `### GYAVU Academic Solver (${subject})`,
    q ? `**Question Logged:** ${q}` : "**Photo Doubt Captured & Logged**",
    guide,
    hasImage
      ? "**Image OCR & Full Vision Solving Note:** Your photo has been securely stored on Cloudinary and logged to your doubt history. Add `GEMINI_API_KEY` in the server `.env.local` (or Vercel Project Settings) to activate live Gemini 2.5 Flash multimodal handwriting/diagram solving."
      : "**Tip for Instant Symbolic Solving:** Include explicit values like `u=0, a=4, t=5`, `V=12, R=6`, or quadratic equations like `x^2 - 5x + 6 = 0` for immediate numeric answers, or configure `GEMINI_API_KEY` on the server for full Gemini 2.5 Flash step-by-step reasoning.",
  ].join("\n\n");
}

export async function OPTIONS() {
  return mobileOptions();
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as AiDoubtRequest;
    const subject = (body.subject || "Physics").trim();
    const questionText = (body.questionText || "").trim();
    const imageUrl = body.imageUrl?.trim() || undefined;

    if (!questionText && !imageUrl) {
      return mobileJson(
        {
          ok: false,
          error: "Please enter a question or attach a photo of the problem.",
        },
        400
      );
    }

    let solution = "";
    let provider = "gyavu_symbolic_solver";

    if (isGeminiConfigured()) {
      try {
        const geminiResult = await solveWithGemini(subject, questionText, imageUrl);
        if (geminiResult) {
          solution = geminiResult.solution;
          provider = geminiResult.model;
        }
      } catch (err) {
        console.warn("[ai-doubt] Gemini call failed, falling back:", err);
      }
    }

    if (!solution) {
      solution = solveOfflineSymbolic(subject, questionText, Boolean(imageUrl));
    }

    let doubtId: string | null = null;
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
          .from("ai_doubts")
          .insert({
            student_id: body.studentId || null,
            subject,
            question_text: questionText || "Photo doubt submission",
            image_url: imageUrl || null,
            cloudinary_public_id: body.cloudinaryPublicId || null,
            ai_solution: solution,
            provider,
          })
          .select("id")
          .single();

        if (!error && data) {
          doubtId = data.id;
        } else if (error && !isMissingTableError(error)) {
          console.warn("[ai-doubt] Supabase log warning:", error.message);
        }
      } catch {
        // non-blocking
      }
    }

    return mobileJson({
      ok: true,
      doubtId,
      subject,
      provider,
      geminiEnabled: provider.startsWith("gemini"),
      solution,
      imageUrl: imageUrl ?? null,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[ai-doubt] error:", err);
    return mobileJson(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Unable to solve doubt right now.",
      },
      500
    );
  }
}

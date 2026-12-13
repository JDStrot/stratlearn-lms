import "server-only";
import { NextResponse } from "next/server";

/** Plain message pages shown inside a client's system when a SCORM course can't play. */
const MESSAGES = {
  off: {
    en: "This training isn't available right now. Please ask your HR team or manager.",
    es: "Esta capacitación no está disponible ahora. Pregunta a tu equipo de Recursos Humanos o a tu gerente.",
  },
  ended: {
    en: "This training plan has ended. Please ask your HR team or manager.",
    es: "Este plan de capacitación terminó. Pregunta a tu equipo de Recursos Humanos o a tu gerente.",
  },
  full: {
    en: "Your company has used all of its training seats for this year. Please ask your HR team or manager.",
    es: "Tu empresa ya usó todos sus lugares de capacitación de este año. Pregunta a tu equipo de Recursos Humanos o a tu gerente.",
  },
  site: {
    en: "This training can only be opened from your company's own training system.",
    es: "Esta capacitación solo se puede abrir desde el sistema de capacitación de tu empresa.",
  },
  course: {
    en: "This course isn't part of your company's plan. Please ask your HR team or manager.",
    es: "Este curso no está en el plan de tu empresa. Pregunta a tu equipo de Recursos Humanos o a tu gerente.",
  },
  expired: {
    en: "This course was open too long. Please close it and open it again.",
    es: "Este curso estuvo abierto demasiado tiempo. Ciérralo y ábrelo otra vez.",
  },
  missing: {
    en: "Something went wrong opening this course. Please try again in a few minutes.",
    es: "Algo salió mal al abrir este curso. Inténtalo otra vez en unos minutos.",
  },
  worker: {
    en: "Please open this course from your company's training system, signed in as yourself.",
    es: "Abre este curso desde el sistema de capacitación de tu empresa, con tu propia cuenta.",
  },
} as const;

export type ScormProblem = keyof typeof MESSAGES;

export function scormProblemPage(problem: ScormProblem, lang: "en" | "es", status = 200) {
  const m = MESSAGES[problem];
  const [first, second] = lang === "es" ? [m.es, m.en] : [m.en, m.es];
  return new NextResponse(
    `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Training</title>` +
      `<body style="font:18px/1.5 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px;box-sizing:border-box;background:#f6f1fa;color:#400265;text-align:center">` +
      `<div style="max-width:32rem"><p style="font-weight:600">${first}</p><p style="font-size:15px;opacity:.75">${second}</p></div></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-scorm-problem": problem } },
  );
}

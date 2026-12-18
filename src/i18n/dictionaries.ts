// Server only: imported by _document, which hands the visitor's language to the page.
// Keeping it out of the browser bundle means each visitor downloads one language, not all of them.
import type { Dictionary, Locale } from "./core";
import es from "./messages/es.json";
import fr from "./messages/fr.json";
import pt from "./messages/pt.json";
import lessonsEs from "./lessons/es.json";
import lessonsFr from "./lessons/fr.json";
import lessonsPt from "./lessons/pt.json";

export const UI_MESSAGES: Record<Locale, Dictionary> = { en: {}, es, fr, pt };
export const LESSON_MESSAGES: Record<Locale, Dictionary> = { en: {}, es: lessonsEs, fr: lessonsFr, pt: lessonsPt };

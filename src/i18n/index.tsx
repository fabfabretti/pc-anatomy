"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import dict from "./translations.json";

type Lang = "en" | "it";
type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (en: string) => string };

const translations = dict as Record<string, string>;
const LangContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: (en) => en,
});

function normalize(s: string): string {
  return s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
}

// Applies the CSV dictionary to rendered text/attributes so server-rendered
// pages and data files are translated without rewriting every component.
type Saved = { saved: string; applied: string };
const originals = new WeakMap<Node, Saved>();
const attrOriginals = new WeakMap<Element, Map<string, Saved>>();
const ATTRS = ["aria-label", "title", "placeholder", "alt"];
let observer: MutationObserver | null = null;
let applying = false;

function apply(lang: Lang) {
  if (applying || typeof document === "undefined") return;
  applying = true;
  const body = document.body;
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const raw = node.nodeValue;
    if (!raw) continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const prev = originals.get(node);
    // React wrote new text: treat it as the new English baseline.
    if (prev && raw !== prev.applied && raw !== prev.saved) originals.delete(node);
    const saved = originals.get(node)?.saved ?? raw;
    const translated = lang === "it" ? translations[normalize(trimmed)] : undefined;
    if (translated) {
      const leading = raw.slice(0, raw.indexOf(trimmed));
      const trailing = raw.slice(raw.indexOf(trimmed) + trimmed.length);
      const next = leading + normalize(translated) + trailing;
      if (raw !== next) node.nodeValue = next;
      originals.set(node, { saved, applied: next });
    } else if (originals.has(node) && (lang === "en" || raw === prev?.saved)) {
      node.nodeValue = saved;
      originals.delete(node);
    }
  }

  body.querySelectorAll("*").forEach((el) => {
    for (const attr of ATTRS) {
      const val = el.getAttribute(attr);
      if (!val) continue;
      const map = attrOriginals.get(el);
      const prev = map?.get(attr);
      if (prev && val !== prev.applied && val !== prev.saved) map!.delete(attr);
      const saved = attrOriginals.get(el)?.get(attr)?.saved ?? val;
      const translated = lang === "it" ? translations[normalize(val.trim())] : undefined;
      if (translated) {
        const next = normalize(translated);
        if (val !== next) {
          if (!attrOriginals.has(el)) attrOriginals.set(el, new Map());
          attrOriginals.get(el)!.set(attr, { saved, applied: next });
          el.setAttribute(attr, next);
        }
      } else if (attrOriginals.get(el)?.has(attr) && (lang === "en" || val === prev?.saved)) {
        el.setAttribute(attr, saved);
        attrOriginals.get(el)!.delete(attr);
      }
    }
  });

  // Discard mutations caused by this pass so the observer doesn't loop.
  observer?.takeRecords();
  applying = false;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const langRef = useRef<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("lang");
    const initial: Lang = saved === "it" || saved === "en" ? saved : "en";
    langRef.current = initial;
    setLangState(initial);
    document.documentElement.lang = initial;
    apply(initial);

    observer = new MutationObserver(() => {
      if (!applying) apply(langRef.current);
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });
    return () => {
      observer?.disconnect();
      observer = null;
    };
  }, []);

  useEffect(() => {
    langRef.current = lang;
    document.documentElement.lang = lang;
    apply(lang);
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("lang", l);
  };

  const t = (en: string) => (lang === "it" ? translations[normalize(en)] ?? en : en);

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function useT() {
  return useContext(LangContext).t;
}

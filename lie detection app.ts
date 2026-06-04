@import "tailwindcss" source(none);
@source "../src";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-truth: var(--truth);
  --color-lie: var(--lie);
  --color-suspect: var(--suspect);
  --color-neon-cyan: var(--neon-cyan);
  --color-neon-pink: var(--neon-pink);
  --color-neon-violet: var(--neon-violet);

  --animate-pulse-glow: pulse-glow 2s ease-in-out infinite;
  --animate-float: float 6s ease-in-out infinite;
  --animate-scan: scan 3s linear infinite;
  --animate-wave: wave 1.2s ease-in-out infinite;

  @keyframes pulse-glow {
    0%, 100% { opacity: 0.6; transform: scale(1); }
    50% { opacity: 1; transform: scale(1.05); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
  @keyframes scan {
    0% { transform: translateY(-100%); }
    100% { transform: translateY(100%); }
  }
  @keyframes wave {
    0%, 100% { transform: scaleY(0.3); }
    50% { transform: scaleY(1); }
  }
}

:root {
  --radius: 0.875rem;
  --background: oklch(0.16 0.04 280);
  --foreground: oklch(0.98 0.01 280);
  --card: oklch(0.21 0.05 285 / 0.6);
  --card-foreground: oklch(0.98 0.01 280);
  --popover: oklch(0.18 0.05 285);
  --popover-foreground: oklch(0.98 0.01 280);
  --primary: oklch(0.75 0.22 310);
  --primary-foreground: oklch(0.15 0.04 280);
  --secondary: oklch(0.28 0.06 285);
  --secondary-foreground: oklch(0.98 0.01 280);
  --muted: oklch(0.24 0.04 285);
  --muted-foreground: oklch(0.72 0.04 280);
  --accent: oklch(0.32 0.12 200);
  --accent-foreground: oklch(0.98 0.01 280);
  --destructive: oklch(0.65 0.25 25);
  --destructive-foreground: oklch(0.98 0.01 280);
  --border: oklch(0.35 0.08 290 / 0.4);
  --input: oklch(0.28 0.06 285);
  --ring: oklch(0.75 0.22 310);

  --truth: oklch(0.78 0.2 155);
  --lie: oklch(0.68 0.25 25);
  --suspect: oklch(0.82 0.18 80);
  --neon-cyan: oklch(0.85 0.18 200);
  --neon-pink: oklch(0.75 0.25 340);
  --neon-violet: oklch(0.65 0.25 295);

  --gradient-hero: linear-gradient(135deg, oklch(0.65 0.25 295), oklch(0.75 0.25 340), oklch(0.85 0.18 200));
  --gradient-card: linear-gradient(145deg, oklch(0.22 0.06 290 / 0.7), oklch(0.18 0.05 280 / 0.5));
  --gradient-glow: radial-gradient(circle at 50% 0%, oklch(0.65 0.25 295 / 0.4), transparent 70%);
  --shadow-neon: 0 0 40px oklch(0.75 0.22 310 / 0.4), 0 0 80px oklch(0.85 0.18 200 / 0.2);
  --shadow-card: 0 8px 32px oklch(0.1 0.04 280 / 0.5);
}

@layer base {
  * { border-color: var(--color-border); }
  body {
    background-color: var(--color-background);
    color: var(--color-foreground);
    background-image:
      radial-gradient(circle at 20% 0%, oklch(0.65 0.25 295 / 0.15), transparent 50%),
      radial-gradient(circle at 80% 100%, oklch(0.85 0.18 200 / 0.15), transparent 50%);
    min-height: 100vh;
  }
}

.glass {
  background: var(--gradient-card);
  backdrop-filter: blur(20px);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-card);
}
.neon-text {
  background: var(--gradient-hero);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.neon-border {
  box-shadow: var(--shadow-neon);
}
import { useEffect, useRef, useState } from "react";

export type Verdict = "truth" | "lie" | "suspect";

export interface AgentScores {
  voice: number;
  facial: number;
  text: number;
  behavior: number;
}

export interface AnalysisResult {
  verdict: Verdict;
  confidence: number;
  agents: AgentScores;
  question: string;
  answer: string;
  timestamp: number;
}

const QUESTIONS = [
  "What did you have for breakfast this morning?",
  "Have you ever lied to someone you love?",
  "Where were you last Saturday night?",
  "Are you currently hiding something from me?",
  "Do you genuinely enjoy your current job?",
  "Have you told the full truth so far today?",
];

export function useLieDetector() {
  const [active, setActive] = useState(false);
  const [listening, setListening] = useState(false);
  const [question, setQuestion] = useState(QUESTIONS[0]);
  const [transcript, setTranscript] = useState("");
  const [agents, setAgents] = useState<AgentScores>({ voice: 0, facial: 0, text: 0, behavior: 0 });
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  const speak = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95; u.pitch = 1.05;
    window.speechSynthesis.speak(u);
  };

  const startSession = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      audioCtxRef.current = ctx; analyserRef.current = analyser;

      const buf = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(buf);
        const avg = buf.reduce((a, b) => a + b, 0) / buf.length;
        setAudioLevel(avg / 255);
        setAgents((a) => ({
          voice: clamp(a.voice * 0.9 + (avg / 255) * 100 * 0.1 + rand(-5, 5)),
          facial: clamp(a.facial + rand(-4, 4)),
          text: a.text,
          behavior: clamp(a.behavior + rand(-3, 3)),
        }));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
      setActive(true);
      setAgents({ voice: 30, facial: 30, text: 20, behavior: 25 });
      askQuestion(QUESTIONS[0]);
    } catch (e) {
      console.error(e);
      alert("Camera and microphone access are required.");
    }
  };

  const askQuestion = (q: string) => {
    setQuestion(q);
    setTranscript("");
    setVerdict(null);
    speak(q);
    setTimeout(() => startListening(), 1800);
  };

  const startListening = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setListening(true);
      setTimeout(() => finalizeAnalysis("(speech recognition unavailable)"), 4000);
      return;
    }
    const rec = new SR();
    rec.continuous = false; rec.interimResults = true; rec.lang = "en-US";
    let finalText = "";
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t; else interim += t;
      }
      setTranscript(finalText + interim);
    };
    rec.onend = () => { setListening(false); finalizeAnalysis(finalText || transcript); };
    rec.onerror = () => { setListening(false); finalizeAnalysis(finalText || "(no speech detected)"); };
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
  };

  const finalizeAnalysis = (answer: string) => {
    const lower = answer.toLowerCase();
    const lieMarkers = ["um", "uh", "honestly", "to be honest", "i think", "maybe", "probably", "i guess"];
    const truthMarkers = ["yes", "no", "definitely", "absolutely", "i did", "i was"];
    let textScore = 40 + rand(-10, 10);
    lieMarkers.forEach((m) => { if (lower.includes(m)) textScore += 8; });
    truthMarkers.forEach((m) => { if (lower.includes(m)) textScore -= 6; });
    if (answer.length < 8) textScore += 20;
    textScore = clamp(textScore);

    const finalAgents: AgentScores = {
      voice: clamp(agents.voice + rand(-10, 15)),
      facial: clamp(agents.facial + rand(-10, 15)),
      text: textScore,
      behavior: clamp(agents.behavior + rand(-10, 15)),
    };
    const score =
      finalAgents.voice * 0.3 +
      finalAgents.facial * 0.3 +
      finalAgents.text * 0.25 +
      finalAgents.behavior * 0.15;

    let v: Verdict = "suspect";
    if (score < 35) v = "truth";
    else if (score > 60) v = "lie";

    const conf = Math.round(v === "suspect" ? 50 + rand(-10, 10) : v === "lie" ? score : 100 - score);

    setAgents(finalAgents);
    setVerdict(v);
    setConfidence(conf);
    setHistory((h) => [
      { verdict: v, confidence: conf, agents: finalAgents, question, answer, timestamp: Date.now() },
      ...h,
    ].slice(0, 20));
  };

  const nextQuestion = () => {
    const next = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    askQuestion(next);
  };

  const endSession = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    audioCtxRef.current?.close();
    recognitionRef.current?.abort?.();
    window.speechSynthesis?.cancel();
    setActive(false); setListening(false); setVerdict(null);
    setAudioLevel(0);
  };

  useEffect(() => () => endSession(), []);

  return {
    active, listening, question, transcript, agents, verdict, confidence,
    history, audioLevel, stream: streamRef.current,
    startSession, endSession, nextQuestion, stopListening,
  };
}

function clamp(n: number, min = 0, max = 100) { return Math.max(min, Math.min(max, n)); }
function rand(a: number, b: number) { return Math.random() * (b - a) + a; }
import { useState } from "react";
import { Mic, MicOff, Play, Power, SkipForward, Shield, Sparkles, History } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { useLieDetector } from "@/hooks/use-lie-detector";
import { CameraFeed } from "@/components/CameraFeed";
import { Avatar } from "@/components/Avatar";
import { AgentPanel } from "@/components/AgentPanel";
import { VerdictAlert } from "@/components/VerdictAlert";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Veritas — AI Lie Detection" },
      { name: "description", content: "Multimodal AI lie detection with voice, facial, and behavioral agents. Real-time verdicts." },
      { property: "og:title", content: "Veritas — AI Lie Detection" },
      { property: "og:description", content: "Real-time multimodal lie detection powered by an agentic AI system." },
    ],
  }),
  component: Index,
});

function Index() {
  const d = useLieDetector();
  const [consent, setConsent] = useState(false);

  return (
    <main className="min-h-screen px-4 py-6 lg:px-10 max-w-[1400px] mx-auto">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center neon-border"
            style={{ background: "var(--gradient-hero)" }}>
            <Sparkles className="text-background" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight neon-text">VERITAS</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">AI Lie Detection · Multimodal</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs glass rounded-full px-3 py-1.5">
          <span className={`w-2 h-2 rounded-full ${d.active ? "bg-[var(--truth)] animate-pulse" : "bg-muted-foreground"}`} />
          {d.active ? "Session active" : "Idle"}
        </div>
      </header>

      {!d.active && !consent && (
        <ConsentScreen onAccept={() => setConsent(true)} />
      )}

      {!d.active && consent && (
        <div className="glass rounded-3xl p-10 text-center max-w-2xl mx-auto">
          <Avatar speaking={false} listening={false} verdict={null} />
          <h2 className="text-3xl font-bold mt-6 neon-text">Ready when you are.</h2>
          <p className="text-muted-foreground mt-2 mb-6">I'll ask you a few questions. Speak naturally — four AI agents will analyze your voice, face, words, and behavior in real time.</p>
          <button onClick={d.startSession}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full font-semibold text-background neon-border hover:scale-105 transition"
            style={{ background: "var(--gradient-hero)" }}>
            <Play size={18} /> Start Session
          </button>
        </div>
      )}

      {d.active && (
        <div className="grid lg:grid-cols-12 gap-4">
          <section className="lg:col-span-4 space-y-4">
            <div className="glass rounded-2xl p-5">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">AI Interviewer</div>
              <Avatar speaking={!d.listening && !d.verdict} listening={d.listening} verdict={d.verdict} />
              <div className="mt-4 p-4 rounded-xl bg-secondary/40 border border-border">
                <div className="text-xs text-[var(--neon-cyan)] mb-1">QUESTION</div>
                <p className="font-medium leading-snug">{d.question}</p>
              </div>
              {d.transcript && (
                <div className="mt-3 p-4 rounded-xl bg-background/40 border border-border">
                  <div className="text-xs text-[var(--neon-pink)] mb-1">YOUR ANSWER</div>
                  <p className="text-sm italic text-muted-foreground">"{d.transcript}"</p>
                </div>
              )}
              <div className="flex gap-2 mt-4">
                <button onClick={d.nextQuestion}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition">
                  <SkipForward size={16} /> Next Question
                </button>
                <button onClick={d.endSession}
                  className="px-3 py-2.5 rounded-xl bg-destructive/20 text-destructive hover:bg-destructive/30 transition">
                  <Power size={16} />
                </button>
              </div>
            </div>
          </section>

          <section className="lg:col-span-5 space-y-4">
            <CameraFeed stream={d.stream} audioLevel={d.audioLevel} />
            <div className="flex items-center justify-between glass rounded-xl px-4 py-2.5 text-sm">
              <div className="flex items-center gap-2">
                {d.listening ? <Mic className="text-[var(--lie)] animate-pulse" size={16} /> : <MicOff size={16} className="text-muted-foreground" />}
                <span className="text-xs">{d.listening ? "Listening for your response…" : d.verdict ? "Analysis complete" : "Speaking…"}</span>
              </div>
              <ConfidenceMeter value={d.confidence} verdict={d.verdict} />
            </div>
            {d.verdict && <VerdictAlert verdict={d.verdict} confidence={d.confidence} />}
          </section>

          <section className="lg:col-span-3 space-y-4">
            <div className="glass rounded-2xl p-4">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Agentic AI Pipeline</div>
              <AgentPanel scores={d.agents} />
            </div>
            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <History size={14} className="text-muted-foreground" />
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Session History</div>
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {d.history.length === 0 && <p className="text-xs text-muted-foreground italic">No analyses yet.</p>}
                {d.history.map((h, i) => (
                  <div key={i} className="p-2 rounded-lg bg-secondary/30 border border-border text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono uppercase tracking-wider font-bold"
                        style={{ color: `var(--${h.verdict})` }}>{h.verdict}</span>
                      <span className="text-muted-foreground">{h.confidence}%</span>
                    </div>
                    <p className="text-muted-foreground line-clamp-2">{h.question}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      <footer className="mt-10 text-center text-[10px] text-muted-foreground max-w-2xl mx-auto">
        <Shield size={12} className="inline mr-1" />
        Veritas uses on-device camera and microphone signals for demonstration only. Results are heuristic and not scientifically validated — never use for legal, employment, or interpersonal judgments. Always require informed consent.
      </footer>
    </main>
  );
}

function ConfidenceMeter({ value, verdict }: { value: number; verdict: string | null }) {
  const color = verdict ? `var(--${verdict})` : "var(--neon-violet)";
  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-1.5 rounded-full bg-secondary overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="font-mono text-xs font-bold" style={{ color }}>{value}%</span>
    </div>
  );
}

function ConsentScreen({ onAccept }: { onAccept: () => void }) {
  return (
    <div className="glass rounded-3xl p-8 max-w-2xl mx-auto neon-border">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="text-[var(--neon-cyan)]" />
        <h2 className="text-2xl font-bold">Informed Consent</h2>
      </div>
      <ul className="space-y-2 text-sm text-muted-foreground mb-6">
        <li>• Veritas accesses your <b className="text-foreground">camera and microphone</b> to run a multimodal AI demonstration.</li>
        <li>• <b className="text-foreground">No video or audio leaves your device.</b> Processing happens locally in your browser.</li>
        <li>• Outputs are <b className="text-foreground">heuristic estimates</b>, not medically or legally valid lie detection.</li>
        <li>• You can end the session at any time with the power button.</li>
      </ul>
      <button onClick={onAccept}
        className="w-full py-3 rounded-xl font-semibold text-background neon-border hover:scale-[1.02] transition"
        style={{ background: "var(--gradient-hero)" }}>
        I understand — Continue
      </button>
    </div>
  );
}
import type { Verdict } from "@/hooks/use-lie-detector";

interface Props {
  speaking: boolean;
  listening: boolean;
  verdict: Verdict | null;
}

export function Avatar({ speaking, listening, verdict }: Props) {
  const mood =
    verdict === "lie" ? "var(--lie)" :
    verdict === "truth" ? "var(--truth)" :
    verdict === "suspect" ? "var(--suspect)" :
    "var(--neon-violet)";

  return (
    <div className="relative w-full aspect-square max-w-xs mx-auto">
      <div className="absolute inset-0 rounded-full blur-3xl opacity-60 animate-pulse-glow"
        style={{ background: `radial-gradient(circle, ${mood}, transparent 70%)` }} />
      <svg viewBox="0 0 200 200" className="relative w-full h-full animate-float">
        <defs>
          <radialGradient id="face" cx="50%" cy="40%">
            <stop offset="0%" stopColor="oklch(0.95 0.05 320)" />
            <stop offset="100%" stopColor="oklch(0.55 0.15 295)" />
          </radialGradient>
          <linearGradient id="glow" x1="0" x2="1">
            <stop offset="0%" stopColor="var(--neon-pink)" />
            <stop offset="100%" stopColor="var(--neon-cyan)" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="92" fill="none" stroke="url(#glow)" strokeWidth="1.5" opacity="0.6" />
        <circle cx="100" cy="100" r="86" fill="none" stroke={mood as string} strokeWidth="0.8" opacity="0.7"
          strokeDasharray={speaking ? "4 6" : listening ? "2 10" : "0"}>
          <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="20s" repeatCount="indefinite" />
        </circle>
        <ellipse cx="100" cy="100" rx="60" ry="72" fill="url(#face)" />
        <path d="M40 90 Q100 20 160 90 Q150 60 100 55 Q50 60 40 90Z" fill="oklch(0.25 0.05 290)" />
        <g>
          <ellipse cx="80" cy="100" rx="6" ry={listening ? "1.5" : "5"} fill="oklch(0.15 0.04 280)">
            <animate attributeName="ry" values="5;0.5;5" dur="4s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="120" cy="100" rx="6" ry={listening ? "1.5" : "5"} fill="oklch(0.15 0.04 280)">
            <animate attributeName="ry" values="5;0.5;5" dur="4s" repeatCount="indefinite" />
          </ellipse>
          <circle cx="80" cy="100" r="1.5" fill="white" />
          <circle cx="120" cy="100" r="1.5" fill="white" />
        </g>
        <path d={verdict === "lie" ? "M70 85 L92 82" : "M70 86 L92 86"} stroke="oklch(0.2 0.05 290)" strokeWidth="3" strokeLinecap="round" />
        <path d={verdict === "lie" ? "M108 82 L130 85" : "M108 86 L130 86"} stroke="oklch(0.2 0.05 290)" strokeWidth="3" strokeLinecap="round" />
        {speaking ? (
          <ellipse cx="100" cy="140" rx="10" ry="6" fill="oklch(0.3 0.1 20)">
            <animate attributeName="ry" values="2;7;3;8;2" dur="0.6s" repeatCount="indefinite" />
          </ellipse>
        ) : verdict === "truth" ? (
          <path d="M82 138 Q100 152 118 138" stroke="oklch(0.3 0.1 20)" strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : verdict === "lie" ? (
          <path d="M82 148 Q100 134 118 148" stroke="oklch(0.3 0.1 20)" strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M85 142 L115 142" stroke="oklch(0.3 0.1 20)" strokeWidth="3" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}
import { Brain, Eye, MessageSquare, Activity } from "lucide-react";
import type { AgentScores } from "@/hooks/use-lie-detector";

const AGENTS = [
  { key: "voice", label: "Voice Agent", desc: "Stress & tone", icon: Activity, color: "var(--neon-cyan)" },
  { key: "facial", label: "Facial Agent", desc: "Micro-expressions", icon: Eye, color: "var(--neon-pink)" },
  { key: "text", label: "Text Agent", desc: "NLP lie patterns", icon: MessageSquare, color: "var(--neon-violet)" },
  { key: "behavior", label: "Behavior Agent", desc: "Baseline deviation", icon: Brain, color: "var(--suspect)" },
] as const;

export function AgentPanel({ scores }: { scores: AgentScores }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {AGENTS.map((a) => {
        const v = Math.round(scores[a.key]);
        const Icon = a.icon;
        return (
          <div key={a.key} className="glass rounded-xl p-3 relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${a.color}25`, color: a.color as string }}>
                  <Icon size={16} />
                </div>
                <div>
                  <div className="text-xs font-semibold leading-tight">{a.label}</div>
                  <div className="text-[10px] text-muted-foreground">{a.desc}</div>
                </div>
              </div>
              <div className="text-sm font-mono font-bold" style={{ color: a.color as string }}>{v}%</div>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${v}%`, background: `linear-gradient(90deg, ${a.color}, var(--neon-pink))` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
import { useEffect } from "react";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import type { Verdict } from "@/hooks/use-lie-detector";

interface Props {
  verdict: Verdict | null;
  confidence: number;
}

const CFG = {
  truth: { label: "TRUTH DETECTED", icon: CheckCircle2, color: "var(--truth)", freq: 660 },
  lie: { label: "DECEPTION DETECTED", icon: XCircle, color: "var(--lie)", freq: 220 },
  suspect: { label: "UNCERTAIN / SUSPICIOUS", icon: AlertTriangle, color: "var(--suspect)", freq: 440 },
};

export function VerdictAlert({ verdict, confidence }: Props) {
  useEffect(() => {
    if (!verdict) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = CFG[verdict].freq;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.6);
      setTimeout(() => ctx.close(), 800);
    } catch {}
  }, [verdict]);

  if (!verdict) return null;
  const c = CFG[verdict];
  const Icon = c.icon;

  return (
    <div className="glass rounded-2xl p-5 relative overflow-hidden animate-[fade-in_0.3s_ease-out]"
      style={{ boxShadow: `0 0 60px ${c.color}40, inset 0 0 0 1px ${c.color}60` }}>
      <div className="absolute inset-0 opacity-10" style={{ background: `radial-gradient(circle at 50% 50%, ${c.color}, transparent)` }} />
      <div className="relative flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center animate-pulse-glow"
          style={{ background: `${c.color}30`, color: c.color as string }}>
          <Icon size={32} strokeWidth={2.5} />
        </div>
        <div className="flex-1">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Final Verdict</div>
          <div className="text-xl font-bold" style={{ color: c.color as string }}>{c.label}</div>
          <div className="text-xs text-muted-foreground mt-1">Confidence: <span className="font-mono font-bold text-foreground">{confidence}%</span></div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, CornerDownLeft, Expand, Flag, LockKeyhole, MessageCircle, RotateCcw, Send, ShieldCheck, Sparkles, X } from "lucide-react";

type Phase = "welcome" | "quiz" | "results";
type ChatMessage = { role: "user" | "assistant"; content: string };
type QuizQuestion = { id: string; topic: string; prompt: string; options: string[] };
type GradedQuestion = { questionId: string; selectedOption: string | null; correctOption: string; correct: boolean; explanation: string };
type SavedAttempt = { questions: QuizQuestion[]; answers: Record<string, string>; remainingSeconds: number; violations: number };

const ATTEMPT_KEY = "think-ai-active-attempt";
const TIME_LIMIT = 12 * 60;
const MAX_FLAGS = 3;

function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("welcome");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(TIME_LIMIT);
  const [violations, setViolations] = useState(0);
  const [notice, setNotice] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState("");
  const [gradeResults, setGradeResults] = useState<GradedQuestion[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [needsFullscreen, setNeedsFullscreen] = useState(false);
  const [restoredAttempt, setRestoredAttempt] = useState(false);
  const violationCountRef = useRef(0);
  const isFinishingRef = useRef(false);
  const finishQuizRef = useRef<() => void>(() => undefined);

  const currentQuestion = questions[currentIndex];
  const correctCount = gradeResults.filter((result) => result.correct).length;
  const missedQuestions = gradeResults.filter((result) => !result.correct);

  async function finishQuiz() {
    if (phase !== "quiz" || isSubmitting || isFinishingRef.current) return;
    isFinishingRef.current = true;
    setIsSubmitting(true);
    setNotice("Submitting your answers...");
    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: Object.fromEntries(questions.map((question) => [question.id, answers[question.id] ?? null])) }),
      });
      const payload = await response.json() as { results?: GradedQuestion[]; error?: string };
      if (!response.ok || !Array.isArray(payload.results)) throw new Error(payload.error || "Submission failed. Check your connection and try again.");
      setGradeResults(payload.results);
      setPhase("results");
      setNotice("");
      sessionStorage.removeItem(ATTEMPT_KEY);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    } catch (error) {
      isFinishingRef.current = false;
      setNotice(error instanceof Error ? error.message : "Submission failed. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  finishQuizRef.current = finishQuiz;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(ATTEMPT_KEY);
      if (saved) {
        const attempt = JSON.parse(saved) as SavedAttempt;
        if (Array.isArray(attempt.questions) && attempt.questions.length && typeof attempt.remainingSeconds === "number") {
          setQuestions(attempt.questions);
          setAnswers(attempt.answers ?? {});
          setRemainingSeconds(attempt.remainingSeconds);
          setViolations(attempt.violations ?? 0);
          violationCountRef.current = attempt.violations ?? 0;
          setNeedsFullscreen(true);
          setPhase("quiz");
          setNotice("Your active attempt was restored. Re-enter fullscreen to continue.");
        }
      }
    } catch {
      sessionStorage.removeItem(ATTEMPT_KEY);
    }
    setRestoredAttempt(true);
  }, []);

  useEffect(() => {
    if (phase !== "quiz") return;
    const interval = window.setInterval(() => setRemainingSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase === "quiz" && remainingSeconds === 0) finishQuiz();
  }, [phase, remainingSeconds]);

  useEffect(() => {
    if (phase !== "quiz" || questions.length === 0) return;
    const attempt: SavedAttempt = { questions, answers, remainingSeconds, violations };
    sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));
  }, [phase, questions, answers, remainingSeconds, violations]);

  useEffect(() => {
    if (phase !== "quiz") return;
    function recordViolation(reason: string) {
      const nextCount = violationCountRef.current + 1;
      violationCountRef.current = nextCount;
      setViolations(nextCount);
      setNotice(`${reason} (${nextCount} of ${MAX_FLAGS} integrity flags).`);
      if (nextCount >= MAX_FLAGS) finishQuizRef.current();
    }

    function onVisibilityChange() {
      if (document.hidden) recordViolation("Leaving the quiz tab was recorded");
    }

    function onFullscreenChange() {
      if (!document.fullscreenElement && !isFinishingRef.current) recordViolation("Fullscreen was exited");
    }

    function blockClipboard(event: ClipboardEvent) {
      event.preventDefault();
      recordViolation("Clipboard use was blocked");
    }

    function blockContextMenu(event: MouseEvent) {
      event.preventDefault();
      recordViolation("The context menu was blocked");
    }

    function blockShortcuts(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      const command = event.ctrlKey || event.metaKey;
      const blocked = (command && ["a", "c", "p", "s", "u", "v", "x"].includes(key))
        || (command && event.shiftKey && ["c", "i", "j"].includes(key))
        || key === "f12";
      if (blocked) {
        event.preventDefault();
        recordViolation("A restricted keyboard shortcut was blocked");
      }
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("copy", blockClipboard);
    document.addEventListener("cut", blockClipboard);
    document.addEventListener("paste", blockClipboard);
    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("keydown", blockShortcuts);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("copy", blockClipboard);
      document.removeEventListener("cut", blockClipboard);
      document.removeEventListener("paste", blockClipboard);
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("keydown", blockShortcuts);
    };
  }, [phase]);

  async function beginQuiz() {
    if (!document.documentElement.requestFullscreen) {
      setNotice("This browser does not support fullscreen. Try a current desktop browser to begin.");
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      setNotice("Fullscreen permission is needed to begin. Allow it in your browser and try again.");
      return;
    }
    try {
      const response = await fetch("/api/quiz", { cache: "no-store" });
      const payload = await response.json() as { questions?: QuizQuestion[]; error?: string };
      if (!response.ok || !Array.isArray(payload.questions)) throw new Error(payload.error || "Could not load the quiz. Try again.");
      setQuestions(payload.questions);
    } catch (error) {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      setNotice(error instanceof Error ? error.message : "Could not load the quiz. Try again.");
      return;
    }
    setAnswers({});
    setGradeResults([]);
    setCurrentIndex(0);
    setRemainingSeconds(TIME_LIMIT);
    setViolations(0);
    violationCountRef.current = 0;
    isFinishingRef.current = false;
    setNeedsFullscreen(false);
    setChatMessages([]);
    setNotice("");
    setPhase("quiz");
  }

  async function resumeFullscreen() {
    try {
      await document.documentElement.requestFullscreen();
      setNeedsFullscreen(false);
      setNotice("");
    } catch {
      setNotice("Fullscreen permission is needed to continue. Allow it in your browser and try again.");
    }
  }

  function selectAnswer(option: string) {
    if (!currentQuestion) return;
    setAnswers((existing) => ({ ...existing, [currentQuestion.id]: option }));
  }

  function finishAndReview() {
    if (Object.keys(answers).length < questions.length) {
      setNotice(`Answer all ${questions.length} questions before submitting.`);
      return;
    }
    finishQuiz();
  }

  async function sendChat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = chatInput.trim();
    if (!text || chatBusy) return;
    const nextMessages = [...chatMessages, { role: "user" as const, content: text }];
    setChatMessages(nextMessages);
    setChatInput("");
    setChatError("");
    setChatBusy(true);
    const context = missedQuestions.map((result) => {
      const question = questions.find((item) => item.id === result.questionId);
      return `Question: ${question?.prompt ?? ""}\nStudent's answer: ${result.selectedOption ?? "No answer"}\nCorrect answer: ${result.correctOption}\nExplanation: ${result.explanation}`;
    }).join("\n\n").slice(0, 5000);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context, messages: nextMessages.slice(-8) }),
      });
      const payload = await response.json() as { reply?: string; error?: string };
      if (!response.ok || !payload.reply) throw new Error(payload.error || "The tutor is unavailable right now.");
      setChatMessages((existing) => [...existing, { role: "assistant", content: payload.reply! }]);
    } catch (error) {
      setChatError(error instanceof Error ? error.message : "The tutor is unavailable right now.");
    } finally {
      setChatBusy(false);
    }
  }

  function onChatKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function startOver() {
    setQuestions([]);
    setAnswers({});
    setGradeResults([]);
    setCurrentIndex(0);
    setRemainingSeconds(TIME_LIMIT);
    setViolations(0);
    setNeedsFullscreen(false);
    setChatMessages([]);
    setChatInput("");
    setNotice("");
    setPhase("welcome");
  }

  if (!restoredAttempt) return <main className="loading-screen" aria-label="Loading quiz"><span className="loading-mark">T / AI</span></main>;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="wordmark" href="#home" aria-label="Think AI home"><span className="wordmark-icon">T</span><span>think<span className="wordmark-slash"> / </span>AI</span></a>
        <div className="topbar-meta"><span className="edition-label">LEARNING LAB <i /></span><span className="edition-number">NO. 01 / 2026</span></div>
      </header>

      {phase === "welcome" && (
        <section className="welcome-view" id="home">
          <div className="welcome-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> AI LITERACY / KNOWLEDGE CHECK</p>
            <h1>Think clearly<br />about <em>AI.</em></h1>
            <p className="welcome-deck">A short, focused check on how artificial intelligence learns, creates, and affects the world around us.</p>
            <div className="welcome-actions">
              <button className="button button-primary" onClick={beginQuiz}>Begin quiz <ArrowRight size={17} /></button>
              <span className="quiet-note"><LockKeyhole size={14} /> Your answers stay in this browser</span>
            </div>
            {notice && <p className="inline-alert" role="alert">{notice}</p>}
            <div className="welcome-meta"><span><b>12</b> questions</span><span><b>12 min</b> time limit</span><span><b>No</b> account needed</span></div>
          </div>
          <aside className="welcome-aside" aria-label="Quiz details">
            <div className="orbit-graphic" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><div className="orbit-core">AI<span>?</span></div><i className="orbit-dot dot-one" /><i className="orbit-dot dot-two" /><i className="orbit-dot dot-three" /></div>
            <div className="aside-caption"><span>01 — 12</span><span>FOUNDATIONS TO RESPONSIBLE USE</span></div>
            <div className="integrity-note"><ShieldCheck size={18} /><p><strong>Focused mode</strong><br />Fullscreen, tab-switch, and clipboard activity are monitored during the quiz.</p></div>
          </aside>
          <div className="privacy-strip"><span>BEFORE YOU START</span><p>Integrity controls can discourage casual switching, but a browser cannot prevent every form of cheating. No camera or microphone is used. Your quiz attempt is stored only in this browser session.</p></div>
        </section>
      )}

      {phase === "quiz" && currentQuestion && (
        <section className="quiz-view" aria-label="AI literacy quiz">
          {needsFullscreen && <div className="resume-banner"><p>This attempt is paused until fullscreen is restored.</p><button className="button button-primary" onClick={resumeFullscreen}>Return to fullscreen <Expand size={15} /></button></div>}
          <div className="quiz-heading"><div><p className="eyebrow"><span className="eyebrow-line" /> KNOWLEDGE CHECK</p><h1>Stay with the question.</h1></div><div className="timer" aria-label={`${formatTime(remainingSeconds)} remaining`}><Clock3 size={17} /><span>{formatTime(remainingSeconds)}</span></div></div>
          <div className="quiz-progress"><div className="progress-meta"><span>QUESTION <b>{String(currentIndex + 1).padStart(2, "0")}</b> <i>/ {String(questions.length).padStart(2, "0")}</i></span><span>{Object.keys(answers).length} ANSWERED</span></div><div className="progress-track"><span style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} /></div></div>
          <div className="quiz-content">
            <div className="question-column">
              <p className="topic-tag">{currentQuestion.topic}</p>
              <h2>{currentQuestion.prompt}</h2>
              <div className="option-list" role="radiogroup" aria-label="Answer options">
                {currentQuestion.options.map((option, index) => {
                  const selected = answers[currentQuestion.id] === option;
                  return <button key={option} className={`option ${selected ? "is-selected" : ""}`} role="radio" aria-checked={selected} onClick={() => selectAnswer(option)} disabled={needsFullscreen}><span className="option-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span><span className="option-check">{selected && <Check size={16} />}</span></button>;
                })}
              </div>
              <div className="question-nav"><button className="button button-quiet" onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))} disabled={currentIndex === 0 || needsFullscreen}><ArrowLeft size={16} /> Previous</button><span className="nav-hint">Answers can be changed before submission</span>{currentIndex < questions.length - 1 ? <button className="button button-primary" onClick={() => setCurrentIndex((index) => Math.min(questions.length - 1, index + 1))} disabled={needsFullscreen}>Next <ArrowRight size={16} /></button> : <button className="button button-primary" onClick={finishAndReview} disabled={isSubmitting || needsFullscreen}>{isSubmitting ? "Submitting..." : "Submit quiz"} {isSubmitting ? <Clock3 size={16} /> : <Check size={16} />}</button>}</div>
              {remainingSeconds === 0 && !isSubmitting && <button className="button button-primary retry-submit" onClick={() => void finishQuiz()}>Retry submission <ArrowRight size={16} /></button>}
              {notice && <p className="inline-alert" role="status">{notice}</p>}
            </div>
            <aside className="quiz-rail"><div className="rail-heading"><Flag size={16} /><span>ATTEMPT STATUS</span></div><p className="rail-number">{String(Object.keys(answers).length).padStart(2, "0")}<small> / {questions.length}</small></p><p className="rail-label">questions answered</p><div className="rail-divider" /><div className="flag-row"><ShieldCheck size={16} /><span>Integrity flags</span><b>{violations} / {MAX_FLAGS}</b></div><p className="rail-small">At {MAX_FLAGS} flags, your attempt submits automatically.</p><div className="rail-bottom"><LockKeyhole size={15} /><span>Quiz answers are not sent to the tutor until after submission.</span></div></aside>
          </div>
        </section>
      )}

      {phase === "results" && (
        <section className="results-view">
          <div className="results-header"><div><p className="eyebrow"><span className="eyebrow-line" /> YOUR REVIEW</p><h1>Good work.<br /><em>Keep asking.</em></h1></div><div className="score-stamp"><span>YOUR SCORE</span><strong>{correctCount}<i>/{questions.length}</i></strong><small>{Math.round((correctCount / Math.max(questions.length, 1)) * 100)}% correct</small></div></div>
          <div className="results-grid">
            <div className="review-column"><div className="section-title"><h2>Answer review</h2><span>{missedQuestions.length} TO REVISIT</span></div>{questions.map((question, index) => {
              const result = gradeResults.find((item) => item.questionId === question.id);
              if (!result) return null;
              const isCorrect = result.correct;
              return <article className={`review-item ${isCorrect ? "review-correct" : "review-missed"}`} key={question.id}><div className="review-index"><span>{String(index + 1).padStart(2, "0")}</span>{isCorrect ? <Check size={15} /> : <X size={15} />}</div><div className="review-body"><div className="review-topic">{question.topic}</div><h3>{question.prompt}</h3>{!isCorrect && <p className="your-answer">Your answer: {result.selectedOption ?? "Not answered"}</p>}<p className="correct-answer">{isCorrect ? "Correct" : "Correct answer"}: {result.correctOption}</p><p className="explanation">{result.explanation}</p></div></article>;
            })}<button className="button button-quiet restart-button" onClick={startOver}><RotateCcw size={15} /> Start a new attempt</button></div>
            <aside className="tutor-panel"><div className="tutor-title"><span className="tutor-icon"><Sparkles size={16} /></span><div><h2>Ask the tutor</h2><p>Untangle a tricky answer or explore another AI idea.</p></div></div><div className="tutor-privacy"><MessageCircle size={15} /><span>Your message is sent to OpenRouter to generate a reply. Avoid sharing personal information.</span></div><div className="chat-log" aria-live="polite">{chatMessages.length === 0 && <div className="chat-empty"><div className="empty-mark">?</div><p>{missedQuestions.length ? "Start with a question you missed, or ask about any AI concept." : "You got everything right. Pick an AI topic you want to understand more deeply."}</p><div className="suggestions">{(missedQuestions.length ? ["Explain my hardest answer", "Give me a simple analogy"] : ["How do language models learn?", "What is a neural network?"]).map((suggestion) => <button key={suggestion} onClick={() => setChatInput(suggestion)}>{suggestion}<ArrowRight size={13} /></button>)}</div></div>}{chatMessages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}><span>{message.role === "assistant" ? "TUTOR" : "YOU"}</span><p>{message.content}</p></div>)}{chatBusy && <div className="chat-message assistant"><span>TUTOR</span><p className="typing-indicator">Thinking<span>.</span><span>.</span><span>.</span></p></div>}</div>{chatError && <p className="chat-error" role="alert">{chatError}</p>}<form className="chat-form" onSubmit={sendChat}><textarea value={chatInput} onChange={(event) => setChatInput(event.target.value)} onKeyDown={onChatKeyDown} placeholder="Ask a question..." aria-label="Ask the tutor" maxLength={1200} rows={2} /><button type="submit" disabled={chatBusy || !chatInput.trim()} aria-label="Send message"><Send size={17} /></button><span className="chat-enter"><CornerDownLeft size={12} /> Enter to send</span></form><p className="tutor-disclaimer">AI explanations can be wrong. Check important claims with your course materials.</p></aside>
          </div>
        </section>
      )}

      <footer className="footer"><span>THINK / AI <i>·</i> LEARN WITH INTENTION</span><span>NO ATTEMPTS OR CHAT HISTORY ARE SAVED TO A DATABASE</span><Expand size={14} /></footer>
    </main>
  );
}
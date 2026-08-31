"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BrainCircuit,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Send,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Languages,
  ShieldAlert,
  Edit3,
  Trash2,
  Sparkles,
  Play,
  Square,
  TrendingUp,
  MessageSquare,
  HelpCircle,
  Check,
  Radio,
  Timer,
  Lightbulb,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  submitInterviewAnswerAction,
  switchInterviewLanguageAction,
} from "@/lib/interview/actions";
import type {
  CareerRole,
  Interview,
  InterviewAnswerSource,
  InterviewLanguage,
  InterviewMode,
  InterviewQuestion,
  Skill,
} from "@/types/domain";
import type { GeneratedAnswerEvaluation } from "@/lib/interview/schemas";

interface InterviewSessionViewProps {
  interview: Interview & { career_roles?: CareerRole };
  initialQuestions: InterviewQuestion[];
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultItem {
  [index: number]: SpeechRecognitionAlternative;
  length: number;
  isFinal: boolean;
}

interface SpeechRecognitionEvent {
  results: {
    [index: number]: SpeechRecognitionResultItem;
    length: number;
  };
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export type InterviewerState =
  | "IDLE"
  | "THINKING"
  | "SPEAKING"
  | "LISTENING"
  | "TRANSCRIBING"
  | "EVALUATING"
  | "FOLLOW_UP"
  | "COMPLETED"
  | "ERROR";

export function InterviewSessionView({
  interview: initialInterview,
  initialQuestions,
}: InterviewSessionViewProps) {
  const router = useRouter();

  const [interview, setInterview] = React.useState(initialInterview);
  const [questions, setQuestions] = React.useState<InterviewQuestion[]>(initialQuestions);
  const currentQuestion = questions[questions.length - 1];

  // Active interaction mode (voice vs text)
  const [activeMode, setActiveMode] = React.useState<InterviewMode>(initialInterview.mode || "voice");
  const [answerText, setAnswerText] = React.useState("");
  const [isEditingTranscript, setIsEditingTranscript] = React.useState(false);
  const [answerSource, setAnswerSource] = React.useState<InterviewAnswerSource>(
    initialInterview.mode === "voice" ? "voice_transcript" : "text"
  );

  // Status & State Machine
  const [interviewerState, setInterviewerState] = React.useState<InterviewerState>(
    currentQuestion?.question_type === "follow_up" ? "FOLLOW_UP" : "IDLE"
  );
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSwitchingLang, setIsSwitchingLang] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [lastEval, setLastEval] = React.useState<GeneratedAnswerEvaluation | null>(null);
  const [showEvaluationBanner, setShowEvaluationBanner] = React.useState(false);

  // Timer
  const [secondsElapsed, setSecondsElapsed] = React.useState(0);

  // Speech Synthesis (Audio Read-Aloud)
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const [ttsPaused, setTtsPaused] = React.useState(false);
  const utteranceRef = React.useRef<SpeechSynthesisUtterance | null>(null);

  // Speech Recognition (Voice Input)
  const [isListening, setIsListening] = React.useState(false);
  const [speechSupported, setSpeechSupported] = React.useState(true);
  const recognitionRef = React.useRef<SpeechRecognitionInstance | null>(null);

  // Timer interval
  React.useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format timer
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remSecs.toString().padStart(2, "0")}`;
  };

  // Initialize Speech Recognition in browser
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const windowWithSpeech = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      };

      const SpeechRecognitionClass =
        windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;

      if (!SpeechRecognitionClass) {
        setSpeechSupported(false);
      } else {
        const recognition = new SpeechRecognitionClass();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang =
          interview.interview_language === "hi"
            ? "hi-IN"
            : interview.interview_language === "hinglish"
            ? "hi-IN"
            : "en-IN";

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          let interimText = "";
          for (let i = 0; i < event.results.length; i++) {
            const item = event.results[i];
            if (item && item[0]) {
              interimText += item[0].transcript + " ";
            }
          }
          if (interimText.trim().length > 0) {
            setAnswerText(interimText.trim());
            setAnswerSource("voice_transcript");
            setInterviewerState("TRANSCRIBING");
          }
        };

        recognition.onerror = (err: { error: string }) => {
          console.warn("Speech recognition notice:", err.error);
          setIsListening(false);
          setInterviewerState("IDLE");
          if (err.error === "not-allowed" || err.error === "permission-denied") {
            setError("Microphone access was denied. You can continue by typing your response below.");
            setActiveMode("text");
          } else if (err.error === "no-speech") {
            setError("No speech was detected. Click Start Speaking again or type your answer.");
          } else if (err.error === "audio-capture") {
            setError("Microphone hardware was not detected. Please verify your audio input device.");
          } else if (err.error === "network") {
            setError("Speech recognition service encountered a network error. You may continue in text mode.");
          }
        };

        recognition.onend = () => {
          setIsListening(false);
          if (interviewerState === "LISTENING" || interviewerState === "TRANSCRIBING") {
            setInterviewerState("IDLE");
          }
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [interview.interview_language]);

  // Speech Synthesis helper
  const speakText = React.useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;

      window.speechSynthesis.cancel();
      setTtsPaused(false);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.lang =
        interview.interview_language === "hi"
          ? "hi-IN"
          : interview.interview_language === "hinglish"
          ? "hi-IN"
          : "en-IN";

      utterance.onstart = () => {
        setIsSpeaking(true);
        setInterviewerState("SPEAKING");
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setTtsPaused(false);
        setInterviewerState(
          currentQuestion?.question_type === "follow_up" ? "FOLLOW_UP" : "IDLE"
        );
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        setTtsPaused(false);
        setInterviewerState("IDLE");
      };

      utteranceRef.current = utterance;
      try {
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.warn("Speech synthesis blocked or not allowed:", e);
      }
    },
    [interview.interview_language, currentQuestion?.question_type]
  );

  // Auto-speak question on new question when in Voice mode (where browser policy permits)
  React.useEffect(() => {
    if (activeMode !== "voice" || !currentQuestion?.question_text) {
      return;
    }
    const timer = setTimeout(() => {
      speakText(currentQuestion.question_text);
    }, 350);
    return () => clearTimeout(timer);
  }, [currentQuestion?.id, activeMode, speakText]);

  // Read / Stop audio playback
  const handleToggleSpeakQuestion = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setError("Speech synthesis is not supported in this browser.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setTtsPaused(false);
      setInterviewerState("IDLE");
    } else if (currentQuestion?.question_text) {
      speakText(currentQuestion.question_text);
    }
  };

  // Pause / Resume TTS
  const handlePauseResumeTTS = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    if (ttsPaused) {
      window.speechSynthesis.resume();
      setTtsPaused(false);
      setIsSpeaking(true);
      setInterviewerState("SPEAKING");
    } else if (isSpeaking) {
      window.speechSynthesis.pause();
      setTtsPaused(true);
    }
  };

  // Toggle Voice Input (Start / Stop Microphone)
  const handleToggleVoiceInput = () => {
    if (!speechSupported || !recognitionRef.current) {
      setError("Speech recognition is not supported in this browser. Please type your answer.");
      setActiveMode("text");
      return;
    }

    // If AI is speaking, cancel TTS first
    if (isSpeaking && typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
      setInterviewerState("IDLE");
    } else {
      setError(null);
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setInterviewerState("LISTENING");
      } catch (err: unknown) {
        console.warn("Voice recognition start error:", err);
      }
    }
  };

  // Clear Transcript
  const handleClearTranscript = () => {
    setAnswerText("");
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
      setInterviewerState("IDLE");
    }
  };

  // Switch Language Mid-Session
  const handleSwitchLanguage = async (newLang: InterviewLanguage) => {
    if (newLang === interview.interview_language) return;

    setIsSwitchingLang(true);
    setError(null);

    const res = await switchInterviewLanguageAction({
      interviewId: interview.id,
      newLanguage: newLang,
    });

    setIsSwitchingLang(false);

    if (res.success) {
      setInterview((prev) => ({ ...prev, interview_language: newLang }));
    } else {
      setError(res.error || "Failed to switch language");
    }
  };

  // Submit Answer
  const handleSubmitAnswer = async () => {
    if (!currentQuestion) return;

    if (answerText.trim().length < 5) {
      setError("Please provide a substantive response (at least 5 characters).");
      return;
    }

    // Stop listening & speaking
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
    }

    if (isSpeaking && typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    setIsSubmitting(true);
    setInterviewerState("EVALUATING");
    setError(null);

    const res = await submitInterviewAnswerAction({
      interviewId: interview.id,
      questionId: currentQuestion.id,
      answerText: answerText.trim(),
      answerSource,
    });

    setIsSubmitting(false);

    if (res.success) {
      if (res.evaluation) {
        setLastEval(res.evaluation);
        setShowEvaluationBanner(true);
      }

      if (res.isComplete) {
        setInterviewerState("COMPLETED");
        router.push(`/dashboard/student/interview/${interview.id}/report`);
      } else if (res.nextQuestion) {
        setQuestions((prev) => [...prev, res.nextQuestion!]);
        setAnswerText("");
        setIsEditingTranscript(false);
        setAnswerSource(activeMode === "voice" ? "voice_transcript" : "text");

        if (res.nextQuestion.question_type === "follow_up") {
          setInterviewerState("FOLLOW_UP");
        } else {
          setInterviewerState("IDLE");
        }
      }
    } else {
      setInterviewerState("ERROR");
      setError(res.error || "Failed to evaluate response. Your progress is preserved. Please try submitting again.");
    }
  };

  const roleTitle = interview.career_roles?.name || "AYUSH Career Interview";
  const skillName = (currentQuestion as unknown as { skills?: Skill })?.skills?.name || "Clinical Competency";

  if (!currentQuestion) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-4">
        <AlertCircle className="h-8 w-8 text-amber-600 mx-auto" />
        <h3 className="text-base font-bold text-stone-900">
          No Active Question Found
        </h3>
        <p className="text-xs text-stone-500">
          This interview may have already completed or requires reinitialization.
        </p>
        <Link href="/dashboard/student/interview">
          <Button size="sm" variant="outline" className="text-xs rounded-xl">
            Return to Interviews
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Header Bar: Career Role, Live Status, Timer, Language & Mode Controls */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-extrabold text-[#0E382B] text-sm md:text-base">
              {roleTitle}
            </span>
            <Badge className="bg-emerald-100 text-[#0E382B] border-emerald-300 text-[10px] font-bold uppercase tracking-wider">
              Question {currentQuestion.question_number} of 6–10
            </Badge>
            <Badge variant="outline" className="text-[10px] capitalize border-stone-300 text-stone-600">
              {currentQuestion.category} • {currentQuestion.difficulty}
            </Badge>
            {currentQuestion.question_type === "follow_up" && (
              <Badge className="bg-amber-500 text-white text-[10px] font-bold animate-pulse">
                Targeted Follow-Up
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3 text-[11px] text-stone-500">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              Live AI Interview Simulation
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 font-mono">
              <Timer className="h-3 w-3 text-stone-400" /> {formatTime(secondsElapsed)}
            </span>
            <span>•</span>
            <span className="text-[10px] bg-stone-100 px-2 py-0.5 rounded text-stone-600">
              Advisory Role-Readiness
            </span>
          </div>
        </div>

        {/* Right Controls: Mode Toggle & Language Selection */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Mode Switcher (Voice / Text) */}
          <div className="flex items-center rounded-xl bg-stone-100 p-1 border border-stone-200 text-xs">
            <button
              type="button"
              onClick={() => {
                setActiveMode("voice");
                setAnswerSource("voice_transcript");
              }}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                activeMode === "voice"
                  ? "bg-white text-[#0E382B] shadow-xs"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              <Mic className="h-3.5 w-3.5 text-[#B85D38]" /> Voice Mode
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveMode("text");
                setAnswerSource("text");
                if (isListening && recognitionRef.current) {
                  try {
                    recognitionRef.current.stop();
                  } catch {}
                  setIsListening(false);
                }
              }}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                activeMode === "text"
                  ? "bg-white text-[#0E382B] shadow-xs"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" /> Text Mode
            </button>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center gap-1.5 text-xs">
            <Languages className="h-3.5 w-3.5 text-[#0E382B]" />
            <select
              value={interview.interview_language}
              disabled={isSwitchingLang || isSubmitting}
              onChange={(e) => handleSwitchLanguage(e.target.value as InterviewLanguage)}
              className="px-2.5 py-1 text-xs rounded-xl border border-stone-200 bg-stone-50 font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#0E382B]"
            >
              <option value="en">English (en-IN)</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="hinglish">Hinglish</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. Main Stage Grid: AI Interviewer + Candidate Response (Left) | Trajectory & Signal (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Conversational AI Mock Interviewer */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI INTERVIEWER CARD & AVATAR */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-5">
            {/* Interviewer State Header */}
            <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
              <div className="flex items-center gap-3">
                {/* Animated Avatar */}
                <div
                  className={`h-10 w-10 rounded-2xl flex items-center justify-center transition-all ${
                    isSpeaking
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 scale-105 animate-pulse"
                      : isListening
                      ? "bg-amber-600 text-white shadow-lg shadow-amber-500/20 scale-105"
                      : isSubmitting
                      ? "bg-blue-600 text-white animate-spin"
                      : "bg-[#0E382B]/10 text-[#0E382B]"
                  }`}
                >
                  {isSubmitting ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : isSpeaking ? (
                    <Volume2 className="h-5 w-5 animate-bounce" />
                  ) : isListening ? (
                    <Mic className="h-5 w-5" />
                  ) : (
                    <BrainCircuit className="h-5 w-5" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-stone-900 text-sm">
                      AYUSH AI Mock Interviewer
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        isSpeaking
                          ? "bg-emerald-100 text-emerald-800"
                          : isListening
                          ? "bg-amber-100 text-amber-800 animate-pulse"
                          : isSubmitting
                          ? "bg-blue-100 text-blue-800"
                          : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {isSpeaking
                        ? "Speaking..."
                        : isListening
                        ? "Listening to You..."
                        : isSubmitting
                        ? "Analyzing Response..."
                        : interviewerState === "FOLLOW_UP"
                        ? "Follow-Up Probing"
                        : "Ready for Response"}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-400">
                    Evaluating: <span className="font-semibold text-stone-600">{skillName}</span>
                  </p>
                </div>
              </div>

              {/* TTS Audio Controls */}
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleToggleSpeakQuestion}
                  className="text-xs h-8 rounded-xl font-bold border-stone-200 text-stone-700 hover:text-[#0E382B]"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5 mr-1 text-red-500" /> Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 mr-1 text-emerald-600" /> Read Aloud
                    </>
                  )}
                </Button>

                {isSpeaking && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handlePauseResumeTTS}
                    className="text-xs h-8 rounded-xl text-stone-500"
                  >
                    {ttsPaused ? <Play className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
                  </Button>
                )}
              </div>
            </div>

            {/* Follow-up Callout Banner if applicable */}
            {currentQuestion.question_type === "follow_up" && (
              <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                <Lightbulb className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold">Targeted Follow-Up Probing</span>
                  <p className="text-[11px] text-amber-800">
                    The AI detected an opportunity for deeper elaboration in your previous response. Address the specific scenario or documentation aspects below.
                  </p>
                </div>
              </div>
            )}

            {/* Question Text Box */}
            <div className="rounded-2xl bg-[#FAF7F0] p-5 border border-stone-200/70 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-stone-400 font-bold uppercase tracking-wider">
                <span>Interviewer Question</span>
                <span>Question #{currentQuestion.question_number}</span>
              </div>
              <p className="text-sm md:text-base font-semibold text-stone-900 leading-relaxed">
                {currentQuestion.question_text}
              </p>
              {currentQuestion.purpose && (
                <p className="text-[11px] text-stone-500 italic pt-1 border-t border-stone-200/40">
                  Assessment Focus: {currentQuestion.purpose}
                </p>
              )}
            </div>
          </div>

          {/* CANDIDATE RESPONSE STAGE */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <span className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                {activeMode === "voice" ? <Mic className="h-4 w-4 text-[#B85D38]" /> : <MessageSquare className="h-4 w-4 text-[#0E382B]" />}
                Your Response {activeMode === "voice" ? "(Voice Transcript Review)" : "(Text Input)"}
              </span>

              {/* Controls: Edit / Clear */}
              <div className="flex items-center gap-2">
                {activeMode === "voice" && answerText.length > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditingTranscript((prev) => !prev)}
                    className="text-xs h-7 text-stone-600 hover:text-[#0E382B] font-bold"
                  >
                    <Edit3 className="h-3 w-3 mr-1" />
                    {isEditingTranscript ? "Done Editing" : "Edit Transcript"}
                  </Button>
                )}
                {answerText.length > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handleClearTranscript}
                    disabled={isSubmitting}
                    className="text-xs h-7 text-stone-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3 w-3 mr-1" /> Clear
                  </Button>
                )}
              </div>
            </div>

            {/* Voice Mode: Live Waveform & Microphone Controls */}
            {activeMode === "voice" && (
              <div className="space-y-4">
                {/* Microphone Big Action Bar */}
                <div className="rounded-2xl bg-[#FAF7F0] p-4 border border-stone-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <Button
                      type="button"
                      size="lg"
                      onClick={handleToggleVoiceInput}
                      disabled={isSubmitting || !speechSupported}
                      className={`h-12 px-6 rounded-2xl font-extrabold text-xs transition-all shadow-md ${
                        isListening
                          ? "bg-red-600 hover:bg-red-700 text-white animate-pulse shadow-red-500/20"
                          : "bg-[#0E382B] hover:bg-[#184F3E] text-white shadow-emerald-950/20"
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="h-4 w-4 mr-2 text-white animate-bounce" /> Stop Speaking
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 mr-2 text-[#E6C687]" /> Start Speaking (Click to Talk)
                        </>
                      )}
                    </Button>

                    {/* Animated Waveform Visualizer */}
                    {isListening && (
                      <div className="flex items-center gap-1 h-6 px-2">
                        <span className="w-1 bg-red-500 rounded-full h-3 animate-pulse" />
                        <span className="w-1 bg-red-500 rounded-full h-5 animate-pulse" style={{ animationDelay: "150ms" }} />
                        <span className="w-1 bg-red-500 rounded-full h-2 animate-pulse" style={{ animationDelay: "300ms" }} />
                        <span className="w-1 bg-red-500 rounded-full h-6 animate-pulse" style={{ animationDelay: "450ms" }} />
                        <span className="w-1 bg-red-500 rounded-full h-4 animate-pulse" style={{ animationDelay: "600ms" }} />
                        <span className="text-[11px] font-bold text-red-600 ml-1">Listening...</span>
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-stone-500 text-center sm:text-right">
                    Speech is transcribed live. You can edit any clinical terminology before submitting.
                  </p>
                </div>

                {/* Live Recognized Transcript Display / Editor */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                    Recognized Transcript
                  </label>
                  {isEditingTranscript ? (
                    <textarea
                      value={answerText}
                      onChange={(e) => {
                        setAnswerText(e.target.value);
                        setAnswerSource("voice_transcript");
                      }}
                      rows={5}
                      className="w-full rounded-2xl border border-stone-300 bg-white p-3.5 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#0E382B] leading-relaxed font-sans"
                      placeholder="Edit your speech transcript here..."
                    />
                  ) : (
                    <div
                      onClick={() => setIsEditingTranscript(true)}
                      className={`w-full min-h-[100px] rounded-2xl p-4 text-xs leading-relaxed transition-all cursor-text border ${
                        answerText.length > 0
                          ? "bg-white border-stone-200 text-stone-900"
                          : "bg-stone-50/70 border-dashed border-stone-300 text-stone-400"
                      }`}
                    >
                      {answerText.length > 0 ? (
                        <span>{answerText}</span>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-4 space-y-1 text-center">
                          <Mic className="h-5 w-5 text-stone-400" />
                          <span className="font-semibold text-stone-500">
                            Click &ldquo;Start Speaking&rdquo; above to dictate your response.
                          </span>
                          <span className="text-[10px] text-stone-400">
                            Or click here to type directly.
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Text Mode Input Box */}
            {activeMode === "text" && (
              <textarea
                value={answerText}
                onChange={(e) => {
                  setAnswerText(e.target.value);
                  setAnswerSource("text");
                }}
                rows={6}
                disabled={isSubmitting}
                placeholder={
                  interview.interview_language === "hi"
                    ? "अपना विस्तृत उत्तर यहाँ टाइप करें..."
                    : interview.interview_language === "hinglish"
                    ? "Apna detailed clinical reasoning yahan type karein..."
                    : "Type your detailed clinical rationale, protocol adherence, and reasoning here..."
                }
                className="w-full rounded-2xl border border-stone-200 bg-[#FAF7F0]/60 p-4 text-xs leading-relaxed text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B]"
              />
            )}

            {/* Action Bar & Submit */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="text-[11px] text-stone-500">
                {answerText.trim().length > 0 ? (
                  <span className="font-medium text-emerald-700 flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" /> {answerText.trim().length} characters recorded
                  </span>
                ) : (
                  <span>Provide substantive reasoning before submitting.</span>
                )}
              </div>

              <Button
                type="button"
                size="sm"
                onClick={handleSubmitAnswer}
                disabled={isSubmitting || answerText.trim().length < 5}
                className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-extrabold px-6 h-9 rounded-xl shadow-xs disabled:opacity-40"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin text-[#E6C687]" />
                    Evaluating Response...
                  </>
                ) : (
                  <>
                    Submit Answer <Send className="h-3.5 w-3.5 ml-1.5 text-[#E6C687]" />
                  </>
                )}
              </Button>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="rounded-xl bg-red-50 p-3.5 text-xs text-red-700 flex items-start justify-between gap-2 border border-red-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSubmitAnswer}
                  disabled={isSubmitting}
                  className="text-xs h-6 px-2 shrink-0 border-red-300 text-red-800 hover:bg-red-100 rounded-lg"
                >
                  Retry Submit
                </Button>
              </div>
            )}
          </div>

          {/* LIVE AI EVALUATION FEEDBACK CARD */}
          {lastEval && showEvaluationBanner && (
            <div className="rounded-2xl border-2 border-emerald-500/40 bg-emerald-50/50 p-6 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center justify-between border-b border-emerald-200 pb-3">
                <span className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  AI Evaluation Feedback — Response Score: {lastEval.skill_signal}/100
                </span>
                <Badge className="bg-[#0E382B] text-white text-[10px] font-bold">
                  Signal {lastEval.skill_signal}%
                </Badge>
              </div>

              {/* 5-Dimensional Metric Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs">
                  <span className="text-[10px] text-stone-500 uppercase block font-semibold">Relevance</span>
                  <span className="text-sm font-extrabold text-emerald-800">{lastEval.relevance}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs">
                  <span className="text-[10px] text-stone-500 uppercase block font-semibold">Correctness</span>
                  <span className="text-sm font-extrabold text-emerald-800">{lastEval.correctness}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs">
                  <span className="text-[10px] text-stone-500 uppercase block font-semibold">Reasoning</span>
                  <span className="text-sm font-extrabold text-emerald-800">{lastEval.reasoning}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs">
                  <span className="text-[10px] text-stone-500 uppercase block font-semibold">Clarity</span>
                  <span className="text-sm font-extrabold text-emerald-800">{lastEval.clarity}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-stone-500 uppercase block font-semibold">Completeness</span>
                  <span className="text-sm font-extrabold text-emerald-800">{lastEval.completeness}%</span>
                </div>
              </div>

              {/* Strengths & Gaps */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                {lastEval.strengths && lastEval.strengths.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-white border border-emerald-100 space-y-1.5">
                    <span className="font-extrabold text-emerald-900 text-[11px] flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Key Strengths
                    </span>
                    <ul className="space-y-1 text-[11px] text-stone-700 list-disc list-inside">
                      {lastEval.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {lastEval.gaps && lastEval.gaps.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-white border border-amber-200/80 space-y-1.5">
                    <span className="font-extrabold text-amber-900 text-[11px] flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5 text-amber-600" /> Identified Growth Gaps
                    </span>
                    <ul className="space-y-1 text-[11px] text-stone-700 list-disc list-inside">
                      {lastEval.gaps.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Follow-up Note */}
              {lastEval.should_follow_up && lastEval.follow_up_reason && (
                <div className="rounded-xl bg-amber-100/70 p-3 border border-amber-300 text-[11px] text-amber-900 flex items-start gap-2">
                  <HelpCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Targeted Follow-Up Decision: </span>
                    {lastEval.follow_up_reason}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Sidebar (Progress, Competency Target, Advisory Notice) */}
        <div className="space-y-6">
          {/* Interview Progress Card */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-4">
            <h4 className="text-xs font-extrabold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5 text-emerald-600" />
              Interview Trajectory
            </h4>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[11px] text-stone-500">
                <span>Progress</span>
                <span className="font-bold">{questions.length} / ~8 Questions</span>
              </div>
              <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0E382B] transition-all duration-500"
                  style={{ width: `${Math.min(100, (questions.length / 8) * 100)}%` }}
                />
              </div>
            </div>

            {/* Current Target Competency */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-stone-200/60 space-y-1.5 text-xs">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                Current Competency
              </span>
              <span className="font-extrabold text-[#0E382B] block text-xs">
                {skillName}
              </span>
              <div className="flex items-center gap-2 pt-1">
                <Badge variant="secondary" className="text-[10px] capitalize">
                  {currentQuestion.category}
                </Badge>
                <Badge variant="outline" className="text-[10px] capitalize border-stone-300">
                  {currentQuestion.difficulty}
                </Badge>
              </div>
            </div>

            <p className="text-[11px] text-stone-400">
              Questions adapt based on your demonstrated reasoning depth, protocol accuracy, and identified gaps.
            </p>
          </div>

          {/* Privacy, Audio & Educational Safety Notice */}
          <div className="rounded-2xl border border-stone-200 bg-[#FAF7F0] p-5 text-[11px] text-stone-500 space-y-2.5">
            <span className="font-bold text-stone-800 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-[#0E382B]" />
              Privacy & Educational Boundary
            </span>
            <p className="leading-relaxed">
              • <strong>Audio Privacy:</strong> Voice recognition runs locally in your browser. Raw audio is never stored or uploaded to external servers.
            </p>
            <p className="leading-relaxed">
              • <strong>Language Neutrality:</strong> Answers in English, Hindi, or Hinglish are evaluated purely on clinical reasoning and domain substance.
            </p>
            <p className="leading-relaxed">
              • <strong>Advisory Simulation:</strong> This interview generates practice evidence and advisory reports. It does not certify clinical practice or modify government medical licensure.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


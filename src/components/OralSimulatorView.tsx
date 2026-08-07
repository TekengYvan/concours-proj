import React, { useState, useEffect, useRef } from 'react';
import { MOCK_QUESTIONS } from '../data/mockData';
import { AnalysisMeters, OralQuestion } from '../types';

interface OralSimulatorViewProps {
  concourseTitle?: string;
  onFinishSimulation?: () => void;
}

export const OralSimulatorView: React.FC<OralSimulatorViewProps> = ({
  concourseTitle = 'ENAM Cycle A',
  onFinishSimulation,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(1); // Default question 2 (index 1) to match screenshot!
  const currentQuestion: OralQuestion = MOCK_QUESTIONS[currentQuestionIndex] || MOCK_QUESTIONS[0];

  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [questionTimeSeconds, setQuestionTimeSeconds] = useState(105); // 01:45 matching screenshot!
  const [notes, setNotes] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Analysis state
  const [meters, setMeters] = useState<AnalysisMeters>({
    clarity: 85,
    relevance: 72,
    posture: 60,
    coachTip: 'Essayez de maintenir le contact visuel avec la caméra et ralentissez légèrement votre débit.',
    juryFeedback: 'Excellente introduction, continuez de bien structurer vos idées.',
  });

  // Transcript state matching screenshot
  const [transcript, setTranscript] = useState(
    "...et c'est pourquoi je pense que mes compétences en gestion de projet agile correspondent parfaitement aux exigences de ce master."
  );

  // Webcam Ref
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [streamGranted, setStreamGranted] = useState(false);

  // Camera initialization
  useEffect(() => {
    let mediaStream: MediaStream | null = null;
    if (isCameraOn) {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: true })
        .then((stream) => {
          mediaStream = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setStreamGranted(true);
        })
        .catch((err) => {
          console.warn('Camera/Mic permission not granted or available, using video preview simulation.', err);
          setStreamGranted(false);
        });
    } else {
      setStreamGranted(false);
    }

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isCameraOn]);

  // Question Timer Interval
  useEffect(() => {
    const timer = setInterval(() => {
      setQuestionTimeSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format Timer M:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Evaluate Answer via Backend Gemini Route
  const handleEvaluateWithAI = async () => {
    setIsEvaluating(true);
    try {
      const res = await fetch('/api/gemini/jury-eval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          concourse: concourseTitle,
          question: currentQuestion.text,
          transcript,
          duration: formatTime(questionTimeSeconds),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMeters({
          clarity: data.clarityScore || 85,
          relevance: data.relevanceScore || 72,
          posture: data.postureScore || 65,
          coachTip: data.coachTip || 'Gardez une posture stable et appuyez votre argumentation avec des exemples du service public.',
          juryFeedback: data.juryFeedback || 'Prestation convaincante.',
        });
      }
    } catch (err) {
      console.error('Evaluation error:', err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = async () => {
    await handleEvaluateWithAI();
    if (currentQuestionIndex < MOCK_QUESTIONS.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setQuestionTimeSeconds(0);
      setTranscript(
        "En ce qui concerne les missions de l'administration, il convient de souligner l'importance de la continuité du service public..."
      );
    } else {
      if (onFinishSimulation) {
        onFinishSimulation();
      } else {
        alert("Félicitations ! Vous avez terminé l'ensemble des 5 questions de votre simulation d'oral.");
      }
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col lg:flex-row gap-6 relative">
      {/* Left Column: Main Video Feed & Notes */}
      <div className="flex-1 flex flex-col gap-4 min-w-[60%]">
        {/* Video Container */}
        <div className="relative bg-black rounded-xl overflow-hidden shadow-md flex-1 min-h-[420px] md:min-h-[480px] border border-[#c4c6cf] flex flex-col">
          {/* Main Candidate View */}
          <div className="absolute inset-0 z-0 bg-slate-900">
            {isCameraOn && streamGranted ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                className="w-full h-full object-cover opacity-85 mix-blend-luminosity"
                alt="Professional candidate in home office"
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80"
              />
            )}
            {/* Gradient overlay for text readability at bottom */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent pointer-events-none"></div>
          </div>

          {/* Top Indicators: REC badge */}
          <div className="absolute top-4 left-4 z-10 flex gap-2">
            <div className="bg-[#E53E3E]/90 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 backdrop-blur-sm shadow-sm">
              <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
              REC
            </div>
          </div>

          {/* Virtual Jury / AI Avatar (PIP) */}
          <div className="absolute top-4 right-4 z-10 w-32 h-40 md:w-48 md:h-60 bg-white rounded-lg border-2 border-[#002045] shadow-lg overflow-hidden flex flex-col">
            <div className="bg-[#f1f4f6] text-xs font-semibold py-1.5 px-2 text-center text-[#43474e] border-b border-[#c4c6cf] flex items-center justify-center gap-1.5">
              <span className="material-symbols-outlined text-[15px] text-[#002045]">
                smart_toy
              </span>
              Jury IA
            </div>
            <div className="flex-1 relative bg-[#e0e3e5] flex flex-col items-center justify-center">
              <span className="material-symbols-outlined text-5xl md:text-6xl text-[#002045]/30">
                psychology
              </span>
              <span className="text-[10px] font-bold text-[#002045]/60 uppercase tracking-widest mt-1">
                Écoute active
              </span>
              {/* Audio spectrum animated bars */}
              <div className="absolute bottom-3 flex gap-1 items-end h-5">
                <div className="w-1 bg-[#2B6CB0] rounded-t h-2 animate-[bounce_1s_infinite_100ms]"></div>
                <div className="w-1 bg-[#2B6CB0] rounded-t h-4 animate-[bounce_1s_infinite_300ms]"></div>
                <div className="w-1 bg-[#2B6CB0] rounded-t h-3 animate-[bounce_1s_infinite_200ms]"></div>
                <div className="w-1 bg-[#2B6CB0] rounded-t h-5 animate-[bounce_1s_infinite_400ms]"></div>
              </div>
            </div>
          </div>

          {/* Live Subtitle / Captioning Area */}
          <div className="mt-auto z-10 p-4 md:p-6 pb-20 md:pb-24 w-full">
            <div className="bg-black/50 backdrop-blur-md rounded-lg p-3.5 border border-white/10 shadow-sm max-w-3xl mx-auto">
              <p className="text-white text-sm md:text-base leading-relaxed">
                {transcript.includes('agile') ? (
                  <>
                    <span className="opacity-60">
                      ...et c'est pourquoi je pense que mes compétences en{' '}
                    </span>
                    <span className="font-semibold text-white bg-[#002045]/60 px-1 rounded">
                      gestion de projet agile
                    </span>{' '}
                    correspondent parfaitement aux exigences de ce master.
                  </>
                ) : (
                  <span className="font-medium text-white">{transcript}</span>
                )}
              </p>
            </div>
          </div>

          {/* Media Controls Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-lg border-t border-[#c4c6cf] flex items-center justify-between px-4 md:px-8 z-20">
            {/* Mic and Video Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMicOn(!isMicOn)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isMicOn
                    ? 'bg-[#e5e9eb] hover:bg-[#e0e3e5] text-[#181c1e]'
                    : 'bg-[#ffdad6] text-[#93000a]'
                }`}
                title={isMicOn ? 'Désactiver le microphone' : 'Activer le microphone'}
              >
                <span className="material-symbols-outlined">
                  {isMicOn ? 'mic' : 'mic_off'}
                </span>
              </button>
              <button
                onClick={() => setIsCameraOn(!isCameraOn)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isCameraOn
                    ? 'bg-[#e5e9eb] hover:bg-[#e0e3e5] text-[#181c1e]'
                    : 'bg-[#ffdad6] text-[#93000a]'
                }`}
                title={isCameraOn ? 'Désactiver la caméra' : 'Activer la caméra'}
              >
                <span className="material-symbols-outlined">
                  {isCameraOn ? 'videocam' : 'videocam_off'}
                </span>
              </button>
            </div>

            {/* Question Time */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-semibold text-[#43474e] uppercase tracking-wide">
                Question Time
              </span>
              <span className="text-xl font-bold text-[#002045] tracking-tight">
                {formatTime(questionTimeSeconds)}
              </span>
            </div>

            {/* Next Button */}
            <div>
              <button
                onClick={handleNextQuestion}
                disabled={isEvaluating}
                className="bg-[#002045] hover:bg-[#1a365d] text-white px-6 py-2 rounded-full font-bold text-sm transition-all shadow-sm flex items-center gap-2 active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {isEvaluating ? 'Évaluation...' : 'Suivant'}
                <span className="material-symbols-outlined text-sm">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section: Quick Notes */}
        <div className="bg-white rounded-xl shadow-sm border border-[#c4c6cf] p-4 flex gap-4 h-32">
          <div className="flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xs font-semibold text-[#43474e] uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">edit_note</span>
                Notes Rapides (Brouillon)
              </h3>
              <span className="text-xs text-[#74777f]">Privé</span>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="flex-1 w-full resize-none border-0 bg-[#f1f4f6] rounded-lg p-3 text-sm focus:ring-1 focus:ring-[#002045] focus:bg-white transition-colors outline-none text-[#181c1e]"
              placeholder="Notez vos idées clés ici..."
            ></textarea>
          </div>
        </div>
      </div>

      {/* Right Column: Insights & Question Cards */}
      <div className="w-full lg:w-80 xl:w-96 flex flex-col gap-4">
        {/* Progress Card */}
        <div className="bg-white rounded-xl shadow-[0px_4px_12px_rgba(26,54,93,0.05)] border border-[#c4c6cf] p-4">
          <div className="flex justify-between items-end mb-2">
            <span className="text-xl font-bold text-[#002045]">
              Question {currentQuestion.number}
            </span>
            <span className="text-sm font-medium text-[#43474e]">
              sur {currentQuestion.total}
            </span>
          </div>
          <div className="w-full bg-[#e5e9eb] h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#2B6CB0] h-full rounded-full transition-all duration-500"
              style={{
                width: `${(currentQuestion.number / currentQuestion.total) * 100}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Current Question Card */}
        <div className="bg-[#002045] rounded-xl shadow-md p-5 text-white relative overflow-hidden group">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
          <h3 className="text-xs font-semibold text-white/70 uppercase tracking-widest mb-3 flex items-center gap-2 relative z-10">
            <span className="material-symbols-outlined text-[16px]">
              record_voice_over
            </span>
            En cours
          </h3>
          <p className="text-lg md:text-xl font-medium leading-snug relative z-10">
            "{currentQuestion.text}"
          </p>
        </div>

        {/* Real-time Analysis Card */}
        <div className="bg-white rounded-xl shadow-[0px_4px_12px_rgba(26,54,93,0.05)] border border-[#c4c6cf] p-5 flex-1 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-[#181c1e] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#002045]">
                insights
              </span>
              Analyse en Direct
            </h3>
            <button
              onClick={handleEvaluateWithAI}
              className="text-xs text-[#2B6CB0] hover:underline font-semibold flex items-center gap-1"
              title="Recalculer avec l'IA"
            >
              <span className="material-symbols-outlined text-xs">refresh</span>
              Évaluer
            </button>
          </div>

          <div className="space-y-5 flex-1">
            {/* Meter 1: Clarté de la voix */}
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-[#43474e]">Clarté de la voix</span>
                <span className="text-[#38A169] font-bold">{meters.clarity}%</span>
              </div>
              <div className="w-full bg-[#e5e9eb] h-1.5 rounded-full overflow-hidden flex">
                <div
                  className="bg-[#38A169] h-full rounded-full transition-all duration-500"
                  style={{ width: `${meters.clarity}%` }}
                ></div>
              </div>
            </div>

            {/* Meter 2: Pertinence du contenu */}
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-[#43474e]">Pertinence du contenu</span>
                <span className="text-[#2B6CB0] font-bold">{meters.relevance}%</span>
              </div>
              <div className="w-full bg-[#e5e9eb] h-1.5 rounded-full overflow-hidden flex">
                <div
                  className="bg-[#2B6CB0] h-full rounded-full transition-all duration-500"
                  style={{ width: `${meters.relevance}%` }}
                ></div>
              </div>
            </div>

            {/* Meter 3: Posture & Regard */}
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-[#43474e]">Posture & Regard</span>
                <span className="text-[#DD6B20] font-bold">{meters.posture}%</span>
              </div>
              <div className="w-full bg-[#e5e9eb] h-1.5 rounded-full overflow-hidden flex">
                <div
                  className="bg-[#DD6B20] h-full rounded-full transition-all duration-500"
                  style={{ width: `${meters.posture}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* AI Coach Hints Box */}
          <div className="mt-6 bg-[#f1f4f6] border border-[#c4c6cf]/50 rounded-lg p-3.5 flex gap-3 items-start relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#d8e3fa]"></div>
            <span className="material-symbols-outlined text-[#2d476f] mt-0.5">
              lightbulb
            </span>
            <div>
              <span className="block text-xs font-bold text-[#2d476f] uppercase mb-1">
                Coach IA
              </span>
              <p className="text-xs md:text-sm text-[#43474e] leading-relaxed">
                {meters.coachTip}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

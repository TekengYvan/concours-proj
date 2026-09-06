import React, { useState, useEffect, useRef } from 'react';
import { AnalysisMeters, OralQuestion } from '../types';
import { ConcourseSelector } from './ConcourseSelector';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  ArrowRight,
  Lightbulb,
  Brain,
  RefreshCw,
  Sparkles,
  NotebookPen,
  BarChart3
} from 'lucide-react';
import { createActivity, evalOralJury, fetchContent } from '../services/api';
import { mapOralBank } from '../services/mappers';
import { EmptyState, ErrorState, LoadingState } from './DataState';
import { useSpeechTranscription } from '../hooks/useSpeechTranscription';

interface OralSimulatorViewProps {
  concourseTitle?: string;
  activeConcourseId?: string;
  enrolledConcoursIds?: string[];
  onConcourseChange?: (concourseId: string) => void;
  onFinishSimulation?: () => void;
}

export const OralSimulatorView: React.FC<OralSimulatorViewProps> = ({
  concourseTitle = '',
  activeConcourseId = '',
  enrolledConcoursIds = [],
  onConcourseChange,
  onFinishSimulation,
}) => {
  const [questions, setQuestions] = useState<OralQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true); setError('');
    fetchContent('oral_bank', activeConcourseId).then((items) => {
      setQuestions(items.length ? mapOralBank(items[0]) : []);
      setCurrentQuestionIndex(0); setQuestionTimeSeconds(0); setTranscript(''); setFinalEvaluated(false);
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [activeConcourseId]);

  // Reset to first question when concourse changes
  useEffect(() => {
    setCurrentQuestionIndex(0);
    setQuestionTimeSeconds(0);
    setTranscript('');
    setFinalEvaluated(false);
  }, [activeConcourseId]);

  const currentQuestion: OralQuestion | undefined = questions[currentQuestionIndex] || questions[0];

  const [isCameraOn, setIsCameraOn] = useState(true);
  const [questionTimeSeconds, setQuestionTimeSeconds] = useState(0);
  const [notes, setNotes] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [finalEvaluated, setFinalEvaluated] = useState(false);

  const [meters, setMeters] = useState<AnalysisMeters>({
    clarity: 0,
    relevance: 0,
    posture: 0,
    coachTip: '',
    juryFeedback: '',
  });

  const speech = useSpeechTranscription('fr-FR');
  const { transcript, setTranscript } = speech;
  const isMicOn = speech.isListening;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [streamGranted, setStreamGranted] = useState(false);

  useEffect(() => {
    let mediaStream: MediaStream | null = null;
    if (isCameraOn) {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: false })
        .then((stream) => {
          mediaStream = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setStreamGranted(true);
        })
        .catch((err) => {
          console.warn('Camera/Mic permission not granted.', err);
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

  useEffect(() => {
    const timer = setInterval(() => {
      setQuestionTimeSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleEvaluateWithAI = async () => {
    if (!currentQuestion || !transcript.trim()) {
      setError('Enregistrez ou saisissez une réponse avant de demander une évaluation.');
      return false;
    }
    setIsEvaluating(true);
    speech.stop();
    setError('');
    try {
      const data = await evalOralJury({
          concourse: concourseTitle,
          question: currentQuestion.text,
          transcript,
          duration: formatTime(questionTimeSeconds),
      });
      const nextMeters = { clarity: Number(data.clarityScore || 0), relevance: Number(data.relevanceScore || 0), posture: Number(data.structureScore ?? data.postureScore ?? 0), coachTip: data.coachTip || '', juryFeedback: data.juryFeedback || '' };
      setMeters(nextMeters);
      const average = Math.round((nextMeters.clarity + nextMeters.relevance + nextMeters.posture) / 3);
      await createActivity({ activityType: 'oral', title: currentQuestion.text, concourseId: activeConcourseId, score: average, total: 100, durationSeconds: questionTimeSeconds, details: { transcript, evaluation: data } });
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Évaluation indisponible.');
      return false;
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = async () => {
    if (finalEvaluated) {
      onFinishSimulation?.();
      return;
    }
    const evaluated = await handleEvaluateWithAI();
    if (!evaluated) return;
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setQuestionTimeSeconds(0);
      setTranscript('');
    } else {
      setFinalEvaluated(true);
    }
  };

  if (loading) return <LoadingState label="Chargement des questions d’oral…" />;
  if (error && questions.length === 0) return <ErrorState message={error} />;
  if (!currentQuestion) return <EmptyState title="Aucune question d’oral publiée" description="Aucune banque réelle n’est disponible pour ce concours." />;

return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col gap-4 relative">
      {error && <ErrorState message={error} />}
      {/* Concourse selector for the simulator */}
      {onConcourseChange && (
        <div className="pc-card p-3">
          <ConcourseSelector
            enrolledConcoursIds={enrolledConcoursIds.length ? enrolledConcoursIds : [activeConcourseId]}
            activeConcourseId={activeConcourseId}
            onSelectConcourse={onConcourseChange}
            label="Simulation d'oral pour le concours"
          />
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 flex-1">
      {/* Left Column: Main Video Feed & Notes */}
      <div className="flex-1 flex flex-col gap-4 min-w-[60%]">
        {/* Video Container */}
        <div className="relative bg-slate-900 rounded-2xl overflow-hidden shadow-md flex-1 min-h-[420px] md:min-h-[480px] border border-slate-200 flex flex-col">
          {/* Main Candidate View */}
          <div className="absolute inset-0 z-0">
            {isCameraOn && streamGranted ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full grid place-items-center bg-slate-900 text-slate-400 text-sm">Caméra désactivée ou non autorisée</div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none"></div>
          </div>

          {/* REC badge */}
          <div className="absolute top-4 left-4 z-10 flex gap-2">
            <div className={`${isMicOn ? 'bg-rose-500/90' : 'bg-slate-700/90'} text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 shadow-sm`}>
              <div className={`w-2 h-2 rounded-full bg-white ${isMicOn ? 'animate-pulse' : ''}`}></div>
              {isMicOn ? 'MICRO ACTIF' : 'APERÇU CAMÉRA'}
            </div>
            <div className="bg-emerald-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" /> Oral IA
            </div>
          </div>

          {/* Virtual Jury / AI Avatar */}
          <div className="absolute top-4 right-4 z-10 w-32 h-40 md:w-44 md:h-56 bg-white rounded-lg border-2 border-emerald-600 shadow-lg overflow-hidden flex flex-col">
            <div className="bg-emerald-50 text-xs font-semibold py-1.5 px-2 text-center text-emerald-700 border-b border-emerald-100 flex items-center justify-center gap-1.5">
              <Brain className="w-3.5 h-3.5" /> Jury IA
            </div>
            <div className="flex-1 relative bg-slate-100 flex flex-col items-center justify-center">
              <Brain className="w-12 h-12 md:w-14 md:h-14 text-emerald-600/40" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                {isMicOn ? 'Écoute active' : 'Coach prêt'}
              </span>
              <div className="absolute bottom-3 flex gap-1 items-end h-5">
                <div className="w-1 bg-emerald-500 rounded-t h-2 animate-[bounce_1s_infinite_100ms]"></div>
                <div className="w-1 bg-emerald-500 rounded-t h-4 animate-[bounce_1s_infinite_300ms]"></div>
                <div className="w-1 bg-emerald-500 rounded-t h-3 animate-[bounce_1s_infinite_200ms]"></div>
                <div className="w-1 bg-emerald-500 rounded-t h-5 animate-[bounce_1s_infinite_400ms]"></div>
              </div>
            </div>
          </div>

          {/* Live Subtitle / Captioning */}
          <div className="mt-auto z-10 p-4 md:p-6 pb-20 md:pb-24 w-full">
            <div className="bg-slate-950/50 backdrop-blur-md rounded-lg p-3.5 border border-white/10 shadow-sm max-w-3xl mx-auto">
              <textarea value={transcript} onChange={(event) => setTranscript(event.target.value)} placeholder="La transcription vocale apparaîtra ici. Vous pouvez aussi saisir votre réponse manuellement." className="w-full min-h-20 resize-none bg-transparent text-white placeholder:text-slate-400 text-sm md:text-base leading-relaxed outline-none" />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className={speech.isListening ? 'text-emerald-300 font-bold' : 'text-slate-300'}>
                  {speech.isListening ? 'Micro en écoute — parlez normalement' : speech.supported ? 'Transcription en pause' : 'Saisie clavier disponible'}
                </span>
                {speech.error && <span className="text-amber-300">{speech.error}</span>}
              </div>
            </div>
          </div>

          {/* Media Controls Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-lg border-t border-slate-200 flex items-center justify-between px-4 md:px-8 z-20">
            <div className="flex items-center gap-3">
              <button
                onClick={() => isMicOn ? speech.stop() : speech.start()}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isMicOn ? 'bg-slate-100 hover:bg-slate-200 text-slate-800' : 'bg-rose-100 text-rose-600'}`}
                title={isMicOn ? 'Mettre la transcription en pause' : 'Démarrer la transcription'}
              >
                {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
              <button
                onClick={() => setIsCameraOn(!isCameraOn)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isCameraOn ? 'bg-slate-100 hover:bg-slate-200 text-slate-800' : 'bg-rose-100 text-rose-600'}`}
                title={isCameraOn ? 'Désactiver la caméra' : 'Activer la caméra'}
              >
                {isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Question Time
              </span>
              <span className="text-xl font-bold text-slate-900 tracking-tight">
                {formatTime(questionTimeSeconds)}
              </span>
            </div>

            <div>
              <button
                onClick={handleNextQuestion}
                disabled={isEvaluating}
                className="green-gradient hover:opacity-90 text-white px-6 py-2 rounded-full font-bold text-sm transition-all shadow-sm flex items-center gap-2 active:scale-95 disabled:opacity-50"
              >
                {isEvaluating ? 'Évaluation...' : finalEvaluated ? 'Voir mes résultats' : currentQuestionIndex < questions.length - 1 ? 'Évaluer et continuer' : 'Envoyer au coach IA'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Notes */}
        <div className="pc-card p-4 flex gap-4 h-32">
          <div className="flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <NotebookPen className="w-4 h-4" /> Notes Rapides (Brouillon)
              </h3>
              <span className="text-xs text-slate-400">Privé</span>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="flex-1 w-full resize-none border rounded-lg p-3 text-sm focus:ring-1 focus:ring-emerald-500 focus:bg-white transition-colors outline-none bg-slate-50 border-slate-200 text-slate-800"
              placeholder="Notez vos idées clés ici..."
            ></textarea>
          </div>
        </div>
      </div>

      {/* Right Column: Insights & Question Cards */}
      <div className="w-full lg:w-80 xl:w-96 flex flex-col gap-4">
        {/* Progress Card */}
        <div className="pc-card p-4">
          <div className="flex justify-between items-end mb-2">
            <span className="text-xl font-bold text-slate-900">
              Question {currentQuestion.number}
            </span>
            <span className="text-sm font-medium text-slate-500">
              sur {currentQuestion.total}
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="green-gradient h-full rounded-full transition-all duration-500"
              style={{ width: `${(currentQuestion.number / currentQuestion.total) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Current Question Card */}
        <div className="green-gradient rounded-2xl shadow-md p-5 text-white relative overflow-hidden">
          <h3 className="text-xs font-semibold text-white/80 uppercase tracking-widest mb-3 flex items-center gap-2">
<Mic className="w-4 h-4" /> En cours
          </h3>
          <p className="text-lg md:text-xl font-medium leading-snug">
            "{currentQuestion.text}"
          </p>
        </div>

        {/* Real-time Analysis Card */}
        <div className="pc-card p-5 flex-1 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-600" /> Dernière évaluation
            </h3>
            <button
              onClick={handleEvaluateWithAI}
              className="text-xs text-emerald-600 hover:underline font-semibold flex items-center gap-1"
              title="Recalculer avec l'IA"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Évaluer
            </button>
          </div>

          <div className="space-y-5 flex-1">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-slate-500">Clarté de la transcription</span>
                <span className="text-emerald-600 font-bold">{meters.clarity}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="green-gradient h-full rounded-full transition-all duration-500" style={{ width: `${meters.clarity}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-slate-500">Pertinence du contenu</span>
                <span className="text-blue-600 font-bold">{meters.relevance}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${meters.relevance}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-slate-500">Structure de la réponse</span>
                <span className="text-amber-600 font-bold">{meters.posture}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${meters.posture}%` }}></div>
              </div>
            </div>
          </div>

{/* AI Coach Hints Box */}
<div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-lg p-3.5 flex gap-3 items-start">
            <Lightbulb className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
            <div>
              <span className="block text-xs font-bold text-emerald-700 uppercase mb-1">Coach IA</span>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed">{meters.coachTip || 'Lancez une évaluation pour obtenir un retour.'}</p>
            </div>
          </div>
          {meters.juryFeedback && <p className="mt-3 rounded-xl bg-slate-50 border p-3 text-xs leading-relaxed text-slate-600">{meters.juryFeedback}</p>}
        </div>
      </div>
      </div>
    </div>
  );
};

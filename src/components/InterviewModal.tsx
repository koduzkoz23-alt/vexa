import { useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Check,
  ChevronRight,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {
  createInterviewSession,
  evaluateInterviewAnswer,
  generateInterviewReportHtml,
  type InterviewSession,
} from '../lib/interviewSimulator.ts';
import type { ArtifactDoc } from '../lib/artifactHelpers.ts';

interface InterviewModalProps {
  isOpen: boolean;
  conversationId: string;
  onClose: () => void;
  onCompleteInterview: (artifact: ArtifactDoc, session: InterviewSession) => void;
}

export function InterviewModal({
  isOpen,
  conversationId,
  onClose,
  onCompleteInterview,
}: InterviewModalProps) {
  const [roleKey, setRoleKey] = useState<'frontend' | 'stajyer' | 'ik'>('frontend');
  const [level, setLevel] = useState<'Junior' | 'Mid' | 'Senior' | 'Stajyer'>('Junior');
  const [count, setCount] = useState<number>(4);

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [lastFeedback, setLastFeedback] = useState<{
    score: number;
    strengths: string[];
    missing: string[];
    betterAnswer: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleStartInterview = () => {
    const fresh = createInterviewSession(roleKey, level, count);
    setSession(fresh);
    setCurrentAnswer('');
    setLastFeedback(null);
  };

  const handleSendAnswer = () => {
    if (!session || !currentAnswer.trim()) return;
    const q = session.questions[session.currentIndex];
    if (!q) return;

    const feedback = evaluateInterviewAnswer(q, currentAnswer);
    const updatedAnswers = [
      ...session.answers,
      {
        questionId: q.id,
        question: q.question,
        userAnswer: currentAnswer.trim(),
        feedback,
      },
    ];

    setLastFeedback(feedback);

    const nextIdx = session.currentIndex + 1;
    if (nextIdx >= session.questions.length) {
      // Completed
      const completedSession: InterviewSession = {
        ...session,
        answers: updatedAnswers,
        currentIndex: nextIdx,
        status: 'completed',
      };
      setSession(completedSession);

      const reportHtml = generateInterviewReportHtml(completedSession);
      const now = Date.now();
      const v1Id = `v-${now}-1`;
      const artifact: ArtifactDoc = {
        id: `art-int-${now}`,
        conversationId,
        title: `Mülakat Raporu (${completedSession.role})`,
        type: 'html',
        language: 'html',
        versions: [
          {
            id: v1Id,
            versionNumber: 1,
            content: reportHtml,
            summary: `Mülakat Tamamlandı (${completedSession.role})`,
            createdAt: now,
          },
        ],
        activeVersionId: v1Id,
        createdAt: now,
        updatedAt: now,
      };

      onCompleteInterview(artifact, completedSession);
    } else {
      setSession({
        ...session,
        answers: updatedAnswers,
        currentIndex: nextIdx,
      });
      setCurrentAnswer('');
    }
  };

  const handleEarlyFinish = () => {
    if (!session || session.answers.length === 0) {
      onClose();
      return;
    }
    const completedSession: InterviewSession = {
      ...session,
      status: 'completed',
    };
    const reportHtml = generateInterviewReportHtml(completedSession);
    const now = Date.now();
    const v1Id = `v-${now}-1`;
    const artifact: ArtifactDoc = {
      id: `art-int-${now}`,
      conversationId,
      title: `Mülakat Raporu (${completedSession.role})`,
      type: 'html',
      language: 'html',
      versions: [
        {
          id: v1Id,
          versionNumber: 1,
          content: reportHtml,
          summary: `Erken Tamamlanan Mülakat Raporu`,
          createdAt: now,
        },
      ],
      activeVersionId: v1Id,
      createdAt: now,
      updatedAt: now,
    };

    onCompleteInterview(artifact, completedSession);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-4 animate-fadeIn">
      <div className="relative flex w-full max-w-3xl max-h-[92vh] flex-col rounded-3xl border border-cyan-500/30 bg-[#0d131f] shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-gradient-to-r from-cyan-950/30 to-blue-950/20">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-inner">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>Mülakat Simülasyonu</span>
                <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300 border border-cyan-500/40">
                  Canlı Soru-Cevap
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                Gerçekçi mülakat senaryoları ile hazırlanın, anında geri bildirim ve örnek yanıtlar alın.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="rounded-xl p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!session || session.status === 'setup' ? (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-zinc-200 uppercase tracking-wider mb-2.5">
                  1. Mülakat Rolü veya Alanı Seçin
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setRoleKey('frontend')}
                    className={`flex flex-col items-start gap-1 rounded-2xl border p-4 text-left transition-all ${
                      roleKey === 'frontend'
                        ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-lg'
                        : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <Briefcase className="h-5 w-5 text-cyan-400 mb-1" />
                    <span className="font-semibold text-sm">Junior Frontend Developer</span>
                    <span className="text-[11.5px] text-zinc-400">React, TypeScript, CSS & Web Vitals</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRoleKey('stajyer')}
                    className={`flex flex-col items-start gap-1 rounded-2xl border p-4 text-left transition-all ${
                      roleKey === 'stajyer'
                        ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-lg'
                        : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <Award className="h-5 w-5 text-cyan-400 mb-1" />
                    <span className="font-semibold text-sm">Stajyer Adayı</span>
                    <span className="text-[11.5px] text-zinc-400">Motivasyon, temel beceriler & Git</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRoleKey('ik')}
                    className={`flex flex-col items-start gap-1 rounded-2xl border p-4 text-left transition-all ${
                      roleKey === 'ik'
                        ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-lg'
                        : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <HelpCircle className="h-5 w-5 text-cyan-400 mb-1" />
                    <span className="font-semibold text-sm">Genel İK Mülakatı</span>
                    <span className="text-[11.5px] text-zinc-400">Yetkinlikler, iletişim & kariyer vizyonu</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-200 uppercase tracking-wider mb-2.5">
                  2. Deneyim Seviyesi
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['Stajyer', 'Junior', 'Mid', 'Senior'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-colors ${
                        level === lvl
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-200 uppercase tracking-wider mb-2.5">
                  3. Soru Sayısı
                </label>
                <div className="flex gap-2">
                  {[3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setCount(num)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-colors ${
                        count === num
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {num} Soru
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : session.status === 'active' ? (
            <div className="space-y-6">
              {/* Progress */}
              <div className="flex items-center justify-between text-xs text-zinc-400 border-b border-white/10 pb-3">
                <span className="font-semibold text-cyan-400">
                  Soru {session.currentIndex + 1} / {session.totalQuestions}
                </span>
                <span>{session.role} · {session.level}</span>
              </div>

              {/* Current Question Card */}
              <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-cyan-950/20 to-black/40 p-5 space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-[11.5px] font-semibold text-cyan-300 border border-cyan-500/30">
                  <span>Konu: {session.questions[session.currentIndex]?.context}</span>
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
                  {session.questions[session.currentIndex]?.question}
                </h3>
              </div>

              {/* Last Feedback Banner if answered previous */}
              {lastFeedback && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      Önceki Cevap Değerlendirmesi
                    </span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                      Puan: {lastFeedback.score}/100
                    </span>
                  </div>
                  <p className="text-xs text-zinc-200">
                    <strong className="text-emerald-300">✓ Güçlü Yönler:</strong> {lastFeedback.strengths.join(' ')}
                  </p>
                  {lastFeedback.missing.length > 0 && (
                    <p className="text-xs text-zinc-200">
                      <strong className="text-rose-400">✕ Eksik Noktalar:</strong> {lastFeedback.missing.join(' ')}
                    </p>
                  )}
                  <p className="text-xs text-cyan-300 italic">
                    <strong>Daha Etkili Örnek Yanıt:</strong> {lastFeedback.betterAnswer}
                  </p>
                </div>
              )}

              {/* Answer Textarea */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-300">
                  Cevabınızı Yazın:
                </label>
                <textarea
                  rows={4}
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Mülakatçıya vereceğiniz profesyonel yanıtı buraya yazın..."
                  className="w-full rounded-2xl border border-white/10 bg-black/50 p-3.5 text-sm leading-relaxed text-white placeholder:text-zinc-600 focus:border-cyan-500 focus:outline-none resize-none"
                />
              </div>
            </div>
          ) : (
            <div className="py-10 text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                <Check className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-white">Mülakat Simülasyonu Tamamlandı!</h3>
              <p className="text-sm text-zinc-400 max-w-md mx-auto">
                Genel performans raporunuz ve soru analiziniz sağdaki <strong>Artifacts Panelinde</strong> açıldı.
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-white/10 px-6 py-4 bg-[#0a0f18]">
          {session?.status === 'active' ? (
            <>
              <button
                type="button"
                onClick={handleEarlyFinish}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
              >
                Mülakatı Erken Bitir & Raporu Gör
              </button>
              <button
                type="button"
                onClick={handleSendAnswer}
                disabled={!currentAnswer.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-600/30 hover:bg-cyan-500 disabled:opacity-40 transition-all"
              >
                <span>Cevabı Gönder & Sonraki Soruya Geç</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          ) : session?.status === 'completed' ? (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto rounded-xl bg-white px-6 py-2.5 text-xs font-bold text-black hover:bg-zinc-200 transition-colors"
            >
              Paneli Kapat
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartInterview}
              className="ml-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-600/30 hover:from-cyan-500 hover:to-blue-500 transition-all"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Mülakatı Başlat</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

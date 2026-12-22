import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Mic, Play, Square, Volume2 } from 'lucide-react';
import { PRONUNCIATION_PHRASES } from '../data/pronunciation';
import { getLanguageById, LANGUAGES } from '../data/languages';
import { getVoiceStatusForLanguage, speakText, stopSpeaking } from '../lib/speech';

interface PronunciationViewProps {
  selectedLanguageId: string;
  onSelectLanguage: (id: string) => void;
  showRomanization: boolean;
  onToggleRomanization: () => void;
  onPracticePhrase: (languageId: string) => void;
}

export const PronunciationView: React.FC<PronunciationViewProps> = ({
  selectedLanguageId,
  onSelectLanguage,
  showRomanization,
  onToggleRomanization,
  onPracticePhrase,
}) => {
  const language = getLanguageById(selectedLanguageId);
  const isNonLatin = language.script !== 'Llatí';
  const phrases = useMemo(
    () => PRONUNCIATION_PHRASES.filter((p) => p.languageId === selectedLanguageId),
    [selectedLanguageId]
  );

  const [activeId, setActiveId] = useState<string>(phrases[0]?.id ?? '');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [practicedIds, setPracticedIds] = useState<string[]>([]);
  const [voiceLabel, setVoiceLabel] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setActiveId(phrases[0]?.id ?? '');
    setRecordedUrl(null);
    setMicError(null);
    const updateVoice = () => {
      setVoiceLabel(getVoiceStatusForLanguage(selectedLanguageId).labelCa);
    };
    updateVoice();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', updateVoice);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', updateVoice);
    }
  }, [selectedLanguageId, phrases]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (audioCtxRef.current) void audioCtxRef.current.close();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const activePhrase = phrases.find((p) => p.id === activeId) ?? phrases[0];

  const handleListen = (rate: number) => {
    if (!activePhrase) return;
    speakText(activePhrase.text, selectedLanguageId, {
      rate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      analyser.getByteTimeDomainData(dataArray);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
      rafRef.current = requestAnimationFrame(render);
    };
    render();
  };

  const startRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('El teu navegador no permet gravar àudio des d’aquest dispositiu.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (audioCtxRef.current) {
          void audioCtxRef.current.close();
          audioCtxRef.current = null;
        }
        if (activePhrase && !practicedIds.includes(activePhrase.id)) {
          setPracticedIds((prev) => [...prev, activePhrase.id]);
          onPracticePhrase(selectedLanguageId);
        }
      };

      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      drawWaveform();
    } catch {
      setMicError('Cal donar permís al micròfon per gravar i comparar la teva pronunciació.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const markPracticedManually = () => {
    if (!activePhrase) return;
    if (!practicedIds.includes(activePhrase.id)) {
      setPracticedIds((prev) => [...prev, activePhrase.id]);
      onPracticePhrase(selectedLanguageId);
    }
  };

  return (
    <section className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E8EE] dark:border-[#242D40] pb-6">
        <div>
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">
            Àudios natius · Transcripció IPA · Comparació amb micròfon
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] mt-1">
            Estudi de pronunciació
          </h1>
        </div>
        {isNonLatin && (
          <button
            type="button"
            onClick={onToggleRomanization}
            aria-pressed={!showRomanization}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto ${
              showRomanization
                ? 'bg-white dark:bg-[#151B28] text-[#374151] dark:text-[#CBD5E1] border-[#E4E8EE] dark:border-[#242D40] hover:bg-[#F3F5F8] dark:hover:bg-[#1E2638]'
                : 'bg-[#111827] text-white border-[#111827] dark:bg-[#F1F5F9] dark:text-[#0D111A]'
            }`}
          >
            {showRomanization ? (
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {showRomanization ? 'Amaga romanització' : 'Mostra romanització'}
          </button>
        )}
      </div>

      {/* Language selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.id}
            type="button"
            onClick={() => onSelectLanguage(lang.id)}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
              lang.id === selectedLanguageId
                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                : 'bg-white dark:bg-[#151B28] text-[#374151] dark:text-[#CBD5E1] border-[#E4E8EE] dark:border-[#242D40] hover:border-[#94A3B8]'
            }`}
          >
            {lang.nameCa}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Phrase list */}
        <div className="lg:col-span-4 space-y-2">
          {phrases.map((phrase) => {
            const selected = activePhrase?.id === phrase.id;
            const done = practicedIds.includes(phrase.id);
            return (
              <button
                key={phrase.id}
                type="button"
                onClick={() => {
                  setActiveId(phrase.id);
                  setRecordedUrl(null);
                  setMicError(null);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${
                  selected
                    ? 'bg-white dark:bg-[#151B28] border-[#1D4ED8]'
                    : 'bg-white/70 dark:bg-[#151B28]/60 border-[#E4E8EE] dark:border-[#242D40] hover:bg-white dark:hover:bg-[#151B28]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#5B6679] dark:text-[#94A3B8]">
                  <span>
                    {phrase.contextCa} · {phrase.level}
                  </span>
                  {done && <CheckCircle2 className="w-4 h-4 text-[#059669]" aria-hidden="true" />}
                </div>
                <p className="font-display text-base font-medium text-[#111827] dark:text-[#F1F5F9] mt-1.5 line-clamp-2">
                  {phrase.text}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active studio stage */}
        {activePhrase && (
          <div className="lg:col-span-8 bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6679] dark:text-[#94A3B8]">
              <span>
                {language.nameCa} · {activePhrase.contextCa} · {activePhrase.level}
              </span>
              {voiceLabel && <span>{voiceLabel}</span>}
            </div>

            <div>
              <p className="font-display text-3xl sm:text-4xl font-semibold text-[#111827] dark:text-[#F1F5F9] leading-snug">
                {activePhrase.text}
              </p>
              {showRomanization && activePhrase.transliteration && (
                <p className="mt-2 font-mono text-sm text-[#1D4ED8] dark:text-[#60A5FA]">
                  {activePhrase.transliteration}
                </p>
              )}
              <p className="mt-2 text-base text-[#374151] dark:text-[#CBD5E1]">
                {activePhrase.meaningCa}
              </p>
            </div>

            {/* Phonetic & syllable breakdown */}
            <div className={`grid ${isNonLatin && !showRomanization ? 'sm:grid-cols-1' : 'sm:grid-cols-2'} gap-4 py-4 border-y border-[#E4E8EE] dark:border-[#242D40]`}>
              <div>
                <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Transcripció IPA</p>
                <p className="font-mono text-sm text-[#111827] dark:text-[#F1F5F9] mt-1">
                  {activePhrase.ipa}
                </p>
              </div>
              {(!isNonLatin || showRomanization) && (
                <div>
                  <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Ritme sil·làbic</p>
                  <p className="text-sm font-medium text-[#111827] dark:text-[#F1F5F9] mt-1">
                    {activePhrase.syllables}
                  </p>
                </div>
              )}
            </div>

            {/* Native speaker controls */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleListen(0.95)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                {isSpeaking ? 'Reproduint...' : 'Escolta natiu (1.0×)'}
              </button>
              <button
                type="button"
                onClick={() => handleListen(0.66)}
                className="px-4 py-2.5 text-sm font-medium text-[#111827] dark:text-[#F1F5F9] bg-[#F3F5F8] dark:bg-[#1A2233] hover:bg-[#E4E8EE] dark:hover:bg-[#242D40] rounded-xl transition-colors"
              >
                Velocitat lenta (0.66×)
              </button>
              <button
                type="button"
                onClick={markPracticedManually}
                className="px-4 py-2.5 text-sm font-medium text-[#059669] dark:text-[#6EE7B7] hover:underline transition-colors"
              >
                {practicedIds.includes(activePhrase.id) ? 'Practicada ✓' : 'Marca com a practicada (+8 XP)'}
              </button>
            </div>

            {/* Microphone practice */}
            <div className="p-5 rounded-xl bg-[#F8F9FB] dark:bg-[#0D111A] border border-[#E4E8EE] dark:border-[#242D40] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                    Grava la teva veu i compara-la
                  </p>
                  <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-0.5">
                    Funciona totalment offline al navegador. L’àudio no surt del teu dispositiu.
                  </p>
                </div>

                {!isRecording ? (
                  <button
                    type="button"
                    onClick={() => void startRecording()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#111827] dark:bg-[#F1F5F9] dark:text-[#0D111A] hover:opacity-90 rounded-xl transition-opacity"
                  >
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    Gravar veu
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-xl transition-colors"
                  >
                    <Square className="w-4 h-4" aria-hidden="true" />
                    Atura gravació
                  </button>
                )}
              </div>

              {isRecording && (
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={72}
                  className="w-full h-[72px] rounded-lg bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40]"
                />
              )}

              {micError && (
                <p className="text-xs text-[#DC2626] dark:text-[#FCA5A5]">{micError}</p>
              )}

              {recordedUrl && !isRecording && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const audio = new Audio(recordedUrl);
                      void audio.play();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] bg-white dark:bg-[#151B28] border border-[#1D4ED8]/40 rounded-lg hover:bg-[#EFF6FF] dark:hover:bg-[#1D4ED8]/15 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Escolta la teva gravació
                  </button>
                  <button
                    type="button"
                    onClick={() => handleListen(0.95)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#374151] dark:text-[#CBD5E1] bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-lg hover:bg-[#F3F5F8] dark:hover:bg-[#222C42] transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Compara amb el natiu
                  </button>
                </div>
              )}
            </div>

            {/* Articulation tip */}
            <div className="text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
              <span className="font-semibold text-[#111827] dark:text-[#F1F5F9]">
                Consell d’articulació:{' '}
              </span>
              {activePhrase.tipCa}
            </div>
            {language.speechNoteCa && (
              <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">{language.speechNoteCa}</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

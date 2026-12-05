import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Play, Square, RotateCcw, Send, Edit3, Check } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface VoiceInterviewPanelProps {
  questionId: string;
  onSubmit: (answer: string) => void;
}

type RecordState = 'idle' | 'recording' | 'recorded' | 'transcribing';

export const VoiceInterviewPanel: React.FC<VoiceInterviewPanelProps> = ({ questionId, onSubmit }) => {
  const [recordState, setRecordState] = useState<RecordState>('idle');
  const [transcript, setTranscript] = useState('');
  const [editing, setEditing] = useState(false);
  const [editedText, setEditedText] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(t => t.stop());
        performTranscription();
      };

      // Web Speech API for live transcription
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognitionAPI = (window as unknown as { SpeechRecognition?: typeof SpeechRecognition; webkitSpeechRecognition?: typeof SpeechRecognition }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;
        if (SpeechRecognitionAPI) {
          const recognition = new SpeechRecognitionAPI();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'en-US';

          let finalText = '';
          recognition.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              if (event.results[i].isFinal) {
                finalText += event.results[i][0].transcript + ' ';
              } else {
                interim += event.results[i][0].transcript;
              }
            }
            setTranscript(finalText + interim);
          };

          recognition.start();
          recognitionRef.current = recognition;
        }
      }

      mediaRecorder.start(100);
      setRecordState('recording');
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 120) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      toast.error('Microphone access denied. Please allow microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setRecordState('transcribing');
  };

  const performTranscription = () => {
    // In real app, this would call AWS Transcribe API
    // For demo, use what we already have from Web Speech API
    setTimeout(() => {
      setRecordState('recorded');
      if (!transcript) {
        setTranscript('Your spoken answer will appear here. The Web Speech API is processing your audio...');
      }
      setEditedText(transcript || '');
    }, 1500);
  };

  const handleReset = () => {
    setRecordState('idle');
    setTranscript('');
    setEditedText('');
    setRecordingTime(0);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
  };

  const handleSubmit = () => {
    const finalAnswer = editing ? editedText : transcript;
    if (!finalAnswer.trim()) {
      toast.error('Please record or type an answer before submitting');
      return;
    }
    onSubmit(finalAnswer);
    handleReset();
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-4">
      {/* Waveform / Recording indicator */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex flex-col items-center gap-4">
          {/* Big record button */}
          <div className="relative">
            {recordState === 'recording' && (
              <div className="absolute inset-0 rounded-full bg-red-400/30 animate-ping scale-125" />
            )}
            <button
              onClick={recordState === 'recording' ? stopRecording : startRecording}
              disabled={recordState === 'transcribing'}
              className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${
                recordState === 'recording'
                  ? 'bg-red-500 hover:bg-red-600 recording-pulse'
                  : recordState === 'transcribing'
                  ? 'bg-slate-300 dark:bg-slate-600 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 hover:scale-105'
              }`}
              id={`voice-record-btn-${questionId}`}
            >
              {recordState === 'recording' ? (
                <Square className="w-8 h-8 text-white" />
              ) : recordState === 'transcribing' ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Mic className="w-8 h-8 text-white" />
              )}
            </button>
          </div>

          {/* Status text */}
          <div className="text-center">
            {recordState === 'idle' && (
              <p className="text-slate-500 dark:text-slate-400 text-sm">Click to start recording</p>
            )}
            {recordState === 'recording' && (
              <div>
                <div className="flex items-center justify-center gap-3 mb-1">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="waveform-bar" />
                    ))}
                  </div>
                  <span className="font-mono text-red-500 font-bold">{formatTime(recordingTime)}</span>
                </div>
                <p className="text-sm text-slate-500">Recording... Click stop when done</p>
              </div>
            )}
            {recordState === 'transcribing' && (
              <p className="text-sm text-slate-500">Transcribing your audio...</p>
            )}
            {recordState === 'recorded' && (
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">✓ Recording complete</p>
            )}
          </div>

          {/* Audio playback */}
          {audioUrl && recordState === 'recorded' && (
            <audio controls src={audioUrl} className="w-full max-w-sm" />
          )}
        </div>
      </div>

      {/* Transcript */}
      <AnimatePresence>
        {(recordState === 'recorded' || transcript) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Transcript</h3>
              <button
                onClick={() => { setEditing(!editing); setEditedText(transcript); }}
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                {editing ? <Check className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
                {editing ? 'Done editing' : 'Edit transcript'}
              </button>
            </div>
            {editing ? (
              <textarea
                value={editedText}
                onChange={e => setEditedText(e.target.value)}
                className="input resize-none min-h-[100px] text-sm"
                placeholder="Edit your transcript..."
                autoFocus
              />
            ) : (
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed min-h-[60px]">
                {transcript || (
                  <span className="text-slate-400 italic">
                    Transcript will appear here after recording...
                  </span>
                )}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {recordState === 'recorded' && (
          <>
            <Button
              variant="ghost"
              icon={<RotateCcw className="w-4 h-4" />}
              onClick={handleReset}
              id={`voice-retry-${questionId}`}
            >
              Re-record
            </Button>
            <Button
              icon={<Send className="w-4 h-4" />}
              onClick={handleSubmit}
              id={`voice-submit-${questionId}`}
            >
              Submit Answer
            </Button>
          </>
        )}
        {recordState === 'idle' && (
          <p className="text-xs text-slate-400">Max 2 minutes per answer • Supports English</p>
        )}
      </div>
    </div>
  );
};

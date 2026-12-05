import React, { useState } from 'react';
import { Send, Lightbulb, ChevronDown } from 'lucide-react';
import { Button } from '@/components/common/Button';
import toast from 'react-hot-toast';

interface TextInterviewPanelProps {
  questionId: string;
  onSubmit: (answer: string) => void;
  previousAnswer?: string;
}

const WORD_LIMIT = 500;

export const TextInterviewPanel: React.FC<TextInterviewPanelProps> = ({
  questionId,
  onSubmit,
  previousAnswer = '',
}) => {
  const [answer, setAnswer] = useState(previousAnswer);
  const [showHint, setShowHint] = useState(false);

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;

  const handleSubmit = () => {
    if (answer.trim().length < 20) {
      toast.error('Please provide a more detailed answer (at least 20 characters)');
      return;
    }
    onSubmit(answer.trim());
    setAnswer('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    }
  };

  return (
    <div className="space-y-4">
      {/* Hint */}
      <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800 overflow-hidden">
        <button
          onClick={() => setShowHint(!showHint)}
          className="w-full flex items-center gap-2 p-3 text-sm text-amber-700 dark:text-amber-400 font-medium hover:bg-amber-100/50 dark:hover:bg-amber-900/30 transition-colors"
          id={`hint-toggle-${questionId}`}
        >
          <Lightbulb className="w-4 h-4" />
          Hint: How to structure your answer (STAR method)
          <ChevronDown className={`w-4 h-4 ml-auto transition-transform ${showHint ? 'rotate-180' : ''}`} />
        </button>
        {showHint && (
          <div className="px-4 pb-4 text-sm text-amber-700 dark:text-amber-400 space-y-1.5">
            <p><strong>S</strong>ituation — Set the context</p>
            <p><strong>T</strong>ask — What was your role?</p>
            <p><strong>A</strong>ction — What steps did you take?</p>
            <p><strong>R</strong>esult — What was the outcome?</p>
          </div>
        )}
      </div>

      {/* Answer textarea */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <textarea
          value={answer}
          onChange={e => setAnswer(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your answer here... Be detailed and specific. Use Ctrl+Enter to submit quickly."
          className="w-full p-4 text-sm text-slate-900 dark:text-slate-100 bg-transparent resize-none focus:outline-none min-h-[180px] placeholder-slate-400 dark:placeholder-slate-500"
          maxLength={WORD_LIMIT * 6}
          id={`text-answer-${questionId}`}
        />
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
          <span className={`text-xs ${wordCount > WORD_LIMIT * 0.9 ? 'text-red-500' : 'text-slate-400'}`}>
            {wordCount} / {WORD_LIMIT} words
          </span>
          <p className="text-xs text-slate-400">Ctrl+Enter to submit</p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          onClick={() => setAnswer('')}
          disabled={!answer}
          id={`clear-answer-${questionId}`}
        >
          Clear
        </Button>
        <Button
          icon={<Send className="w-4 h-4" />}
          onClick={handleSubmit}
          disabled={answer.trim().length < 20}
          id={`text-submit-${questionId}`}
        >
          Submit Answer
        </Button>
      </div>
    </div>
  );
};

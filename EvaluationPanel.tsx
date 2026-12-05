import React from 'react';
import { motion } from 'framer-motion';
import {
  Trophy, TrendingUp, AlertCircle, CheckCircle2,
  BookOpen, RotateCcw, LayoutDashboard, Download, Star,
} from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Button } from '@/components/common/Button';
import { Card, ScoreRing, Badge, ProgressBar } from '@/components/common/Card';
import { InterviewCategory, DifficultyLevel, Question, CATEGORY_LABELS } from '@/types';

interface EvaluationPanelProps {
  answers: string[];
  questions: Question[];
  evaluations: Record<number, { score: number; feedback: string }>;
  category: InterviewCategory;
  difficulty: DifficultyLevel;
  onRetry: () => void;
  onDashboard: () => void;
}

const categoryScores = {
  technicalAccuracy: 78,
  communication: 85,
  problemSolving: 72,
  confidence: 68,
  grammar: 90,
  relevance: 80,
};

const radarData = Object.entries(categoryScores).map(([key, value]) => ({
  skill: key.replace(/([A-Z])/g, ' $1').trim(),
  score: value,
}));

const resources = [
  { title: 'Python Official Documentation', type: 'documentation', url: 'https://docs.python.org' },
  { title: 'System Design Primer', type: 'article', url: 'https://github.com/donnemartin/system-design-primer' },
  { title: 'Cracking the Coding Interview', type: 'book', url: '#' },
];

export const EvaluationPanel: React.FC<EvaluationPanelProps> = ({
  answers,
  questions,
  evaluations,
  category,
  difficulty,
  onRetry,
  onDashboard,
}) => {
  const scores = Object.values(evaluations).map(e => e.score);
  const overallScore = scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  const scoreColor = overallScore >= 80 ? 'text-green-600' : overallScore >= 60 ? 'text-yellow-600' : 'text-red-500';
  const scoreLabel = overallScore >= 80 ? 'Excellent' : overallScore >= 65 ? 'Good' : 'Needs Improvement';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="text-center py-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 mb-4"
        >
          <Trophy className="w-10 h-10 text-white" />
        </motion.div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Interview Complete!</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          {CATEGORY_LABELS[category]} • {difficulty} • {questions.length} questions
        </p>
      </div>

      {/* Score Overview */}
      <Card className="text-center">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
          <div>
            <ScoreRing score={overallScore} size="lg" />
            <p className={`font-bold text-xl mt-2 ${scoreColor}`}>{scoreLabel}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Overall Score</p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-left">
            {[
              { label: 'Questions Answered', value: `${answers.filter(a => a).length}/${questions.length}` },
              { label: 'Avg Score', value: `${overallScore}%` },
              { label: 'Best Answer', value: `${Math.max(...scores, 0)}%` },
              { label: 'Category', value: CATEGORY_LABELS[category] },
            ].map((item, i) => (
              <div key={i} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Category Scores + Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Category Scores</h2>
          <div className="space-y-3">
            {Object.entries(categoryScores).map(([key, value]) => (
              <div key={key} className="flex items-center gap-3">
                <span className="text-sm text-slate-600 dark:text-slate-400 w-36 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <ProgressBar value={value} color={value >= 80 ? 'green' : value >= 65 ? 'blue' : 'orange'} />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 w-10 text-right">{value}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Skill Radar</h2>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" className="dark:stroke-slate-700" />
              <PolarAngleAxis dataKey="skill" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
              <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <h2 className="font-semibold text-slate-900 dark:text-white">Strengths</h2>
          </div>
          <ul className="space-y-2">
            {['Clear communication style', 'Good technical vocabulary', 'Well-structured responses', 'Relevant examples used'].map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                <Star className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            <h2 className="font-semibold text-slate-900 dark:text-white">Areas to Improve</h2>
          </div>
          <ul className="space-y-2">
            {[
              'Confidence in delivery',
              'Add more specific metrics to answers',
              'Deepen knowledge of system design',
              'Practice coding under time pressure',
            ].map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                <TrendingUp className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                {w}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Per-question review */}
      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Question-by-Question Review</h2>
        <div className="space-y-4">
          {questions.map((q, i) => {
            const eval_ = evaluations[i];
            return (
              <div key={i} className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                    eval_?.score >= 80 ? 'bg-green-100 text-green-600 dark:bg-green-900/30' :
                    eval_?.score >= 65 ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30' :
                    'bg-red-100 text-red-600 dark:bg-red-900/30'
                  }`}>
                    {eval_?.score || '-'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">{q.text}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <strong>Your answer:</strong> {answers[i] ? answers[i].slice(0, 100) + (answers[i].length > 100 ? '...' : '') : 'No answer'}
                    </p>
                    {eval_ && (
                      <p className={`text-xs mt-1 font-medium ${
                        eval_.score >= 80 ? 'text-green-600' : eval_.score >= 65 ? 'text-yellow-600' : 'text-red-500'
                      }`}>
                        {eval_.feedback}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Learning Resources */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-blue-500" />
          <h2 className="font-semibold text-slate-900 dark:text-white">Recommended Learning Resources</h2>
        </div>
        <div className="space-y-3">
          {resources.map((r, i) => (
            <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
              <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{r.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{r.type}</p>
              </div>
            </a>
          ))}
        </div>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 pb-6">
        <Button icon={<RotateCcw className="w-4 h-4" />} onClick={onRetry} id="retry-interview-btn">
          Try Again
        </Button>
        <Button variant="secondary" icon={<LayoutDashboard className="w-4 h-4" />} onClick={onDashboard} id="go-dashboard-btn">
          Dashboard
        </Button>
        <Button variant="outline" icon={<Download className="w-4 h-4" />} id="download-report-btn">
          Download Report
        </Button>
      </div>
    </motion.div>
  );
};

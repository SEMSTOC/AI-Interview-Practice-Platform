import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, ChevronRight, ChevronLeft, Target, Zap, Award,
  Mic, Type, Code2, Brain, CheckCircle2, Clock, RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, Badge } from '@/components/common/Card';
import { InterviewCategory, DifficultyLevel, InterviewMode, CATEGORY_LABELS, Question } from '@/types';
import { VoiceInterviewPanel } from '@/components/interview/VoiceInterviewPanel';
import { TextInterviewPanel } from '@/components/interview/TextInterviewPanel';
import { EvaluationPanel } from '@/components/interview/EvaluationPanel';
import toast from 'react-hot-toast';

const CATEGORIES: { id: InterviewCategory; label: string; icon: string; color: string }[] = [
  { id: 'hr', label: 'HR Interview', icon: '🎯', color: 'border-green-300 bg-green-50 dark:bg-green-900/10 dark:border-green-800' },
  { id: 'technical', label: 'Technical', icon: '⚙️', color: 'border-blue-300 bg-blue-50 dark:bg-blue-900/10 dark:border-blue-800' },
  { id: 'coding', label: 'Coding', icon: '💻', color: 'border-violet-300 bg-violet-50 dark:bg-violet-900/10 dark:border-violet-800' },
  { id: 'behavioral', label: 'Behavioral', icon: '🧠', color: 'border-orange-300 bg-orange-50 dark:bg-orange-900/10 dark:border-orange-800' },
  { id: 'machine-learning', label: 'Machine Learning', icon: '🤖', color: 'border-pink-300 bg-pink-50 dark:bg-pink-900/10 dark:border-pink-800' },
  { id: 'artificial-intelligence', label: 'AI', icon: '✨', color: 'border-cyan-300 bg-cyan-50 dark:bg-cyan-900/10 dark:border-cyan-800' },
  { id: 'aws-cloud', label: 'AWS Cloud', icon: '☁️', color: 'border-yellow-300 bg-yellow-50 dark:bg-yellow-900/10 dark:border-yellow-800' },
  { id: 'python', label: 'Python', icon: '🐍', color: 'border-teal-300 bg-teal-50 dark:bg-teal-900/10 dark:border-teal-800' },
  { id: 'java', label: 'Java', icon: '☕', color: 'border-red-300 bg-red-50 dark:bg-red-900/10 dark:border-red-800' },
  { id: 'cpp', label: 'C++', icon: '⚡', color: 'border-indigo-300 bg-indigo-50 dark:bg-indigo-900/10 dark:border-indigo-800' },
  { id: 'dbms', label: 'DBMS', icon: '🗄️', color: 'border-slate-300 bg-slate-50 dark:bg-slate-700/30 dark:border-slate-600' },
  { id: 'operating-systems', label: 'OS', icon: '🖥️', color: 'border-purple-300 bg-purple-50 dark:bg-purple-900/10 dark:border-purple-800' },
  { id: 'computer-networks', label: 'Networks', icon: '🌐', color: 'border-blue-300 bg-blue-50 dark:bg-blue-900/10 dark:border-blue-800' },
  { id: 'aptitude', label: 'Aptitude', icon: '🧮', color: 'border-amber-300 bg-amber-50 dark:bg-amber-900/10 dark:border-amber-800' },
];

const DIFFICULTIES: { id: DifficultyLevel; label: string; description: string; icon: React.ReactNode }[] = [
  { id: 'beginner', label: 'Beginner', description: 'Fundamental concepts, easy questions', icon: <Zap className="w-5 h-5 text-green-500" /> },
  { id: 'intermediate', label: 'Intermediate', description: 'Practical knowledge, medium questions', icon: <Target className="w-5 h-5 text-yellow-500" /> },
  { id: 'advanced', label: 'Advanced', description: 'Expert level, challenging questions', icon: <Award className="w-5 h-5 text-red-500" /> },
];

const MODES: { id: InterviewMode; label: string; description: string; icon: React.ReactNode }[] = [
  { id: 'voice', label: 'Voice', description: 'Speak your answers naturally', icon: <Mic className="w-5 h-5" /> },
  { id: 'text', label: 'Text', description: 'Type out your responses', icon: <Type className="w-5 h-5" /> },
  { id: 'coding', label: 'Coding', description: 'Write and run code', icon: <Code2 className="w-5 h-5" /> },
];

type Step = 'category' | 'difficulty' | 'mode' | 'interview' | 'complete';

// Mock questions for demo
const generateMockQuestions = (category: InterviewCategory, difficulty: DifficultyLevel): Question[] => {
  const questionSets: Record<string, string[]> = {
    python: [
      'Explain the difference between a list and a tuple in Python.',
      'What is a decorator in Python and how would you use one?',
      'How does Python manage memory? Explain garbage collection.',
      'What is the difference between `__str__` and `__repr__`?',
      'Explain the concept of generators in Python.',
    ],
    hr: [
      'Tell me about yourself and your career journey.',
      'Why do you want to work at our company?',
      'Describe a challenging situation you faced and how you resolved it.',
      'Where do you see yourself in 5 years?',
      'What is your greatest professional achievement?',
    ],
    technical: [
      'Explain the concept of RESTful APIs and their key principles.',
      'What is the difference between SQL and NoSQL databases?',
      'How does a load balancer work?',
      'Explain SOLID principles in software design.',
      'What is the difference between microservices and monolithic architecture?',
    ],
    'aws-cloud': [
      'What is the difference between EC2 and Lambda?',
      'Explain the concept of VPC in AWS.',
      'What is S3 and when would you use different storage classes?',
      'How does AWS IAM work?',
      'Explain auto-scaling in AWS.',
    ],
    behavioral: [
      'Tell me about a time you showed leadership.',
      'Describe a project where you had to meet a tight deadline.',
      'How do you handle conflict with a team member?',
      'Give an example of when you had to learn something quickly.',
      'Tell me about a time you failed and what you learned.',
    ],
  };

  const questions = questionSets[category] || questionSets.hr;
  return questions.slice(0, 5).map((text, i) => ({
    id: `q_${i}`,
    text,
    category,
    difficulty,
    type: 'open-ended' as const,
    tags: [category, difficulty],
    sampleAnswer: `A well-structured answer to this question would demonstrate your understanding of ${text.split(' ').slice(0, 3).join(' ')}...`,
  }));
};

export const InterviewPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('category');
  const [category, setCategory] = useState<InterviewCategory | null>(
    (searchParams.get('category') as InterviewCategory) || null
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel | null>(null);
  const [mode, setMode] = useState<InterviewMode | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [interviewId] = useState(`int_${Date.now()}`);
  const [evaluations, setEvaluations] = useState<Record<number, { score: number; feedback: string }>>({});

  // Auto-advance if category is preset from URL
  useEffect(() => {
    if (searchParams.get('category')) {
      setStep('difficulty');
    }
  }, [searchParams]);

  // Timer
  useEffect(() => {
    if (step !== 'interview') return;
    setTimeLeft(120);
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step, currentQ]);

  const startInterview = () => {
    if (!category || !difficulty || !mode) return;
    const qs = generateMockQuestions(category, difficulty);
    setQuestions(qs);
    setAnswers(new Array(qs.length).fill(''));
    setCurrentQ(0);
    setStep('interview');
  };

  const submitAnswer = (answer: string) => {
    const newAnswers = [...answers];
    newAnswers[currentQ] = answer;
    setAnswers(newAnswers);

    // Mock AI evaluation
    const score = Math.floor(Math.random() * 30) + 65;
    setEvaluations(prev => ({
      ...prev,
      [currentQ]: {
        score,
        feedback: score >= 80
          ? 'Excellent answer! You demonstrated clear understanding and used relevant examples.'
          : score >= 65
          ? 'Good answer. Consider adding more specific examples and elaborating on key concepts.'
          : 'The answer needs improvement. Focus on the core concepts and structure your response better.',
      },
    }));

    if (currentQ < questions.length - 1) {
      setTimeout(() => setCurrentQ(currentQ + 1), 500);
    } else {
      setStep('complete');
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const stepLabels: Step[] = ['category', 'difficulty', 'mode', 'interview', 'complete'];
  const stepIndex = stepLabels.indexOf(step);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Progress Steps */}
      {step !== 'interview' && step !== 'complete' && (
        <div className="flex items-center gap-2 mb-8">
          {['Category', 'Difficulty', 'Mode'].map((label, i) => (
            <React.Fragment key={i}>
              <div className={`flex items-center gap-2 text-sm font-medium ${
                i < stepIndex ? 'text-blue-600' : i === stepIndex ? 'text-slate-900 dark:text-white' : 'text-slate-400'
              }`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  i < stepIndex ? 'bg-blue-600 text-white' :
                  i === stepIndex ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                }`}>
                  {i < stepIndex ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </div>
                <span className="hidden sm:block">{label}</span>
              </div>
              {i < 2 && <div className={`flex-1 h-0.5 ${i < stepIndex ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'}`} />}
            </React.Fragment>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* STEP 1: Category */}
        {step === 'category' && (
          <motion.div key="category" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Choose Interview Category</h1>
            <p className="text-slate-500 dark:text-slate-400 mb-6">Select the topic you want to practice</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  id={`category-${cat.id}`}
                  onClick={() => { setCategory(cat.id); setStep('difficulty'); }}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${
                    category === cat.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : cat.color
                  }`}
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{cat.label}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 2: Difficulty */}
        {step === 'difficulty' && (
          <motion.div key="difficulty" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <button onClick={() => setStep('category')} className="flex items-center gap-1 text-slate-500 hover:text-slate-900 dark:hover:text-white text-sm mb-6">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              {category && CATEGORY_LABELS[category]} — Select Difficulty
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mb-6">Choose the difficulty level for your interview</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  id={`difficulty-${d.id}`}
                  onClick={() => { setDifficulty(d.id); setStep('mode'); }}
                  className={`p-6 rounded-2xl border-2 text-left transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${
                    difficulty === d.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                  }`}
                >
                  <div className="mb-3">{d.icon}</div>
                  <p className="font-bold text-slate-900 dark:text-white text-lg">{d.label}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{d.description}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 3: Mode */}
        {step === 'mode' && (
          <motion.div key="mode" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <button onClick={() => setStep('difficulty')} className="flex items-center gap-1 text-slate-500 hover:text-slate-900 dark:hover:text-white text-sm mb-6">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Choose Interview Mode</h1>
            <p className="text-slate-500 dark:text-slate-400 mb-6">How would you like to answer questions?</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  id={`mode-${m.id}`}
                  onClick={() => setMode(m.id)}
                  className={`p-6 rounded-2xl border-2 text-left transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${
                    mode === m.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                    mode === m.id ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}>
                    {m.icon}
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white">{m.label}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{m.description}</p>
                </button>
              ))}
            </div>

            {/* Summary */}
            {mode && (
              <Card className="mb-6 bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-sm">Category:</span>
                    <Badge variant="blue">{category && CATEGORY_LABELS[category]}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-sm">Difficulty:</span>
                    <Badge variant={difficulty === 'beginner' ? 'green' : difficulty === 'intermediate' ? 'yellow' : 'red'}>
                      {difficulty}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-sm">Mode:</span>
                    <Badge variant="purple">{mode}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-sm">Questions:</span>
                    <Badge variant="gray">5 questions</Badge>
                  </div>
                </div>
              </Card>
            )}

            <Button
              size="lg"
              disabled={!mode}
              onClick={startInterview}
              icon={<Play className="w-5 h-5" />}
              id="start-interview-now"
            >
              Start Interview
            </Button>
          </motion.div>
        )}

        {/* STEP 4: Interview */}
        {step === 'interview' && questions.length > 0 && (
          <motion.div key="interview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="blue">{category && CATEGORY_LABELS[category]}</Badge>
                  <Badge variant={difficulty === 'beginner' ? 'green' : difficulty === 'intermediate' ? 'yellow' : 'red'}>
                    {difficulty}
                  </Badge>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Question {currentQ + 1} of {questions.length}
                </p>
              </div>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-sm ${
                timeLeft <= 30 ? 'bg-red-100 dark:bg-red-900/30 text-red-600' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}>
                <Clock className="w-4 h-4" />
                {formatTime(timeLeft)}
              </div>
            </div>

            {/* Progress */}
            <div className="flex gap-2 mb-6">
              {questions.map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  i < currentQ ? 'bg-blue-500' : i === currentQ ? 'bg-blue-300 animate-pulse' : 'bg-slate-200 dark:bg-slate-700'
                }`} />
              ))}
            </div>

            {/* Question Card */}
            <Card className="mb-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {currentQ + 1}
                </div>
                <div className="flex-1">
                  <p className="text-lg font-medium text-slate-900 dark:text-white leading-relaxed">
                    {questions[currentQ]?.text}
                  </p>
                  {questions[currentQ]?.tags && (
                    <div className="flex gap-2 mt-3">
                      {questions[currentQ].tags.map(tag => (
                        <Badge key={tag} variant="gray">{tag}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Answer Panel */}
            {mode === 'voice' && (
              <VoiceInterviewPanel
                questionId={questions[currentQ]?.id}
                onSubmit={submitAnswer}
              />
            )}
            {mode === 'text' && (
              <TextInterviewPanel
                questionId={questions[currentQ]?.id}
                onSubmit={submitAnswer}
                previousAnswer={answers[currentQ]}
              />
            )}

            {/* Evaluation feedback */}
            {evaluations[currentQ - 1] && currentQ > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800"
              >
                <p className="text-sm font-medium text-green-800 dark:text-green-300 mb-1">
                  Previous answer: {evaluations[currentQ - 1].score}% ✓
                </p>
                <p className="text-sm text-green-700 dark:text-green-400">{evaluations[currentQ - 1].feedback}</p>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* STEP 5: Complete */}
        {step === 'complete' && (
          <EvaluationPanel
            answers={answers}
            questions={questions}
            evaluations={evaluations}
            category={category!}
            difficulty={difficulty!}
            onRetry={() => {
              setStep('category');
              setCategory(null);
              setDifficulty(null);
              setMode(null);
              setAnswers([]);
              setEvaluations({});
              setCurrentQ(0);
            }}
            onDashboard={() => navigate('/dashboard')}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

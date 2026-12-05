import React, { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { motion } from 'framer-motion';
import {
  Play, Send, ChevronDown, ChevronUp, Clock, CheckCircle2,
  XCircle, AlertCircle, Code2, RotateCcw, BookOpen, Lightbulb,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, Badge } from '@/components/common/Card';
import { useTheme } from '@/contexts/ThemeContext';
import toast from 'react-hot-toast';

const LANGUAGES = [
  { id: 'python', label: 'Python 3.11', defaultCode: 'def solution(nums: list[int]) -> int:\n    # Your code here\n    pass\n\n# Test\nprint(solution([1, 2, 3]))' },
  { id: 'javascript', label: 'JavaScript ES2022', defaultCode: '/**\n * @param {number[]} nums\n * @return {number}\n */\nfunction solution(nums) {\n  // Your code here\n}\n\n// Test\nconsole.log(solution([1, 2, 3]));' },
  { id: 'java', label: 'Java 17', defaultCode: 'class Solution {\n    public int solution(int[] nums) {\n        // Your code here\n        return 0;\n    }\n}' },
  { id: 'cpp', label: 'C++ 17', defaultCode: '#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solution(vector<int>& nums) {\n        // Your code here\n        return 0;\n    }\n};' },
  { id: 'typescript', label: 'TypeScript 5', defaultCode: 'function solution(nums: number[]): number {\n  // Your code here\n  return 0;\n}\n\nconsole.log(solution([1, 2, 3]));' },
];

const SAMPLE_PROBLEMS = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'easy',
    category: 'Arrays',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.`,
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6' },
    ],
    constraints: ['2 ≤ nums.length ≤ 10⁴', '-10⁹ ≤ nums[i] ≤ 10⁹', 'Only one valid answer exists'],
    testCases: [
      { input: '[2,7,11,15]\n9', expected: '[0,1]', hidden: false },
      { input: '[3,2,4]\n6', expected: '[1,2]', hidden: false },
      { input: '[3,3]\n6', expected: '[0,1]', hidden: true },
    ],
    hints: [
      'Try using a hash map for O(n) time complexity.',
      'For each element, check if the complement (target - element) exists in the map.',
    ],
    timeLimit: 30 * 60,
  },
  {
    id: 'reverse-string',
    title: 'Reverse a String',
    difficulty: 'easy',
    category: 'Strings',
    description: 'Write a function that reverses a string. The input is given as an array of characters.',
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]', explanation: '' },
    ],
    constraints: ['1 ≤ s.length ≤ 10⁵', 's[i] is a printable ASCII character'],
    testCases: [
      { input: '["h","e","l","l","o"]', expected: '["o","l","l","e","h"]', hidden: false },
    ],
    hints: ['Use two pointers.'],
    timeLimit: 20 * 60,
  },
];

type RunStatus = 'idle' | 'running' | 'success' | 'error';

export const CodingInterviewPage: React.FC = () => {
  const { resolvedTheme } = useTheme();
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].defaultCode);
  const [selectedProblem, setSelectedProblem] = useState(SAMPLE_PROBLEMS[0]);
  const [runStatus, setRunStatus] = useState<RunStatus>('idle');
  const [output, setOutput] = useState('');
  const [testResults, setTestResults] = useState<{ passed: boolean; input: string; expected: string; got: string }[]>([]);
  const [timeLeft, setTimeLeft] = useState(selectedProblem.timeLimit);
  const [showHints, setShowHints] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [timerStarted, setTimerStarted] = useState(false);

  const startTimer = () => {
    if (timerStarted) return;
    setTimerStarted(true);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          toast.error('Time is up!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const runCode = async () => {
    startTimer();
    setRunStatus('running');
    setOutput('');
    setTestResults([]);

    // Simulate code execution with Judge0 (in real app would call API)
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock results
    const visibleTests = selectedProblem.testCases.filter(t => !t.hidden);
    const results = visibleTests.map(tc => ({
      passed: Math.random() > 0.3,
      input: tc.input,
      expected: tc.expected,
      got: Math.random() > 0.3 ? tc.expected : '[wrong_answer]',
    }));

    setTestResults(results);
    setOutput(results.map((r, i) => `Test ${i + 1}: ${r.passed ? 'PASSED ✓' : 'FAILED ✗'}`).join('\n'));
    setRunStatus(results.every(r => r.passed) ? 'success' : 'error');
    toast[results.every(r => r.passed) ? 'success' : 'error'](
      results.every(r => r.passed) ? 'All visible tests passed!' : 'Some tests failed. Check output.'
    );
  };

  const submitCode = async () => {
    startTimer();
    setSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 2500));
    setSubmitting(false);
    const passed = Math.random() > 0.4;
    toast[passed ? 'success' : 'error'](
      passed ? `✓ Accepted! All test cases passed.` : '✗ Wrong Answer on hidden test case.'
    );
  };

  const handleLanguageChange = (langId: string) => {
    const lang = LANGUAGES.find(l => l.id === langId)!;
    setSelectedLang(lang);
    setCode(lang.defaultCode);
  };

  const handleProblemChange = (id: string) => {
    const problem = SAMPLE_PROBLEMS.find(p => p.id === id)!;
    setSelectedProblem(problem);
    setTimeLeft(problem.timeLimit);
    setTimerStarted(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setRunStatus('idle');
    setOutput('');
    setTestResults([]);
    setShowHints([]);
  };

  const revealHint = (idx: number) => {
    if (!showHints.includes(idx)) {
      setShowHints(prev => [...prev, idx]);
    }
  };

  const diffColor: Record<string, string> = {
    easy: 'text-green-500',
    medium: 'text-yellow-500',
    hard: 'text-red-500',
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex-shrink-0">
        <select
          value={selectedProblem.id}
          onChange={e => handleProblemChange(e.target.value)}
          className="text-sm bg-transparent text-slate-700 dark:text-slate-300 font-medium focus:outline-none cursor-pointer"
          id="problem-select"
        >
          {SAMPLE_PROBLEMS.map(p => (
            <option key={p.id} value={p.id}>{p.title}</option>
          ))}
        </select>
        <Badge variant={selectedProblem.difficulty === 'easy' ? 'green' : selectedProblem.difficulty === 'medium' ? 'yellow' : 'red'}>
          {selectedProblem.difficulty}
        </Badge>
        <Badge variant="gray">{selectedProblem.category}</Badge>

        <div className="ml-auto flex items-center gap-3">
          <div className={`flex items-center gap-1.5 font-mono text-sm font-bold px-3 py-1.5 rounded-lg ${
            timeLeft < 300 ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
          }`}>
            <Clock className="w-4 h-4" />
            {formatTime(timeLeft)}
          </div>
          <select
            value={selectedLang.id}
            onChange={e => handleLanguageChange(e.target.value)}
            className="text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg focus:outline-none cursor-pointer"
            id="language-select"
          >
            {LANGUAGES.map(l => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
          <Button
            size="sm"
            variant="secondary"
            icon={<Play className="w-4 h-4" />}
            onClick={runCode}
            loading={runStatus === 'running'}
            id="run-code-btn"
          >
            Run
          </Button>
          <Button
            size="sm"
            icon={<Send className="w-4 h-4" />}
            onClick={submitCode}
            loading={submitting}
            id="submit-code-btn"
          >
            Submit
          </Button>
        </div>
      </div>

      {/* Main split */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Problem description */}
        <div className="w-[40%] overflow-y-auto border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{selectedProblem.title}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">
              {selectedProblem.description}
            </p>
          </div>

          {/* Examples */}
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2 text-sm">Examples</h3>
            {selectedProblem.examples.map((ex, i) => (
              <div key={i} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 mb-2 text-sm font-mono">
                <p className="text-slate-600 dark:text-slate-400 mb-1"><strong>Input:</strong> {ex.input}</p>
                <p className="text-slate-600 dark:text-slate-400 mb-1"><strong>Output:</strong> {ex.output}</p>
                {ex.explanation && <p className="text-slate-500 text-xs">{ex.explanation}</p>}
              </div>
            ))}
          </div>

          {/* Constraints */}
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2 text-sm">Constraints</h3>
            <ul className="space-y-1">
              {selectedProblem.constraints.map((c, i) => (
                <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0" />
                  {c}
                </li>
              ))}
            </ul>
          </div>

          {/* Hints */}
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-1">
              <Lightbulb className="w-4 h-4 text-yellow-500" /> Hints
            </h3>
            {selectedProblem.hints.map((hint, i) => (
              <div key={i} className="mb-2">
                {showHints.includes(i) ? (
                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                    <p className="text-sm text-amber-700 dark:text-amber-400">💡 {hint}</p>
                  </div>
                ) : (
                  <button
                    onClick={() => revealHint(i)}
                    className="text-sm text-blue-600 hover:text-blue-700 underline"
                    id={`hint-${i}`}
                  >
                    Reveal Hint {i + 1}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Editor + Output */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Code Editor */}
          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={selectedLang.id === 'cpp' ? 'cpp' : selectedLang.id}
              value={code}
              onChange={val => setCode(val || '')}
              theme={resolvedTheme === 'dark' ? 'vs-dark' : 'light'}
              options={{
                fontSize: 14,
                fontFamily: 'JetBrains Mono, Fira Code, monospace',
                minimap: { enabled: false },
                lineNumbers: 'on',
                wordWrap: 'on',
                padding: { top: 16, bottom: 16 },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorBlinking: 'smooth',
                tabSize: 2,
              }}
            />
          </div>

          {/* Output Panel */}
          <div className="h-48 border-t border-slate-200 dark:border-slate-700 bg-slate-900 overflow-y-auto flex-shrink-0">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-700">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Output</span>
              {runStatus !== 'idle' && (
                <div className={`flex items-center gap-1 text-xs font-medium ml-auto ${
                  runStatus === 'running' ? 'text-yellow-400' :
                  runStatus === 'success' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {runStatus === 'running' && <div className="w-3 h-3 border border-yellow-400 border-t-transparent rounded-full animate-spin" />}
                  {runStatus === 'success' && <CheckCircle2 className="w-3 h-3" />}
                  {runStatus === 'error' && <XCircle className="w-3 h-3" />}
                  {runStatus === 'running' ? 'Running...' : runStatus === 'success' ? 'All Passed' : 'Failed'}
                </div>
              )}
            </div>

            <div className="p-4">
              {testResults.length > 0 ? (
                <div className="space-y-2">
                  {testResults.map((r, i) => (
                    <div key={i} className={`p-2 rounded-lg text-xs font-mono ${
                      r.passed ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                    }`}>
                      <div className="flex items-center gap-2">
                        {r.passed ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>Test Case {i + 1}: {r.passed ? 'PASSED' : 'FAILED'}</span>
                      </div>
                      {!r.passed && (
                        <div className="mt-1 pl-5 text-slate-400">
                          <p>Input: {r.input}</p>
                          <p>Expected: {r.expected}</p>
                          <p>Got: {r.got}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-xs font-mono">
                  {runStatus === 'running' ? 'Executing your code...' : '// Click "Run" to test your code'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, FileText, CheckCircle2, Trash2, Code2, Briefcase,
  GraduationCap, Lightbulb, Play, Loader2, AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, Badge, ProgressBar } from '@/components/common/Card';
import toast from 'react-hot-toast';

interface ParsedResume {
  skills: string[];
  experience: { company: string; role: string; duration: string; technologies: string[] }[];
  education: { institution: string; degree: string; year: string }[];
  projects: { name: string; description: string; technologies: string[] }[];
  summary: string;
}

const mockResume: ParsedResume = {
  skills: ['Python', 'FastAPI', 'React', 'TypeScript', 'AWS', 'DynamoDB', 'Docker', 'Redis', 'PostgreSQL', 'Machine Learning', 'TensorFlow', 'Git'],
  experience: [
    { company: 'Tech Corp', role: 'Software Engineer', duration: '2 years', technologies: ['Python', 'FastAPI', 'PostgreSQL'] },
    { company: 'StartupXYZ', role: 'Full Stack Developer', duration: '1 year', technologies: ['React', 'Node.js', 'MongoDB'] },
  ],
  education: [
    { institution: 'IIT Bombay', degree: 'B.Tech Computer Science', year: '2022' },
  ],
  projects: [
    { name: 'AI Chatbot', description: 'Built an ML-powered chatbot', technologies: ['Python', 'TensorFlow', 'FastAPI'] },
    { name: 'E-Commerce Platform', description: 'Full-stack shopping app', technologies: ['React', 'Node.js', 'MongoDB'] },
  ],
  summary: 'Experienced full-stack developer with 3+ years building scalable web applications using Python, React, and AWS cloud services.',
};

const generatedQuestions = [
  'You listed TensorFlow in your skills. Can you explain how you used it in your AI Chatbot project?',
  'How did you handle database optimization at Tech Corp with PostgreSQL?',
  'Tell me about a challenging problem you faced while building the E-Commerce Platform.',
  'How do you approach deploying applications on AWS? What services have you used?',
  'What was your most complex FastAPI implementation? How did you handle authentication?',
];

type UploadState = 'idle' | 'uploading' | 'parsing' | 'done' | 'error';

export const ResumeAnalysisPage: React.FC = () => {
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const [resume, setResume] = useState<ParsedResume | null>(null);
  const [showQuestions, setShowQuestions] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file only');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5 MB');
      return;
    }

    setFileName(file.name);
    setUploadState('uploading');
    setProgress(0);

    // Simulate upload progress
    for (let p = 0; p <= 100; p += 10) {
      await new Promise(r => setTimeout(r, 100));
      setProgress(p);
    }

    setUploadState('parsing');

    // Simulate AI parsing
    await new Promise(r => setTimeout(r, 2500));

    setResume(mockResume);
    setUploadState('done');
    toast.success('Resume analyzed successfully!');
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: uploadState !== 'idle' && uploadState !== 'error',
  });

  const reset = () => {
    setUploadState('idle');
    setResume(null);
    setProgress(0);
    setFileName('');
    setShowQuestions(false);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Resume Analysis</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Upload your resume and get AI-generated interview questions tailored to your experience
        </p>
      </div>

      {/* Upload Zone */}
      {uploadState === 'idle' || uploadState === 'error' ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 ${
            isDragActive
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-slate-300 dark:border-slate-600 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
          id="resume-dropzone"
        >
          <input {...getInputProps()} id="resume-file-input" />
          <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mx-auto mb-4">
            <Upload className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            {isDragActive ? 'Drop your resume here' : 'Upload your resume'}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
            Drag & drop your PDF resume or click to browse
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-slate-400">
            <span>✓ PDF format</span>
            <span>✓ Max 5 MB</span>
            <span>✓ Secure & private</span>
          </div>
        </div>
      ) : (
        <Card>
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
              uploadState === 'done' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-blue-100 dark:bg-blue-900/30'
            }`}>
              {uploadState === 'done'
                ? <CheckCircle2 className="w-6 h-6 text-green-600" />
                : <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{fileName}</p>
                {uploadState === 'done' && (
                  <button onClick={reset} className="text-slate-400 hover:text-red-500 transition-colors ml-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                {uploadState === 'uploading' && 'Uploading...'}
                {uploadState === 'parsing' && '🤖 AI is analyzing your resume...'}
                {uploadState === 'done' && '✓ Analysis complete'}
              </div>
              {uploadState !== 'done' && (
                <ProgressBar value={uploadState === 'parsing' ? 65 : progress} color="blue" />
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Results */}
      <AnimatePresence>
        {resume && uploadState === 'done' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Summary */}
            <Card className="bg-gradient-to-br from-blue-50 to-violet-50 dark:from-blue-900/20 dark:to-violet-900/20 border-blue-200 dark:border-blue-800">
              <h2 className="font-semibold text-slate-900 dark:text-white mb-2">Professional Summary</h2>
              <p className="text-sm text-slate-700 dark:text-slate-300">{resume.summary}</p>
            </Card>

            {/* Skills */}
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Code2 className="w-5 h-5 text-blue-500" />
                <h2 className="font-semibold text-slate-900 dark:text-white">Extracted Skills</h2>
                <Badge variant="blue">{resume.skills.length} found</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {resume.skills.map((skill) => (
                  <span key={skill} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-default">
                    {skill}
                  </span>
                ))}
              </div>
            </Card>

            {/* Experience + Education */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <Briefcase className="w-5 h-5 text-purple-500" />
                  <h2 className="font-semibold text-slate-900 dark:text-white">Work Experience</h2>
                </div>
                <div className="space-y-4">
                  {resume.experience.map((exp, i) => (
                    <div key={i} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                      <p className="font-medium text-slate-900 dark:text-white text-sm">{exp.role}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{exp.company} • {exp.duration}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {exp.technologies.map(t => <Badge key={t} variant="gray">{t}</Badge>)}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <GraduationCap className="w-5 h-5 text-green-500" />
                  <h2 className="font-semibold text-slate-900 dark:text-white">Education & Projects</h2>
                </div>
                <div className="space-y-3 mb-4">
                  {resume.education.map((edu, i) => (
                    <div key={i} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                      <p className="font-medium text-slate-900 dark:text-white text-sm">{edu.degree}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{edu.institution} • {edu.year}</p>
                    </div>
                  ))}
                </div>
                {resume.projects.map((proj, i) => (
                  <div key={i} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl mb-2">
                    <p className="font-medium text-slate-900 dark:text-white text-sm">{proj.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{proj.description}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {proj.technologies.map(t => <Badge key={t} variant="blue">{t}</Badge>)}
                    </div>
                  </div>
                ))}
              </Card>
            </div>

            {/* AI Questions */}
            <Card>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  <h2 className="font-semibold text-slate-900 dark:text-white">AI-Generated Interview Questions</h2>
                  <Badge variant="yellow">{generatedQuestions.length} questions</Badge>
                </div>
                <Button
                  size="sm"
                  variant={showQuestions ? 'secondary' : 'primary'}
                  onClick={() => setShowQuestions(!showQuestions)}
                  id="toggle-questions-btn"
                >
                  {showQuestions ? 'Hide Questions' : 'Generate Questions'}
                </Button>
              </div>

              <AnimatePresence>
                {showQuestions && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3"
                  >
                    {generatedQuestions.map((q, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group"
                      >
                        <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <p className="text-sm text-slate-700 dark:text-slate-300 flex-1">{q}</p>
                      </motion.div>
                    ))}
                    <div className="pt-2">
                      <Button
                        icon={<Play className="w-4 h-4" />}
                        onClick={() => toast.success('Starting resume-based interview session...')}
                        id="start-resume-interview"
                      >
                        Start Resume-Based Interview
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

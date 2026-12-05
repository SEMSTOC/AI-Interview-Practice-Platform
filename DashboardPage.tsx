import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3, Mic, Code2, FileText, Trophy, Target,
  Clock, TrendingUp, Play, ChevronRight, Star, Zap,
  Brain, Award, Calendar, ArrowRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import { StatCard, Card, Badge, ProgressBar, ScoreRing, EmptyState } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { DashboardStats, PerformanceTrend, InterviewCategory, CATEGORY_LABELS } from '@/types';

// Mock data for demonstration
const mockStats: DashboardStats = {
  totalInterviews: 24,
  averageScore: 78,
  totalTime: 18600,
  categoriesExplored: 8,
  streakDays: 5,
  improvementRate: 12,
  weeklyGoal: 5,
  weeklyCompleted: 3,
};

const mockTrend: PerformanceTrend[] = [
  { date: 'Mon', score: 62, interviews: 1 },
  { date: 'Tue', score: 68, interviews: 2 },
  { date: 'Wed', score: 71, interviews: 1 },
  { date: 'Thu', score: 75, interviews: 3 },
  { date: 'Fri', score: 78, interviews: 2 },
  { date: 'Sat', score: 82, interviews: 2 },
  { date: 'Sun', score: 85, interviews: 1 },
];

const radarData = [
  { skill: 'Technical', score: 82 },
  { skill: 'Communication', score: 74 },
  { skill: 'Problem Solving', score: 88 },
  { skill: 'Confidence', score: 65 },
  { skill: 'Grammar', score: 90 },
  { skill: 'Relevance', score: 78 },
];

const recentInterviews = [
  { id: '1', category: 'python' as InterviewCategory, difficulty: 'intermediate', score: 85, date: '2025-07-04', duration: 22 },
  { id: '2', category: 'aws-cloud' as InterviewCategory, difficulty: 'beginner', score: 72, date: '2025-07-03', duration: 18 },
  { id: '3', category: 'hr' as InterviewCategory, difficulty: 'intermediate', score: 90, date: '2025-07-02', duration: 15 },
  { id: '4', category: 'machine-learning' as InterviewCategory, difficulty: 'advanced', score: 68, date: '2025-07-01', duration: 30 },
];

const quickStart = [
  { label: 'HR Interview', category: 'hr', icon: <Target className="w-5 h-5" />, color: 'from-green-500 to-teal-600' },
  { label: 'Technical', category: 'technical', icon: <Brain className="w-5 h-5" />, color: 'from-blue-500 to-cyan-600' },
  { label: 'Coding', category: 'coding', icon: <Code2 className="w-5 h-5" />, color: 'from-violet-500 to-purple-600' },
  { label: 'Behavioral', category: 'behavioral', icon: <Star className="w-5 h-5" />, color: 'from-orange-500 to-amber-600' },
];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const getDifficultyBadge = (d: string) => {
    const variants: Record<string, 'green' | 'yellow' | 'red'> = {
      beginner: 'green', intermediate: 'yellow', advanced: 'red',
    };
    return <Badge variant={variants[d] || 'gray'}>{d}</Badge>;
  };

  const getScoreColor = (s: number) => s >= 80 ? 'text-green-600' : s >= 60 ? 'text-yellow-600' : 'text-red-500';

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {greeting}, {user?.name?.split(' ')[0] || 'there'}! 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            You're on a <span className="font-semibold text-blue-600">{mockStats.streakDays}-day streak</span> — keep it up!
          </p>
        </div>
        <Button
          icon={<Play className="w-4 h-4" />}
          onClick={() => navigate('/interview')}
          id="start-interview-btn"
        >
          Start Interview
        </Button>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <StatCard
          title="Total Interviews"
          value={mockStats.totalInterviews}
          change={8}
          icon={<BarChart3 className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="Average Score"
          value={mockStats.averageScore}
          change={mockStats.improvementRate}
          icon={<Trophy className="w-6 h-6" />}
          color="green"
          suffix="%"
        />
        <StatCard
          title="Practice Time"
          value={formatTime(mockStats.totalTime)}
          icon={<Clock className="w-6 h-6" />}
          color="purple"
        />
        <StatCard
          title="Categories"
          value={mockStats.categoriesExplored}
          icon={<Target className="w-6 h-6" />}
          color="orange"
          suffix="/14"
        />
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-semibold text-slate-900 dark:text-white">Performance Trend</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Last 7 days</p>
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full">
                <TrendingUp className="w-4 h-4" />
                +{mockStats.improvementRate}%
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={mockTrend}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-700" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    fontSize: '13px',
                  }}
                  formatter={(v) => [`${v}%`, 'Score']}
                />
                <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2.5}
                  fill="url(#scoreGrad)" dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Skill Radar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Card className="h-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900 dark:text-white">Skill Breakdown</h2>
              <Badge variant="blue">Overall: {mockStats.averageScore}%</Badge>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" className="dark:stroke-slate-700" />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      {/* Quick Start + Weekly Goal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Start */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900 dark:text-white">Quick Start</h2>
              <Link to="/interview" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {quickStart.map((item, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 * i + 0.3 }}
                  onClick={() => navigate(`/interview?category=${item.category}`)}
                  className="group flex items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all duration-200 text-left"
                  id={`quick-start-${item.category}`}
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    {item.icon}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white text-sm">{item.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Start now</p>
                  </div>
                  <ArrowRight className="w-4 h-4 ml-auto text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                </motion.button>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Weekly Goal */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Card className="h-full flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-yellow-500" />
              <h2 className="font-semibold text-slate-900 dark:text-white">Weekly Goal</h2>
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {mockStats.weeklyCompleted} / {mockStats.weeklyGoal} interviews
              </span>
              <span className="text-sm font-semibold text-blue-600">
                {Math.round((mockStats.weeklyCompleted / mockStats.weeklyGoal) * 100)}%
              </span>
            </div>
            <ProgressBar
              value={mockStats.weeklyCompleted}
              max={mockStats.weeklyGoal}
              color="purple"
            />

            <div className="mt-6 flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">This Week</span>
              </div>
              <div className="flex gap-2">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 h-8 rounded-lg ${
                      i < mockStats.weeklyCompleted
                        ? 'bg-gradient-to-t from-blue-600 to-blue-400'
                        : 'bg-slate-100 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-1">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                  <span key={i} className="text-xs text-slate-400 flex-1 text-center">{d}</span>
                ))}
              </div>
            </div>

            <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <p className="text-xs text-amber-700 dark:text-amber-400">
                {mockStats.weeklyGoal - mockStats.weeklyCompleted} more to complete your weekly goal!
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent Interviews */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card padding="none">
          <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
            <h2 className="font-semibold text-slate-900 dark:text-white">Recent Interviews</h2>
            <Link to="/analytics" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
              View history <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {recentInterviews.length === 0 ? (
            <EmptyState
              icon={<Mic className="w-8 h-8" />}
              title="No interviews yet"
              description="Start your first practice interview to see your history here"
              action={
                <Button onClick={() => navigate('/interview')} icon={<Play className="w-4 h-4" />}>
                  Start Interview
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {recentInterviews.map((interview, i) => (
                <div key={interview.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white text-sm">
                      {CATEGORY_LABELS[interview.category]}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {getDifficultyBadge(interview.difficulty)}
                      <span className="text-xs text-slate-400">{interview.duration} min</span>
                      <span className="text-xs text-slate-400">{interview.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <ScoreRing score={interview.score} size="sm" />
                    <Link
                      to={`/interview/${interview.id}/review`}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Button variant="ghost" size="sm">Review</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>

      {/* Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        <Card className="bg-gradient-to-br from-blue-600 to-violet-700 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg mb-1">🎯 AI Recommendation</h2>
              <p className="text-blue-100 text-sm">
                Based on your recent performance, we recommend practicing <strong>System Design</strong> and <strong>Database Management</strong> to improve your overall score.
              </p>
              <div className="flex gap-3 mt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/interview?category=dbms')}
                  id="rec-dbms-btn"
                >
                  DBMS Interview
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/10"
                  onClick={() => navigate('/interview?category=technical')}
                >
                  System Design
                </Button>
              </div>
            </div>
            <div className="hidden sm:block">
              <Brain className="w-16 h-16 text-white/20" />
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

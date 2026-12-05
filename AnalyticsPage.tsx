import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, LineChart, Line, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Card, Badge, ProgressBar } from '@/components/common/Card';
import { TrendingUp, TrendingDown, Award, Target, Clock } from 'lucide-react';

const performanceTrend = [
  { month: 'Jan', score: 58, interviews: 3 },
  { month: 'Feb', score: 63, interviews: 5 },
  { month: 'Mar', score: 68, interviews: 4 },
  { month: 'Apr', score: 71, interviews: 6 },
  { month: 'May', score: 75, interviews: 8 },
  { month: 'Jun', score: 78, interviews: 7 },
  { month: 'Jul', score: 85, interviews: 5 },
];

const categoryData = [
  { category: 'Python', score: 88, count: 6 },
  { category: 'AWS', score: 72, count: 4 },
  { category: 'HR', score: 90, count: 5 },
  { category: 'Behavioral', score: 82, count: 4 },
  { category: 'DBMS', score: 65, count: 3 },
  { category: 'Networks', score: 58, count: 2 },
];

const weakAreas = [
  { topic: 'Operating Systems', score: 52, count: 2, trend: 'up' },
  { topic: 'Computer Networks', score: 58, count: 3, trend: 'up' },
  { topic: 'System Design', score: 61, count: 4, trend: 'stable' },
  { topic: 'Algorithm Complexity', score: 63, count: 3, trend: 'down' },
];

const radarData = [
  { skill: 'Technical Accuracy', score: 78 },
  { skill: 'Communication', score: 85 },
  { skill: 'Problem Solving', score: 72 },
  { skill: 'Confidence', score: 65 },
  { skill: 'Professionalism', score: 88 },
  { skill: 'Grammar', score: 90 },
];

const scoreDistribution = [
  { name: 'Excellent (80-100)', value: 8, color: '#22c55e' },
  { name: 'Good (65-79)', value: 10, color: '#3b82f6' },
  { name: 'Average (50-64)', value: 5, color: '#f59e0b' },
  { name: 'Needs Work (<50)', value: 1, color: '#ef4444' },
];

const responseTimeData = [
  { question: 'Q1', time: 45 },
  { question: 'Q2', time: 92 },
  { question: 'Q3', time: 38 },
  { question: 'Q4', time: 120 },
  { question: 'Q5', time: 55 },
  { question: 'Q6', time: 78 },
  { question: 'Q7', time: 44 },
];

const CHART_COLORS = { primary: '#3b82f6', success: '#22c55e', warning: '#f59e0b', danger: '#ef4444' };

export const AnalyticsPage: React.FC = () => {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Track your progress and identify areas for improvement</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Interviews', value: '24', icon: <Target className="w-5 h-5" />, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20', change: '+8' },
          { label: 'Average Score', value: '78%', icon: <Award className="w-5 h-5" />, color: 'text-green-500 bg-green-50 dark:bg-green-900/20', change: '+12%' },
          { label: 'Total Practice Time', value: '31h 20m', icon: <Clock className="w-5 h-5" />, color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20', change: '+5h' },
          { label: 'Improvement Rate', value: '+24%', icon: <TrendingUp className="w-5 h-5" />, color: 'text-orange-500 bg-orange-50 dark:bg-orange-900/20', change: 'this month' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
                {stat.icon}
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{stat.label}</p>
              <p className="text-xs text-green-600 font-medium mt-1">{stat.change}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Performance Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white mb-5">Score Progression (7 Months)</h2>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={performanceTrend}>
                <defs>
                  <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} />
                <Tooltip formatter={(v) => [`${v}%`, 'Score']} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2.5} fill="url(#grad1)"
                  dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Score Distribution */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="h-full">
            <h2 className="font-semibold text-slate-900 dark:text-white mb-5">Score Distribution</h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={scoreDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                  dataKey="value" stroke="none">
                  {scoreDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`${v} interviews`, '']} contentStyle={{ borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {scoreDistribution.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                  <span className="text-slate-600 dark:text-slate-400 flex-1">{item.name}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Category Performance + Skill Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white mb-5">Performance by Category</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} width={70} />
                <Tooltip formatter={(v) => [`${v}%`, 'Score']} contentStyle={{ borderRadius: '12px' }} />
                <Bar dataKey="score" fill="#3b82f6" radius={[0, 6, 6, 0]}>
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.score >= 80 ? '#22c55e' : entry.score >= 65 ? '#3b82f6' : '#f59e0b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white mb-5">Skill Breakdown</h2>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      {/* Weak Areas + Response Time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Areas Needing Improvement</h2>
            <div className="space-y-4">
              {weakAreas.map((area, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{area.topic}</span>
                    <div className="flex items-center gap-2">
                      {area.trend === 'up' ? (
                        <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                      ) : area.trend === 'down' ? (
                        <TrendingDown className="w-3.5 h-3.5 text-red-500" />
                      ) : (
                        <span className="w-3.5 h-3.5 text-slate-400">—</span>
                      )}
                      <span className={`text-sm font-bold ${area.score >= 65 ? 'text-yellow-600' : 'text-red-500'}`}>
                        {area.score}%
                      </span>
                    </div>
                  </div>
                  <ProgressBar value={area.score} color={area.score >= 65 ? 'orange' : 'orange'} size="sm" />
                  <p className="text-xs text-slate-400 mt-0.5">{area.count} attempts</p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white mb-5">Average Response Time</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Seconds per question (lower is better)</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={responseTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="question" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} />
                <Tooltip formatter={(v) => [`${v}s`, 'Response Time']} contentStyle={{ borderRadius: '12px' }} />
                <Bar dataKey="time" fill="#8b5cf6" radius={[6, 6, 0, 0]}>
                  {responseTimeData.map((entry, i) => (
                    <Cell key={i} fill={entry.time > 90 ? '#ef4444' : entry.time > 60 ? '#f59e0b' : '#8b5cf6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      {/* Interview History table */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card padding="none">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <h2 className="font-semibold text-slate-900 dark:text-white">Interview History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="table-auto w-full text-sm">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">Date</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">Category</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">Difficulty</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">Score</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">Duration</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">Mode</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { date: 'Jul 4, 2025', cat: 'Python', diff: 'Intermediate', score: 85, time: '22 min', mode: 'Text' },
                  { date: 'Jul 3, 2025', cat: 'AWS Cloud', diff: 'Beginner', score: 72, time: '18 min', mode: 'Voice' },
                  { date: 'Jul 2, 2025', cat: 'HR Interview', diff: 'Intermediate', score: 90, time: '15 min', mode: 'Text' },
                  { date: 'Jul 1, 2025', cat: 'ML', diff: 'Advanced', score: 68, time: '30 min', mode: 'Text' },
                  { date: 'Jun 30, 2025', cat: 'DBMS', diff: 'Intermediate', score: 74, time: '25 min', mode: 'Voice' },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700/50">{row.date}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-700/50">{row.cat}</td>
                    <td className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
                      <Badge variant={row.diff === 'Beginner' ? 'green' : row.diff === 'Intermediate' ? 'yellow' : 'red'}>
                        {row.diff}
                      </Badge>
                    </td>
                    <td className={`px-4 py-3 font-bold border-b border-slate-100 dark:border-slate-700/50 ${row.score >= 80 ? 'text-green-600' : row.score >= 65 ? 'text-yellow-600' : 'text-red-500'}`}>
                      {row.score}%
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700/50">{row.time}</td>
                    <td className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
                      <Badge variant="purple">{row.mode}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

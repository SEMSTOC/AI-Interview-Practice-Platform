import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users, BarChart3, Activity, Shield, Search, Trash2,
  ChevronDown, TrendingUp, MessageSquare, Clock,
  Server, Database, Cpu, CheckCircle2, AlertCircle,
  UserCheck, UserX, RefreshCw, MoreVertical, Eye,
} from 'lucide-react';
import { Card, Badge } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import toast from 'react-hot-toast';

// Mock admin data
const mockStats = {
  totalUsers: 1248,
  activeToday: 87,
  totalInterviews: 9342,
  interviewsToday: 143,
  avgScore: 74,
  newUsersThisWeek: 92,
};

const userGrowth = [
  { date: 'Mon', users: 18 }, { date: 'Tue', users: 24 },
  { date: 'Wed', users: 31 }, { date: 'Thu', users: 22 },
  { date: 'Fri', users: 28 }, { date: 'Sat', users: 15 },
  { date: 'Sun', users: 20 },
];

const categoryBreakdown = [
  { cat: 'Python', count: 1840 }, { cat: 'HR', count: 1620 },
  { cat: 'AWS', count: 980 }, { cat: 'Behavioral', count: 1200 },
  { cat: 'DBMS', count: 740 }, { cat: 'ML', count: 860 },
];

const mockUsers = [
  { id: '1', name: 'Arjun Sharma', email: 'arjun@example.com', role: 'user', interviews: 24, score: 82, status: 'active', joined: '2025-01-15' },
  { id: '2', name: 'Priya Nair', email: 'priya@example.com', role: 'user', interviews: 18, score: 75, status: 'active', joined: '2025-02-20' },
  { id: '3', name: 'Rohit Verma', email: 'rohit@example.com', role: 'admin', interviews: 5, score: 90, status: 'active', joined: '2024-11-10' },
  { id: '4', name: 'Sneha Gupta', email: 'sneha@example.com', role: 'user', interviews: 31, score: 68, status: 'inactive', joined: '2025-03-05' },
  { id: '5', name: 'Aditya Rao', email: 'aditya@example.com', role: 'user', interviews: 12, score: 88, status: 'active', joined: '2025-04-12' },
  { id: '6', name: 'Kavya Reddy', email: 'kavya@example.com', role: 'user', interviews: 7, score: 71, status: 'active', joined: '2025-05-01' },
];

const systemHealth = [
  { name: 'API Server', status: 'operational', latency: '24ms', icon: <Server className="w-4 h-4" /> },
  { name: 'Database', status: 'operational', latency: '8ms', icon: <Database className="w-4 h-4" /> },
  { name: 'AI Service', status: 'degraded', latency: '340ms', icon: <Cpu className="w-4 h-4" /> },
  { name: 'Voice Engine', status: 'operational', latency: '62ms', icon: <Activity className="w-4 h-4" /> },
];

type AdminTab = 'overview' | 'users' | 'health';

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');

  const filteredUsers = mockUsers.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const tabs = [
    { id: 'overview' as AdminTab, label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'users' as AdminTab, label: 'Users', icon: <Users className="w-4 h-4" /> },
    { id: 'health' as AdminTab, label: 'System Health', icon: <Activity className="w-4 h-4" /> },
  ];

  const statCards = [
    { label: 'Total Users', value: mockStats.totalUsers.toLocaleString(), icon: <Users className="w-5 h-5" />, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20', change: `+${mockStats.newUsersThisWeek} this week` },
    { label: 'Active Today', value: mockStats.activeToday, icon: <Activity className="w-5 h-5" />, color: 'text-green-500 bg-green-50 dark:bg-green-900/20', change: 'unique sessions' },
    { label: 'Total Interviews', value: mockStats.totalInterviews.toLocaleString(), icon: <MessageSquare className="w-5 h-5" />, color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20', change: `+${mockStats.interviewsToday} today` },
    { label: 'Avg Score', value: `${mockStats.avgScore}%`, icon: <TrendingUp className="w-5 h-5" />, color: 'text-orange-500 bg-orange-50 dark:bg-orange-900/20', change: 'platform average' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-6 h-6 text-red-500" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Panel</h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400">Manage users, monitor performance, and maintain system health</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<RefreshCw className="w-4 h-4" />}
          onClick={() => toast.success('Data refreshed!')}
          id="admin-refresh-btn"
        >
          Refresh
        </Button>
      </div>

      {/* Stat Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statCards.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>{s.icon}</div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{s.value}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</p>
              <p className="text-xs text-green-600 font-medium mt-1">{s.change}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        {tabs.map(tab => (
          <button
            key={tab.id}
            id={`admin-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex-1 justify-center ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h2 className="font-semibold text-slate-900 dark:text-white mb-5">New User Registrations (7 days)</h2>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={userGrowth}>
                  <defs>
                    <linearGradient id="usersGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px' }} formatter={(v) => [v, 'New Users']} />
                  <Area type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2.5} fill="url(#usersGrad)"
                    dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            <Card>
              <h2 className="font-semibold text-slate-900 dark:text-white mb-5">Interviews by Category</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={categoryBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="cat" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px' }} formatter={(v) => [v, 'Interviews']} />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Recent Users preview */}
          <Card padding="none">
            <div className="p-5 border-b border-slate-200 dark:border-slate-700">
              <h2 className="font-semibold text-slate-900 dark:text-white">Recent Signups</h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {mockUsers.slice(0, 4).map(u => (
                <div key={u.id} className="flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {u.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{u.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{u.email}</p>
                  </div>
                  <Badge variant={u.role === 'admin' ? 'red' : 'blue'}>{u.role}</Badge>
                  <Badge variant={u.status === 'active' ? 'green' : 'gray'}>{u.status}</Badge>
                  <span className="text-xs text-slate-400">{u.joined}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card padding="none">
            {/* Filters */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Search by name or email…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  leftIcon={<Search className="w-4 h-4" />}
                  id="admin-user-search"
                />
              </div>
              <div className="flex gap-2">
                {(['all', 'user', 'admin'] as const).map(r => (
                  <button
                    key={r}
                    id={`role-filter-${r}`}
                    onClick={() => setRoleFilter(r)}
                    className={`px-3 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                      roleFilter === r
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="table-auto w-full text-sm">
                <thead>
                  <tr>
                    {['User', 'Role', 'Status', 'Interviews', 'Avg Score', 'Joined', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                      <td className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {u.name[0]}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">{u.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
                        <Badge variant={u.role === 'admin' ? 'red' : 'blue'}>{u.role}</Badge>
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
                        <div className={`flex items-center gap-1.5 text-xs font-medium ${u.status === 'active' ? 'text-green-600' : 'text-slate-400'}`}>
                          {u.status === 'active' ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                          {u.status}
                        </div>
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50 text-slate-700 dark:text-slate-300">{u.interviews}</td>
                      <td className={`px-4 py-3 border-b border-slate-100 dark:border-slate-700/50 font-bold ${u.score >= 80 ? 'text-green-600' : u.score >= 65 ? 'text-yellow-600' : 'text-red-500'}`}>
                        {u.score}%
                      </td>
                      <td className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50 text-slate-500 dark:text-slate-400 text-xs">{u.joined}</td>
                      <td className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
                        <div className="flex items-center gap-1">
                          <button
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                            onClick={() => toast(`Viewing profile for ${u.name}`)}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            onClick={() => toast.error(`Delete user ${u.name}? (Demo only)`)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <div className="p-10 text-center text-slate-400">
                  <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p>No users match your search</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
              <span>Showing {filteredUsers.length} of {mockUsers.length} users</span>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-40" disabled>Previous</button>
                <button className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Next</button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Health Tab */}
      {activeTab === 'health' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-slate-900 dark:text-white">Service Status</h2>
              <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-full font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                3/4 Operational
              </div>
            </div>
            <div className="space-y-3">
              {systemHealth.map((svc) => (
                <div key={svc.name} className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    svc.status === 'operational' ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600'
                  }`}>
                    {svc.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white text-sm">{svc.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Latency: {svc.latency}</p>
                  </div>
                  {svc.status === 'operational' ? (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-green-600">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      Operational
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-yellow-600">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Degraded
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Uptime', value: '99.7%', sub: 'Last 30 days', color: 'text-green-600' },
              { label: 'Avg Response', value: '128ms', sub: 'API latency', color: 'text-blue-600' },
              { label: 'Error Rate', value: '0.3%', sub: 'Last 24 hours', color: 'text-orange-600' },
            ].map(m => (
              <Card key={m.label}>
                <p className={`text-3xl font-bold ${m.color}`}>{m.value}</p>
                <p className="font-medium text-slate-900 dark:text-white text-sm mt-1">{m.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.sub}</p>
              </Card>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

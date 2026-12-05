import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, Mail, Phone, MapPin, Link, Github, Lock,
  Camera, Save, Bell, Palette, Target, Sliders, Shield,
  Check, Eye, EyeOff, Edit3, Award, Clock, BarChart3,
} from 'lucide-react';
import { Card, Badge, ProgressBar } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { InterviewCategory, DifficultyLevel, CATEGORY_LABELS } from '@/types';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const CATEGORIES: InterviewCategory[] = [
  'hr', 'technical', 'coding', 'behavioral', 'machine-learning',
  'artificial-intelligence', 'aws-cloud', 'python', 'java', 'cpp',
  'dbms', 'operating-systems', 'computer-networks', 'aptitude',
];

type Tab = 'overview' | 'edit' | 'security' | 'preferences';

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  // Edit form state
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
    linkedIn: user?.linkedIn || '',
    github: user?.github || '',
  });

  // Security form state
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw] = useState({ current: false, next: false });
  const [saving, setSaving] = useState(false);

  // Preferences state
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(user?.preferences?.difficulty || 'intermediate');
  const [selectedCategories, setSelectedCategories] = useState<InterviewCategory[]>(
    user?.preferences?.preferredCategories || []
  );

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <User className="w-4 h-4" /> },
    { id: 'edit', label: 'Edit Profile', icon: <Edit3 className="w-4 h-4" /> },
    { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4" /> },
    { id: 'preferences', label: 'Preferences', icon: <Sliders className="w-4 h-4" /> },
  ];

  const handleSaveProfile = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 900));
    if (user) {
      updateUser({ ...user, ...form });
    }
    setSaving(false);
    toast.success('Profile updated successfully!');
  };

  const handleChangePassword = async () => {
    if (pwForm.next !== pwForm.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.next.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    setSaving(false);
    setPwForm({ current: '', next: '', confirm: '' });
    toast.success('Password changed successfully!');
  };

  const handleSavePreferences = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    if (user) {
      updateUser({
        ...user,
        preferences: { ...user.preferences, difficulty, preferredCategories: selectedCategories },
      });
    }
    setSaving(false);
    toast.success('Preferences saved!');
  };

  const toggleCategory = (cat: InterviewCategory) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const stats = [
    { label: 'Interviews', value: user?.interviewCount || 24, icon: <BarChart3 className="w-5 h-5" />, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Avg Score', value: `${user?.averageScore || 78}%`, icon: <Award className="w-5 h-5" />, color: 'text-green-500 bg-green-50 dark:bg-green-900/20' },
    { label: 'Practice Hours', value: '31h', icon: <Clock className="w-5 h-5" />, color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Streak', value: '5 days', icon: <Target className="w-5 h-5" />, color: 'text-orange-500 bg-orange-50 dark:bg-orange-900/20' },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Profile</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile Card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <button
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 flex items-center justify-center shadow-sm hover:bg-blue-50 dark:hover:bg-slate-600 transition-colors"
                onClick={() => toast('Avatar upload coming soon!', { icon: '📸' })}
              >
                <Camera className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
              </button>
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user?.name || 'User'}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">{user?.email}</p>
              {user?.bio && <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 max-w-md">{user.bio}</p>}
              <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
                <Badge variant={user?.role === 'admin' ? 'red' : 'blue'}>
                  {user?.role === 'admin' ? '🛡️ Admin' : '👤 User'}
                </Badge>
                {user?.isEmailVerified && <Badge variant="green">✓ Verified</Badge>}
                {user?.location && <Badge variant="gray">📍 {user.location}</Badge>}
              </div>
            </div>

            {/* Social links */}
            <div className="flex gap-2">
              {user?.linkedIn && (
                <a href={user.linkedIn} target="_blank" rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
                  <Link className="w-4 h-4" />
                </a>
              )}
              {user?.github && (
                <a href={user.github} target="_blank" rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                  <Github className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat, i) => (
          <Card key={i}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{stat.label}</p>
          </Card>
        ))}
      </motion.div>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              id={`profile-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap flex-1 justify-center',
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        {/* Overview */}
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <Card>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Performance by Category</h3>
              <div className="space-y-3">
                {[
                  { label: 'Python', score: 88 }, { label: 'HR Interview', score: 90 },
                  { label: 'AWS Cloud', score: 72 }, { label: 'DBMS', score: 65 },
                  { label: 'Behavioral', score: 82 },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{item.label}</span>
                      <span className={`text-sm font-bold ${item.score >= 80 ? 'text-green-600' : item.score >= 65 ? 'text-yellow-600' : 'text-red-500'}`}>
                        {item.score}%
                      </span>
                    </div>
                    <ProgressBar value={item.score} color={item.score >= 80 ? 'green' : item.score >= 65 ? 'blue' : 'orange'} size="sm" />
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Account Details</h3>
              <div className="space-y-3">
                {[
                  { icon: <Mail className="w-4 h-4" />, label: 'Email', value: user?.email || '—' },
                  { icon: <Phone className="w-4 h-4" />, label: 'Phone', value: user?.phone || '—' },
                  { icon: <MapPin className="w-4 h-4" />, label: 'Location', value: user?.location || '—' },
                  { icon: <Clock className="w-4 h-4" />, label: 'Member since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—' },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-3 text-sm">
                    <span className="text-slate-400 flex-shrink-0">{row.icon}</span>
                    <span className="text-slate-500 dark:text-slate-400 w-28 flex-shrink-0">{row.label}</span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{row.value}</span>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Edit Profile */}
        {activeTab === 'edit' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-5">Personal Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  leftIcon={<User className="w-4 h-4" />}
                  id="profile-name"
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  leftIcon={<Mail className="w-4 h-4" />}
                  id="profile-email"
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  leftIcon={<Phone className="w-4 h-4" />}
                  placeholder="+1 (555) 000-0000"
                  id="profile-phone"
                />
                <Input
                  label="Location"
                  value={form.location}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  leftIcon={<MapPin className="w-4 h-4" />}
                  placeholder="City, Country"
                  id="profile-location"
                />
                <Input
                  label="LinkedIn URL"
                  value={form.linkedIn}
                  onChange={e => setForm(f => ({ ...f, linkedIn: e.target.value }))}
                  leftIcon={<Link className="w-4 h-4" />}
                  placeholder="https://linkedin.com/in/..."
                  id="profile-linkedin"
                />
                <Input
                  label="GitHub URL"
                  value={form.github}
                  onChange={e => setForm(f => ({ ...f, github: e.target.value }))}
                  leftIcon={<Github className="w-4 h-4" />}
                  placeholder="https://github.com/..."
                  id="profile-github"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                  rows={3}
                  placeholder="Tell us a bit about yourself..."
                  id="profile-bio"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all resize-none"
                />
              </div>
              <div className="flex justify-end mt-5">
                <Button icon={<Save className="w-4 h-4" />} onClick={handleSaveProfile} loading={saving} id="save-profile-btn">
                  Save Changes
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Security */}
        {activeTab === 'security' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <Card>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-5">Change Password</h3>
              <div className="space-y-4 max-w-md">
                <div className="relative">
                  <Input
                    label="Current Password"
                    type={showPw.current ? 'text' : 'password'}
                    value={pwForm.current}
                    onChange={e => setPwForm(f => ({ ...f, current: e.target.value }))}
                    leftIcon={<Lock className="w-4 h-4" />}
                    id="current-password"
                  />
                  <button
                    onClick={() => setShowPw(p => ({ ...p, current: !p.current }))}
                    className="absolute right-3 top-9 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPw.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    label="New Password"
                    type={showPw.next ? 'text' : 'password'}
                    value={pwForm.next}
                    onChange={e => setPwForm(f => ({ ...f, next: e.target.value }))}
                    leftIcon={<Lock className="w-4 h-4" />}
                    id="new-password"
                  />
                  <button
                    onClick={() => setShowPw(p => ({ ...p, next: !p.next }))}
                    className="absolute right-3 top-9 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPw.next ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={pwForm.confirm}
                  onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
                  leftIcon={<Lock className="w-4 h-4" />}
                  id="confirm-password"
                />
                {pwForm.next && (
                  <div className="flex gap-1.5 flex-wrap">
                    {[
                      { label: '8+ chars', ok: pwForm.next.length >= 8 },
                      { label: 'Uppercase', ok: /[A-Z]/.test(pwForm.next) },
                      { label: 'Number', ok: /[0-9]/.test(pwForm.next) },
                    ].map(req => (
                      <span key={req.label} className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${req.ok ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-700'}`}>
                        {req.ok && <Check className="w-3 h-3" />}
                        {req.label}
                      </span>
                    ))}
                  </div>
                )}
                <Button onClick={handleChangePassword} loading={saving} id="change-password-btn">
                  Update Password
                </Button>
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Two-Factor Authentication</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Add an extra layer of security to your account</p>
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <div>
                  <p className="font-medium text-slate-900 dark:text-white text-sm">Authenticator App</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Use an authenticator app to generate codes</p>
                </div>
                <Badge variant="gray">Coming Soon</Badge>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Preferences */}
        {activeTab === 'preferences' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {/* Theme */}
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Palette className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold text-slate-900 dark:text-white">Appearance</h3>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(['light', 'dark', 'system'] as const).map(t => (
                  <button
                    key={t}
                    id={`theme-${t}`}
                    onClick={() => setTheme(t)}
                    className={clsx(
                      'p-3 rounded-xl border-2 text-sm font-medium capitalize transition-all',
                      theme === t
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600'
                        : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    )}
                  >
                    {t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '⚙️'} {t}
                    {theme === t && <Check className="w-3 h-3 inline ml-1" />}
                  </button>
                ))}
              </div>
            </Card>

            {/* Default Difficulty */}
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-green-500" />
                <h3 className="font-semibold text-slate-900 dark:text-white">Default Difficulty</h3>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(['beginner', 'intermediate', 'advanced'] as DifficultyLevel[]).map(d => (
                  <button
                    key={d}
                    id={`pref-difficulty-${d}`}
                    onClick={() => setDifficulty(d)}
                    className={clsx(
                      'p-3 rounded-xl border-2 text-sm font-medium capitalize transition-all',
                      difficulty === d
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600'
                        : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    )}
                  >
                    {d === 'beginner' ? '🟢' : d === 'intermediate' ? '🟡' : '🔴'} {d}
                  </button>
                ))}
              </div>
            </Card>

            {/* Preferred Categories */}
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5 text-purple-500" />
                <h3 className="font-semibold text-slate-900 dark:text-white">Preferred Categories</h3>
                <Badge variant="blue">{selectedCategories.length} selected</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    id={`pref-cat-${cat}`}
                    onClick={() => toggleCategory(cat)}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-sm font-medium border transition-all',
                      selectedCategories.includes(cat)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:border-blue-300'
                    )}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
              <div className="flex justify-end mt-5">
                <Button icon={<Save className="w-4 h-4" />} onClick={handleSavePreferences} loading={saving} id="save-preferences-btn">
                  Save Preferences
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

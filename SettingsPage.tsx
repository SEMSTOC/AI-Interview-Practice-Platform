import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell, Moon, Sun, Globe, Shield, Trash2, Download,
  Volume2, VolumeX, Mail, Smartphone, Monitor,
  ChevronRight, AlertTriangle, Check, Info,
} from 'lucide-react';
import { Card, Badge } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { useTheme } from '@/contexts/ThemeContext';
import toast from 'react-hot-toast';
import clsx from 'clsx';

type SettingsSection = 'notifications' | 'appearance' | 'privacy' | 'account';

interface Toggle {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
  id: string;
}

const ToggleRow: React.FC<Toggle> = ({ label, description, value, onChange, id }) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <div>
      <p className="text-sm font-medium text-slate-900 dark:text-white">{label}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
    </div>
    <button
      id={id}
      onClick={() => onChange(!value)}
      className={clsx(
        'relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0',
        value ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-600'
      )}
    >
      <span className={clsx(
        'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200',
        value ? 'translate-x-5' : 'translate-x-0'
      )} />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [activeSection, setActiveSection] = useState<SettingsSection>('notifications');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Notification settings
  const [notifs, setNotifs] = useState({
    emailSummary: true,
    interviewReminders: true,
    weeklyReport: false,
    productUpdates: true,
    soundAlerts: true,
    pushNotifications: false,
  });

  // Privacy settings
  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    shareProgress: false,
    analyticsOptIn: true,
    cookieTracking: true,
  });

  const sections: { id: SettingsSection; label: string; icon: React.ReactNode }[] = [
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'appearance', label: 'Appearance', icon: <Sun className="w-4 h-4" /> },
    { id: 'privacy', label: 'Privacy & Data', icon: <Shield className="w-4 h-4" /> },
    { id: 'account', label: 'Account', icon: <AlertTriangle className="w-4 h-4" /> },
  ];

  const themeOptions = [
    { value: 'light', label: 'Light', icon: <Sun className="w-5 h-5" />, desc: 'Clean white interface' },
    { value: 'dark', label: 'Dark', icon: <Moon className="w-5 h-5" />, desc: 'Easy on the eyes' },
    { value: 'system', label: 'System', icon: <Monitor className="w-5 h-5" />, desc: 'Follows OS setting' },
  ] as const;

  const handleExportData = async () => {
    toast.loading('Preparing your data export…');
    await new Promise(r => setTimeout(r, 1500));
    toast.dismiss();
    toast.success('Data export ready! Check your email.');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Customize your InterviewAI experience</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Nav */}
        <motion.div
          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
          className="lg:w-52 flex-shrink-0"
        >
          <nav className="space-y-1">
            {sections.map(s => (
              <button
                key={s.id}
                id={`settings-nav-${s.id}`}
                onClick={() => setActiveSection(s.id)}
                className={clsx(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left',
                  activeSection === s.id
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-100'
                )}
              >
                {s.icon}
                {s.label}
                <ChevronRight className={clsx('w-4 h-4 ml-auto transition-transform', activeSection === s.id && 'rotate-90')} />
              </button>
            ))}
          </nav>
        </motion.div>

        {/* Content */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 space-y-4">
          {/* Notifications */}
          {activeSection === 'notifications' && (
            <Card>
              <h2 className="font-semibold text-slate-900 dark:text-white mb-1">Notification Preferences</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Choose how you want to be notified about your activity</p>

              <div className="space-y-1 divide-y divide-slate-100 dark:divide-slate-700">
                <div className="pb-2">
                  <p className="flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                    <Mail className="w-3.5 h-3.5" /> Email
                  </p>
                  <ToggleRow label="Weekly Summary" description="Get a weekly report of your practice performance" value={notifs.weeklyReport} onChange={v => setNotifs(n => ({ ...n, weeklyReport: v }))} id="toggle-weekly-report" />
                  <ToggleRow label="Interview Reminders" description="Remind me to practice if I miss a day" value={notifs.interviewReminders} onChange={v => setNotifs(n => ({ ...n, interviewReminders: v }))} id="toggle-reminders" />
                  <ToggleRow label="Email Digest" description="Daily digest of new questions and tips" value={notifs.emailSummary} onChange={v => setNotifs(n => ({ ...n, emailSummary: v }))} id="toggle-email-digest" />
                  <ToggleRow label="Product Updates" description="New features and announcements" value={notifs.productUpdates} onChange={v => setNotifs(n => ({ ...n, productUpdates: v }))} id="toggle-product-updates" />
                </div>

                <div className="pt-3">
                  <p className="flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                    <Volume2 className="w-3.5 h-3.5" /> In-App
                  </p>
                  <ToggleRow label="Sound Alerts" description="Play sounds for interview events (timer, submission)" value={notifs.soundAlerts} onChange={v => setNotifs(n => ({ ...n, soundAlerts: v }))} id="toggle-sounds" />
                  <ToggleRow label="Push Notifications" description="Browser notifications for reminders" value={notifs.pushNotifications} onChange={v => setNotifs(n => ({ ...n, pushNotifications: v }))} id="toggle-push" />
                </div>
              </div>

              <div className="flex justify-end mt-5">
                <Button onClick={() => toast.success('Notification preferences saved!')} icon={<Check className="w-4 h-4" />} id="save-notifications-btn">
                  Save Preferences
                </Button>
              </div>
            </Card>
          )}

          {/* Appearance */}
          {activeSection === 'appearance' && (
            <div className="space-y-4">
              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-white mb-1">Theme</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Choose your preferred color scheme</p>
                <div className="grid grid-cols-3 gap-3">
                  {themeOptions.map(opt => (
                    <button
                      key={opt.value}
                      id={`theme-option-${opt.value}`}
                      onClick={() => { setTheme(opt.value); toast.success(`Switched to ${opt.label} theme`); }}
                      className={clsx(
                        'p-4 rounded-xl border-2 text-left transition-all duration-200',
                        theme === opt.value
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                      )}
                    >
                      <div className={clsx(
                        'w-9 h-9 rounded-xl flex items-center justify-center mb-3',
                        theme === opt.value ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                      )}>
                        {opt.icon}
                      </div>
                      <p className="font-semibold text-slate-900 dark:text-white text-sm">{opt.label}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</p>
                      {theme === opt.value && (
                        <div className="flex items-center gap-1 text-blue-600 text-xs font-medium mt-2">
                          <Check className="w-3 h-3" /> Active
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </Card>

              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-white mb-1">Font Size</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Adjust the interface text size</p>
                <div className="flex gap-3">
                  {['Small', 'Medium', 'Large'].map((size, i) => (
                    <button
                      key={size}
                      id={`font-size-${size.toLowerCase()}`}
                      onClick={() => toast(`Font size: ${size} (coming soon)`)}
                      className={clsx(
                        'flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-all',
                        i === 1
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600'
                          : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </Card>

              <Card>
                <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    More appearance options (accent colors, compact mode) are coming in a future update.
                  </p>
                </div>
              </Card>
            </div>
          )}

          {/* Privacy */}
          {activeSection === 'privacy' && (
            <div className="space-y-4">
              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-white mb-1">Privacy Controls</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Control how your data is used and shared</p>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  <ToggleRow label="Public Profile" description="Allow others to view your profile and progress" value={privacy.profileVisible} onChange={v => setPrivacy(p => ({ ...p, profileVisible: v }))} id="toggle-public-profile" />
                  <ToggleRow label="Share Progress" description="Include your stats in anonymized platform benchmarks" value={privacy.shareProgress} onChange={v => setPrivacy(p => ({ ...p, shareProgress: v }))} id="toggle-share-progress" />
                  <ToggleRow label="Analytics & Improvement" description="Help improve InterviewAI with anonymous usage data" value={privacy.analyticsOptIn} onChange={v => setPrivacy(p => ({ ...p, analyticsOptIn: v }))} id="toggle-analytics" />
                  <ToggleRow label="Cookie Tracking" description="Enable analytics cookies for personalized experience" value={privacy.cookieTracking} onChange={v => setPrivacy(p => ({ ...p, cookieTracking: v }))} id="toggle-cookies" />
                </div>
                <div className="flex justify-end mt-5">
                  <Button onClick={() => toast.success('Privacy settings saved!')} icon={<Check className="w-4 h-4" />} id="save-privacy-btn">
                    Save Settings
                  </Button>
                </div>
              </Card>

              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-white mb-1">Your Data</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Download or manage your interview data</p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white text-sm">Export All Data</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Download all your interviews, answers, and analytics as JSON</p>
                    </div>
                    <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={handleExportData} id="export-data-btn">
                      Export
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Account */}
          {activeSection === 'account' && (
            <div className="space-y-4">
              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-white mb-1">Active Sessions</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Devices currently signed into your account</p>
                <div className="space-y-3">
                  {[
                    { device: 'Chrome on Windows', location: 'Mumbai, India', current: true, time: 'Now' },
                    { device: 'Mobile Safari on iPhone', location: 'Mumbai, India', current: false, time: '2 days ago' },
                  ].map((session, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-600 flex items-center justify-center">
                          {session.device.includes('Mobile') ? <Smartphone className="w-4 h-4 text-slate-500" /> : <Monitor className="w-4 h-4 text-slate-500" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">{session.device}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{session.location} • {session.time}</p>
                        </div>
                      </div>
                      {session.current ? (
                        <Badge variant="green">Current</Badge>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => toast.error('Session revoked')} id={`revoke-session-${i}`}>Revoke</Button>
                      )}
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="border-red-200 dark:border-red-800/50 bg-red-50/50 dark:bg-red-900/10">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <h2 className="font-semibold text-red-700 dark:text-red-400">Danger Zone</h2>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                  These actions are permanent and cannot be undone.
                </p>

                {!showDeleteConfirm ? (
                  <Button
                    variant="secondary"
                    icon={<Trash2 className="w-4 h-4" />}
                    onClick={() => setShowDeleteConfirm(true)}
                    id="delete-account-btn"
                    className="border-red-300 dark:border-red-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    Delete Account
                  </Button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                    className="p-4 border-2 border-red-300 dark:border-red-700 rounded-xl bg-white dark:bg-slate-800"
                  >
                    <p className="text-sm font-medium text-red-700 dark:text-red-400 mb-3">
                      ⚠️ Are you absolutely sure? This will permanently delete all your data.
                    </p>
                    <div className="flex gap-3">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowDeleteConfirm(false)}
                        id="cancel-delete-btn"
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => toast.error('Account deletion requires API (demo)')}
                        id="confirm-delete-btn"
                        className="bg-red-600 hover:bg-red-700 border-red-600"
                      >
                        Yes, Delete My Account
                      </Button>
                    </div>
                  </motion.div>
                )}
              </Card>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Mic, Code2, FileText, BarChart3,
  User, Settings, LogOut, ChevronLeft, ChevronRight,
  Brain, Cpu, Database, Server, Network, Lightbulb,
  Target, BookOpen, Shield, HelpCircle, Trophy, Menu, X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import clsx from 'clsx';

interface NavItem {
  path: string;
  icon: React.ReactNode;
  label: string;
  badge?: string;
}

const mainNav: NavItem[] = [
  { path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard' },
  { path: '/interview', icon: <Mic className="w-5 h-5" />, label: 'Practice Interview' },
  { path: '/coding', icon: <Code2 className="w-5 h-5" />, label: 'Coding Interview' },
  { path: '/resume', icon: <FileText className="w-5 h-5" />, label: 'Resume Analysis' },
  { path: '/analytics', icon: <BarChart3 className="w-5 h-5" />, label: 'Analytics' },
];

const categoryNav: NavItem[] = [
  { path: '/interview?category=hr', icon: <Target className="w-4 h-4" />, label: 'HR Interview' },
  { path: '/interview?category=technical', icon: <Cpu className="w-4 h-4" />, label: 'Technical' },
  { path: '/interview?category=behavioral', icon: <BookOpen className="w-4 h-4" />, label: 'Behavioral' },
  { path: '/interview?category=machine-learning', icon: <Brain className="w-4 h-4" />, label: 'Machine Learning' },
  { path: '/interview?category=aws-cloud', icon: <Server className="w-4 h-4" />, label: 'AWS Cloud' },
  { path: '/interview?category=dbms', icon: <Database className="w-4 h-4" />, label: 'DBMS' },
  { path: '/interview?category=computer-networks', icon: <Network className="w-4 h-4" />, label: 'Networks' },
  { path: '/interview?category=aptitude', icon: <Lightbulb className="w-4 h-4" />, label: 'Aptitude' },
];

const bottomNav: NavItem[] = [
  { path: '/profile', icon: <User className="w-5 h-5" />, label: 'Profile' },
  { path: '/settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
];

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarLink = ({ item }: { item: NavItem }) => (
    <NavLink
      to={item.path}
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
          isActive
            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-100'
        )
      }
      onClick={() => setMobileOpen(false)}
    >
      <span className="flex-shrink-0">{item.icon}</span>
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && item.badge && (
        <span className="ml-auto badge badge-blue">{item.badge}</span>
      )}
    </NavLink>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-200 dark:border-slate-700">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center flex-shrink-0">
          <Brain className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <span className="font-bold text-slate-900 dark:text-white text-base">InterviewAI</span>
            <p className="text-xs text-slate-500 dark:text-slate-400">Practice Platform</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors hidden lg:flex"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {mainNav.map((item) => <SidebarLink key={item.path} item={item} />)}

        {!collapsed && (
          <div className="pt-4">
            <p className="px-3 py-1 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Categories
            </p>
          </div>
        )}
        {categoryNav.map((item) => <SidebarLink key={item.path} item={item} />)}
      </nav>

      {/* User section */}
      <div className="border-t border-slate-200 dark:border-slate-700 px-3 py-4 space-y-1">
        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
              isActive ? 'bg-red-50 dark:bg-red-900/30 text-red-600' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
            )}
          >
            <Shield className="w-5 h-5 flex-shrink-0" />
            {!collapsed && 'Admin Panel'}
          </NavLink>
        )}
        {bottomNav.map((item) => <SidebarLink key={item.path} item={item} />)}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && 'Logout'}
        </button>

        {!collapsed && user && (
          <div className="flex items-center gap-3 px-3 py-3 mt-2 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {user.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={clsx(
        'hidden lg:flex flex-col h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 transition-all duration-300 flex-shrink-0',
        collapsed ? 'w-[72px]' : 'w-64'
      )}>
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 h-full w-72 bg-white dark:bg-slate-900 z-50 lg:hidden shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export const MobileMenuButton: React.FC<{ open: boolean; onClick: () => void }> = ({ open, onClick }) => (
  <button
    onClick={onClick}
    className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
  >
    {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
  </button>
);

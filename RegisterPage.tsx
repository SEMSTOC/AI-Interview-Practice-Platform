import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Brain, ArrowRight, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import toast from 'react-hot-toast';

interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreedToTerms: boolean;
}

interface Errors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  agreedToTerms?: string;
}

const passwordRequirements = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'One number', test: (p: string) => /\d/.test(p) },
  { label: 'One special character', test: (p: string) => /[!@#$%^&*]/.test(p) },
];

export const RegisterPage: React.FC = () => {
  const [form, setForm] = useState<FormData>({
    name: '', email: '', password: '', confirmPassword: '', agreedToTerms: false,
  });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const validate = (): boolean => {
    const e: Errors = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (!passwordRequirements.every(r => r.test(form.password))) e.password = 'Password does not meet requirements';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!form.agreedToTerms) e.agreedToTerms = 'You must agree to the terms';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome to InterviewAI!');
      navigate('/dashboard');
    } catch {
      toast.error('Registration failed. This email may already be registered.');
    }
  };

  const update = (field: keyof FormData, value: string | boolean) =>
    setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 p-8"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">Create your account</h1>
              <p className="text-sm text-slate-500">Start practicing for free today</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              value={form.name}
              onChange={e => update('name', e.target.value)}
              placeholder="John Doe"
              icon={<User className="w-4 h-4" />}
              error={errors.name}
              required
              id="register-name"
            />

            <Input
              label="Email address"
              type="email"
              value={form.email}
              onChange={e => update('email', e.target.value)}
              placeholder="you@example.com"
              icon={<Mail className="w-4 h-4" />}
              error={errors.email}
              required
              id="register-email"
            />

            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              value={form.password}
              onChange={e => update('password', e.target.value)}
              placeholder="Create a strong password"
              icon={<Lock className="w-4 h-4" />}
              iconRight={showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              onIconRightClick={() => setShowPass(!showPass)}
              error={errors.password}
              required
              id="register-password"
            />

            {/* Password requirements */}
            {form.password && (
              <div className="grid grid-cols-2 gap-1.5">
                {passwordRequirements.map((req, i) => (
                  <div key={i} className={`flex items-center gap-1.5 text-xs ${req.test(form.password) ? 'text-green-600' : 'text-slate-400'}`}>
                    <Check className={`w-3 h-3 ${req.test(form.password) ? 'text-green-500' : 'text-slate-300'}`} />
                    {req.label}
                  </div>
                ))}
              </div>
            )}

            <Input
              label="Confirm Password"
              type="password"
              value={form.confirmPassword}
              onChange={e => update('confirmPassword', e.target.value)}
              placeholder="Re-enter your password"
              icon={<Lock className="w-4 h-4" />}
              error={errors.confirmPassword}
              required
              id="register-confirm-password"
            />

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.agreedToTerms}
                onChange={e => update('agreedToTerms', e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600"
                id="register-terms"
              />
              <span className="text-sm text-slate-600 dark:text-slate-400">
                I agree to the{' '}
                <Link to="/terms" className="text-blue-600 hover:underline">Terms of Service</Link>
                {' '}and{' '}
                <Link to="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link>
              </span>
            </label>
            {errors.agreedToTerms && <p className="text-xs text-red-500">{errors.agreedToTerms}</p>}

            <Button
              type="submit"
              fullWidth
              loading={isLoading}
              size="lg"
              iconRight={<ArrowRight className="w-4 h-4" />}
              id="register-submit"
              className="mt-2"
            >
              Create Account
            </Button>
          </form>

          <p className="text-center mt-6 text-sm text-slate-600 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

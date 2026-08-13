import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Scale } from 'lucide-react';
import { useAuth } from '@/context/AuthContext.jsx';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const user = await login(data);
      toast.success('Welcome back');
      const redirectTo = location.state?.from?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-brand-700 text-white p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/15 rounded-md grid place-items-center">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <div className="font-semibold">Law Firm</div>
            <div className="text-xs text-white/70">Case Management Platform</div>
          </div>
        </div>
        <div>
          <h1 className="text-3xl font-semibold leading-tight">
            Run your practice with clarity and confidence.
          </h1>
          <p className="mt-3 text-white/80 max-w-md">
            Manage lawyers, clients, cases, hearings, tasks, documents and AI assistance — all in one secure workspace.
          </p>
        </div>
        <div className="text-xs text-white/60">© {new Date().getFullYear()} Law Firm Case Management</div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-white">
        <form className="w-full max-w-sm" onSubmit={handleSubmit(onSubmit)}>
          <h2 className="text-2xl font-semibold">Sign in</h2>
          <p className="text-sm text-ink-500 mt-1">Use your firm credentials to access the dashboard.</p>

          <div className="mt-6">
            <label className="label">Email</label>
            <input type="email" className="input" {...register('email')} />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>
          <div className="mt-3">
            <label className="label">Password</label>
            <input type="password" className="input" {...register('password')} />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>

          <button className="btn-primary w-full mt-5" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="text-sm text-ink-500 mt-4">
            New to the firm? <Link to="/register" className="text-brand-700 hover:underline">Create an account</Link>
          </p>

          <div className="mt-6 p-3 rounded-md bg-ink-100 text-xs text-ink-700">
            <div className="font-medium mb-1">Demo accounts</div>
            <div>admin@lawfirm.demo · lawyer@lawfirm.demo · staff@lawfirm.demo · client@lawfirm.demo</div>
            <div className="mt-1">Password: <span className="font-mono">Demo@12345</span></div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;

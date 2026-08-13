import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Scale } from 'lucide-react';
import { useAuth } from '@/context/AuthContext.jsx';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8, 'Minimum 8 characters'),
});

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Registration failed');
      // After registration, log the user in automatically.
      await login({ email: data.email, password: data.password });
      toast.success('Account created');
      navigate('/dashboard');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-ink-50">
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
        <div className="text-xs text-white/60">© {new Date().getFullYear()} Law Firm Case Management</div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-white">
        <form className="w-full max-w-sm" onSubmit={handleSubmit(onSubmit)}>
          <h2 className="text-2xl font-semibold">Create account</h2>
          <p className="text-sm text-ink-500 mt-1">Public registrations create a client account. An admin can upgrade your role.</p>

          <div className="mt-6">
            <label className="label">Full name</label>
            <input className="input" {...register('name')} />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
          </div>
          <div className="mt-3">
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
            {submitting ? 'Creating…' : 'Create account'}
          </button>

          <p className="text-sm text-ink-500 mt-4">
            Already have an account? <Link to="/login" className="text-brand-700 hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;

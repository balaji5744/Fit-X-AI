import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import SelectDropdown from '../components/ui/SelectDropdown';
import { Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';

export const Register = ({ onSwitchToLogin, onSuccess }) => {
  const { register } = useAuth();
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'USER',
    fitnessGoal: 'hypertrophy',
    fitnessLevel: 'intermediate',
    age: '26',
    height: '178',
    weight: '74'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(formData);
      addToast('Account created successfully!', 'success');
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Registration failed.');
      addToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '480px', margin: '40px auto', padding: '0 16px' }} className="page-fade-enter">
      <GlassCard style={{ padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '6px' }}>Create FitAI Pro Account</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Personalize your AI workout, nutrition, and recovery plan</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Input label="Full Name" name="name" placeholder="Alex Rivers" icon={UserIcon} value={formData.name} onChange={handleChange} required />
          <Input label="Email Address" name="email" type="email" placeholder="alex@example.com" icon={Mail} value={formData.email} onChange={handleChange} required />
          <Input label="Password" name="password" type="password" placeholder="At least 6 characters" icon={Lock} value={formData.password} onChange={handleChange} required />

          <SelectDropdown
            label="Primary Fitness Goal"
            name="fitnessGoal"
            value={formData.fitnessGoal}
            onChange={handleChange}
            options={[
              { value: 'hypertrophy', label: 'Muscle Building' },
              { value: 'fatloss', label: 'Fat Loss' },
              { value: 'endurance', label: 'Endurance & Cardio' }
            ]}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            <Input label="Age" name="age" type="number" value={formData.age} onChange={handleChange} />
            <Input label="Height (cm)" name="height" type="number" value={formData.height} onChange={handleChange} />
            <Input label="Weight (kg)" name="weight" type="number" value={formData.weight} onChange={handleChange} />
          </div>

          {error && (
            <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '12px', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <Button type="submit" variant="primary" fullWidth loading={loading} icon={ArrowRight}>
            Create FitAI Pro Account
          </Button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '700', cursor: 'pointer' }}
          >
            Sign In
          </button>
        </div>
      </GlassCard>
    </div>
  );
};

export default Register;

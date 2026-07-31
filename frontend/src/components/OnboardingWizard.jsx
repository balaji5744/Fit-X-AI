import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './ui/ToastNotification';
import GlassCard from './ui/GlassCard';
import Button from './ui/Button';
import { Input } from './ui/Input';
import SelectDropdown from './ui/SelectDropdown';
import { Badge } from './ui/Badge';
import {
  Sparkles,
  User,
  Target,
  Dumbbell,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Trophy,
  Flame,
  Droplet,
  Zap,
  Check,
  X
} from 'lucide-react';

export const OnboardingWizard = ({ isOpen, onClose, onFinish }) => {
  const { user, completeOnboarding } = useAuth();
  const { addToast } = useToast();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Form State (Phase 1 Essentials)
  const [formData, setFormData] = useState(() => {
    const savedDraft = localStorage.getItem('fitai_onboarding_draft');
    if (savedDraft) {
      try { return JSON.parse(savedDraft); } catch (e) {}
    }
    return {
      name: user?.name || '',
      gender: user?.gender || 'Male',
      dob: '1998-05-15',
      age: user?.age || 26,
      height: user?.height || 175,
      weight: user?.weight || 72,
      targetWeight: 68,
      preferredUnits: 'Metric',
      fitnessGoal: user?.fitnessGoal || 'Muscle Gain',
      fitnessLevel: user?.fitnessLevel || 'Intermediate',
      workoutLocation: 'Gym',
      dietType: 'Non-Vegetarian'
    };
  });

  // Calculate Age automatically when DOB changes
  useEffect(() => {
    if (formData.dob) {
      const birthDate = new Date(formData.dob);
      const today = new Date();
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        calculatedAge--;
      }
      if (calculatedAge > 10 && calculatedAge < 100) {
        setFormData((prev) => ({ ...prev, age: calculatedAge }));
      }
    }
  }, [formData.dob]);

  // Autosave Draft
  useEffect(() => {
    localStorage.setItem('fitai_onboarding_draft', JSON.stringify(formData));
  }, [formData]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!formData.name.trim()) return addToast('Please enter your full name', 'warning');
      if (!formData.height || !formData.weight) return addToast('Please specify height and weight', 'warning');
    }
    setStep((prev) => Math.min(prev + 1, 3));
  };

  const handlePrevStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleFinalSubmit = async () => {
    setSubmitting(true);
    try {
      await completeOnboarding(formData);
      addToast('🎉 Welcome to FitAI! Your personalized profile is ready.', 'success');
      if (onFinish) onFinish();
      onClose();
    } catch (err) {
      addToast('Failed to complete onboarding', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // On-demand calculated derived metrics for preview
  const heightM = (Number(formData.height) || 175) / 100;
  const bmi = heightM > 0 ? (Number(formData.weight) || 72) / (heightM * heightM) : 23.5;
  const dailyCalories = Math.round(10 * (Number(formData.weight) || 72) + 6.25 * (Number(formData.height) || 175) - 5 * (Number(formData.age) || 26) + 350);
  const proteinG = Math.round((Number(formData.weight) || 72) * 2.0);
  const waterL = ((Number(formData.weight) || 72) * 0.035).toFixed(1);

  const progressPercent = step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 300,
        background: 'rgba(5, 5, 5, 0.92)',
        backdropFilter: 'blur(20px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      className="page-fade-enter"
    >
      <div style={{ maxWidth: '580px', width: '100%' }}>
        <GlassCard style={{ padding: '32px', position: 'relative', border: '1px solid var(--primary)', boxShadow: 'var(--glow-primary)' }}>
          {/* Skip Button */}
          {step < 3 && (
            <button
              onClick={onClose}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                color: 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: '700',
                borderRadius: 'var(--radius-full)',
                padding: '6px 12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              Skip for now <X size={14} />
            </button>
          )}

          {/* Header & Progress Bar */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
              <Sparkles size={14} /> PHASE 1 QUICK ONBOARDING
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#fff' }}>
              {step === 1 ? 'Personal Identity' : step === 2 ? 'Goals & Preferences' : 'Profile Created! 🎉'}
            </h2>

            {/* Progress Bar */}
            <div style={{ marginTop: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: '800', color: 'var(--text-muted)', marginBottom: '6px' }}>
                <span>Step {step} of 3</span>
                <span style={{ color: 'var(--primary)' }}>{progressPercent}% Complete</span>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-card-alt)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${progressPercent}%`, background: 'var(--primary)', transition: 'width 0.4s ease' }} />
              </div>
            </div>
          </div>

          {/* STEP 1: Basic Identity */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Input
                label="Full Name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="e.g. Alex Rivers"
                required
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <SelectDropdown
                  label="Gender"
                  value={formData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  options={[
                    { value: 'Male', label: 'Male' },
                    { value: 'Female', label: 'Female' },
                    { value: 'Other', label: 'Other' }
                  ]}
                />

                <Input
                  label="Date of Birth"
                  type="date"
                  value={formData.dob}
                  onChange={(e) => handleChange('dob', e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <Input
                  label="Height (cm)"
                  type="number"
                  value={formData.height}
                  onChange={(e) => handleChange('height', e.target.value)}
                  required
                />
                <Input
                  label="Weight (kg)"
                  type="number"
                  value={formData.weight}
                  onChange={(e) => handleChange('weight', e.target.value)}
                  required
                />
                <Input
                  label="Target Wt (kg)"
                  type="number"
                  value={formData.targetWeight}
                  onChange={(e) => handleChange('targetWeight', e.target.value)}
                />
              </div>

              <SelectDropdown
                label="Preferred Units"
                value={formData.preferredUnits}
                onChange={(e) => handleChange('preferredUnits', e.target.value)}
                options={[
                  { value: 'Metric', label: 'Metric (kg, cm)' },
                  { value: 'Imperial', label: 'Imperial (lbs, ft)' }
                ]}
              />

              <Button variant="primary" fullWidth size="lg" icon={ArrowRight} onClick={handleNextStep} style={{ marginTop: '12px' }}>
                Continue to Goals
              </Button>
            </div>
          )}

          {/* STEP 2: Core Fitness & Location */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <SelectDropdown
                label="Primary Fitness Goal"
                value={formData.fitnessGoal}
                onChange={(e) => handleChange('fitnessGoal', e.target.value)}
                options={[
                  { value: 'Muscle Gain', label: 'Muscle Gain (Hypertrophy)' },
                  { value: 'Lose Fat', label: 'Fat Loss & Weight Management' },
                  { value: 'Build Strength', label: 'Raw Strength' },
                  { value: 'Improve Endurance', label: 'Endurance & Cardio' },
                  { value: 'Stay Fit', label: 'Stay Fit & General Health' }
                ]}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <SelectDropdown
                  label="Experience Level"
                  value={formData.fitnessLevel}
                  onChange={(e) => handleChange('fitnessLevel', e.target.value)}
                  options={[
                    { value: 'Beginner', label: 'Beginner' },
                    { value: 'Intermediate', label: 'Intermediate' },
                    { value: 'Advanced', label: 'Advanced' }
                  ]}
                />

                <SelectDropdown
                  label="Workout Location"
                  value={formData.workoutLocation}
                  onChange={(e) => handleChange('workoutLocation', e.target.value)}
                  options={[
                    { value: 'Gym', label: 'Commercial Gym' },
                    { value: 'Home', label: 'Home Workout' },
                    { value: 'Outdoor', label: 'Outdoor / Park' }
                  ]}
                />
              </div>

              <SelectDropdown
                label="Dietary Preference"
                value={formData.dietType}
                onChange={(e) => handleChange('dietType', e.target.value)}
                options={[
                  { value: 'Non-Vegetarian', label: 'Non-Vegetarian' },
                  { value: 'Vegetarian', label: 'Vegetarian' },
                  { value: 'Eggetarian', label: 'Eggetarian' },
                  { value: 'Vegan', label: 'Vegan' },
                  { value: 'Keto', label: 'Keto' },
                  { value: 'Paleo', label: 'Paleo' }
                ]}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '10px', marginTop: '12px' }}>
                <Button variant="ghost" onClick={handlePrevStep} icon={ArrowLeft}>
                  Back
                </Button>
                <Button variant="primary" icon={Sparkles} onClick={handleNextStep}>
                  Generate Profile
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Celebration Completion Screen */}
          {step === 3 && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '8px' }}>🏆</div>
              <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#fff', marginBottom: '6px' }}>
                Personalized Profile Ready!
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                We've dynamically calculated your customized fitness metrics and first AI plan.
              </p>

              {/* Calculated Targets Display Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px', marginBottom: '20px', textAlign: 'left' }}>
                <div style={{ background: 'var(--bg-card-alt)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>BMI</span>
                  <div style={{ fontSize: '16px', fontWeight: '800', color: 'var(--primary)' }}>{bmi.toFixed(1)}</div>
                </div>
                <div style={{ background: 'var(--bg-card-alt)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>DAILY CALORIES</span>
                  <div style={{ fontSize: '16px', fontWeight: '800', color: 'var(--accent)' }}>{dailyCalories} kcal</div>
                </div>
                <div style={{ background: 'var(--bg-card-alt)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>PROTEIN GOAL</span>
                  <div style={{ fontSize: '16px', fontWeight: '800', color: 'var(--success)' }}>{proteinG} g</div>
                </div>
                <div style={{ background: 'var(--bg-card-alt)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>WATER TARGET</span>
                  <div style={{ fontSize: '16px', fontWeight: '800', color: 'var(--blue-accent)' }}>{waterL} L</div>
                </div>
              </div>

              {/* AI Insight Card */}
              <div style={{ background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.95))', border: '1px solid var(--primary)', padding: '14px', borderRadius: 'var(--radius-md)', textAlign: 'left', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '800', color: 'var(--primary)', marginBottom: '4px' }}>
                  <Sparkles size={12} /> FIRST AI RECOMMENDATION
                </div>
                <p style={{ fontSize: '12.5px', color: '#fff', margin: 0 }}>
                  "Based on your goal for <strong>{formData.fitnessGoal}</strong> in a <strong>{formData.workoutLocation}</strong> setting, your 4-day Hypertrophy split is primed. Complete your assessment in Settings anytime to boost your profile score!"
                </p>
              </div>

              <Button variant="primary" fullWidth size="lg" loading={submitting} icon={Check} onClick={handleFinalSubmit}>
                Go to Dashboard
              </Button>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default OnboardingWizard;

import React, { useState } from 'react';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import SelectDropdown from '../components/ui/SelectDropdown';
import { Checkbox, RadioButton, SwitchToggle } from '../components/ui/Checkbox';
import { Badge, Tag } from '../components/ui/Badge';
import ProgressRing from '../components/ui/ProgressRing';
import StatCard from '../components/ui/StatCard';
import Modal from '../components/ui/Modal';
import Drawer from '../components/ui/Drawer';
import { Tooltip, SkeletonLoader, LoadingSpinner, EmptyState } from '../components/ui/Tooltip';
import { useToast } from '../components/ui/ToastNotification';
import { Sparkles, Dumbbell, Flame, Heart, Activity, User, Bell, Search, Layers, Zap } from 'lucide-react';

export const StyleGuide = () => {
  const { addToast } = useToast();

  // State controls for interactive specimens
  const [inputValue, setInputValue] = useState('');
  const [dropdownValue, setDropdownValue] = useState('');
  const [checkboxValue, setCheckboxValue] = useState(true);
  const [radioValue, setRadioValue] = useState('a');
  const [switchValue, setSwitchValue] = useState(true);
  const [activeTag, setActiveTag] = useState('Cardio');
  const [ringProgress, setRingProgress] = useState(78);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '40px 24px 100px' }} className="page-fade-enter">
      {/* Header */}
      <div style={{ marginBottom: '40px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontSize: 'var(--font-size-xs)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: '10px' }}>
          <Sparkles size={14} /> Design System & Component Library
        </div>
        <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: '800', marginBottom: '8px' }}>FitAI Pro Style Guide</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-base)', maxWidth: '640px', lineHeight: '1.6' }}>
          Interactive UI specimens and design tokens for FitAI Pro (#F5C400 Primary, #FFD60A Accent, #A3E635 Success, #0D0D0D Dark Glassmorphic background).
        </p>
      </div>

      {/* 1. Color Palette */}
      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Layers color="var(--primary)" size={20} /> Color Swatches
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '16px' }}>
          {[
            { name: 'Primary Gold', hex: '#F5C400', var: '--primary', use: 'Main action & CTA' },
            { name: 'Accent Yellow', hex: '#FFD60A', var: '--accent', use: 'Highlights & rings' },
            { name: 'Success Green', hex: '#A3E635', var: '--success', use: 'Completed / Active' },
            { name: 'Background', hex: '#0D0D0D', var: '--bg-main', use: 'App background' },
            { name: 'Card Surface', hex: '#161616', var: '--bg-card', use: 'Glassmorphic cards' },
            { name: 'Danger Red', hex: '#EF4444', var: '--danger', use: 'Alerts & heart rate' },
            { name: 'Warning Amber', hex: '#F59E0B', var: '--warning', use: 'Fatigue warning' }
          ].map((c) => (
            <GlassCard key={c.name} style={{ padding: '0', overflow: 'hidden' }}>
              <div style={{ height: '76px', background: c.hex }} />
              <div style={{ padding: '12px' }}>
                <div style={{ fontSize: '13px', fontWeight: '800' }}>{c.name}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>{c.hex}</div>
                <div style={{ fontSize: '10px', color: 'var(--text-dim)', marginTop: '4px' }}>{c.use}</div>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 2. Buttons */}
      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', marginBottom: '20px' }}>Buttons & Actions</h2>
        <GlassCard>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center' }}>
            <Button variant="primary" icon={Dumbbell}>Primary Action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="cta" icon={Zap}>CTA Gradient</Button>
            <Button variant="danger">Danger Action</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost Button</Button>
            <Button variant="primary" loading>Loading</Button>
            <Button variant="primary" disabled>Disabled</Button>
          </div>
        </GlassCard>
      </section>

      {/* 3. Inputs & Form Controls */}
      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', marginBottom: '20px' }}>Form Controls & Inputs</h2>
        <GlassCard style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <Input
              label="Workout Title"
              placeholder="e.g. Morning HIIT Hypertrophy"
              icon={Search}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <Input label="Validation Error Example" placeholder="Enter email..." error="Invalid email address provided" />
            <Textarea label="Workout Notes" placeholder="Record rest intervals and posture adjustments..." />
          </div>
          <div>
            <SelectDropdown
              label="Fitness Goal"
              value={dropdownValue}
              onChange={(e) => setDropdownValue(e.target.value)}
              options={[
                { value: 'hypertrophy', label: 'Muscle Building (Hypertrophy)' },
                { value: 'fatloss', label: 'Fat Loss & Conditioning' },
                { value: 'endurance', label: 'Stamina & Endurance' }
              ]}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <Checkbox label="Enable Rest Interval Timer Vibrations" checked={checkboxValue} onChange={setCheckboxValue} />
              <div style={{ display: 'flex', gap: '20px' }}>
                <RadioButton label="Metric (kg/cm)" checked={radioValue === 'a'} onChange={() => setRadioValue('a')} />
                <RadioButton label="Imperial (lbs/in)" checked={radioValue === 'b'} onChange={() => setRadioValue('b')} />
              </div>
              <SwitchToggle label="Apple Health & Strava Sync" checked={switchValue} onChange={setSwitchValue} />
            </div>
          </div>
        </GlassCard>
      </section>

      {/* 4. Badges, Tags & Progress Rings */}
      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', marginBottom: '20px' }}>Badges, Tags & Rings</h2>
        <GlassCard style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div>
            <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '14px' }}>BADGES & TAGS</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
              <Badge variant="primary">AI RECOMMENDED</Badge>
              <Badge variant="success">READY FOR WORKOUT</Badge>
              <Badge variant="warning">FATIGUE MODERATE</Badge>
              <Badge variant="danger">HIGH STRAIN</Badge>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {['Cardio', 'Strength', 'Yoga', 'HIIT'].map((t) => (
                <Tag key={t} label={t} active={activeTag === t} onClick={() => setActiveTag(t)} />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}>
            <ProgressRing progress={ringProgress} size={96} label="READINESS" />
            <div style={{ width: '180px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Adjust Progress Ring:</label>
              <input
                type="range"
                min="0"
                max="100"
                value={ringProgress}
                onChange={(e) => setRingProgress(Number(e.target.value))}
                style={{ width: '100%', marginTop: '8px' }}
              />
            </div>
          </div>
        </GlassCard>
      </section>

      {/* 5. Stat Cards & Feedback */}
      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', marginBottom: '20px' }}>Stat Cards & Modals</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <StatCard title="Active Streak" value="14 Days" subtitle="Personal record!" icon={Flame} iconColor="var(--primary)" trend="12%" trendPositive />
          <StatCard title="Calories Burned" value="640 kcal" subtitle="Goal: 750 kcal" icon={Activity} iconColor="var(--success)" trend="8%" trendPositive />
          <StatCard title="Avg Heart Rate" value="138 bpm" subtitle="Peak 165 bpm" icon={Heart} iconColor="var(--danger)" trend="4%" trendPositive={false} />
        </div>

        <GlassCard style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center' }}>
          <Button variant="secondary" onClick={() => addToast('Workout progress saved!', 'success')}>Toast Success</Button>
          <Button variant="secondary" onClick={() => addToast('Failed to sync health data', 'error')}>Toast Error</Button>
          <Button variant="secondary" onClick={() => addToast('AI generates custom routine...', 'info')}>Toast Info</Button>
          <Button variant="outline" onClick={() => setIsModalOpen(true)}>Open Modal</Button>
          <Button variant="outline" onClick={() => setIsDrawerOpen(true)}>Open Drawer</Button>
          <Tooltip text="Tooltip details displayed on hover">
            <Button variant="ghost">Hover for Tooltip</Button>
          </Tooltip>
        </GlassCard>
      </section>

      {/* 6. Skeleton, Spinner & Empty State */}
      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', marginBottom: '20px' }}>Loaders & Empty States</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <GlassCard>
            <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '14px' }}>SKELETON LOADERS</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <SkeletonLoader height="24px" width="60%" />
              <SkeletonLoader height="16px" width="90%" />
              <SkeletonLoader height="16px" width="40%" />
            </div>
            <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <LoadingSpinner size={24} />
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Loading AI Workout Matrix...</span>
            </div>
          </GlassCard>
          <div>
            <EmptyState icon={Dumbbell} title="No Active Workout Session" description="Select a routine from the workout planner to start tracking sets and reps." actionLabel="Create Routine" />
          </div>
        </div>
      </section>

      {/* Modal Specimen */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="FitAI Pro Modal Specimen">
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6', marginBottom: '20px' }}>
          This is a reusable glassmorphic overlay modal component with backdrop blur and smooth exit animations.
        </p>
        <Button variant="primary" fullWidth onClick={() => setIsModalOpen(false)}>Close Modal</Button>
      </Modal>

      {/* Drawer Specimen */}
      <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title="Quick Settings Drawer" position="bottom">
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>
          Drawer panels slide smoothly from the bottom or side, ideal for mobile devices and fast configuration toggles.
        </p>
        <Button variant="cta" fullWidth onClick={() => setIsDrawerOpen(false)}>Confirm Settings</Button>
      </Drawer>
    </div>
  );
};

export default StyleGuide;

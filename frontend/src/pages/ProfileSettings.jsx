import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import SelectDropdown from '../components/ui/SelectDropdown';
import { SwitchToggle } from '../components/ui/Checkbox';
import { Badge } from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { SkeletonLoader } from '../components/ui/Tooltip';
import {
  User,
  Dumbbell,
  Apple,
  HeartPulse,
  Bot,
  Bell,
  ShieldCheck,
  Save,
  Download,
  Trash2,
  Sparkles,
  CheckCircle2,
  Lock,
  Plus
} from 'lucide-react';

export const ProfileSettings = () => {
  const { user, updateProfile, logout } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'fitness' | 'nutrition' | 'health' | 'ai' | 'notifications' | 'security'
  const [saving, setSaving] = useState(false);

  // Deep Form State across all 7 sections
  const [profileForm, setProfileForm] = useState({
    // Section 1: Profile & Measurements
    name: user?.name || '',
    gender: user?.gender || 'Male',
    dob: user?.dob || '1998-05-15',
    age: user?.age || 26,
    height: user?.height || 178,
    weight: user?.weight || 74.2,
    targetWeight: user?.targetWeight || 68,
    preferredUnits: user?.preferredUnits || 'Metric',
    bodyMeasurements: user?.bodyMeasurements || { neck: 38, chest: 102, waist: 82, hips: 96, armLeft: 36, armRight: 36, thighLeft: 58, thighRight: 58, calfLeft: 38, calfRight: 38 },
    preferredGym: user?.preferredGym || 'Gold Gym Fitness Club',
    workoutPartner: user?.workoutPartner || '',
    timeZone: user?.timeZone || 'UTC+05:30',
    fitnessWearable: user?.fitnessWearable || 'Apple Watch Series 9',
    healthIntegration: user?.healthIntegration || 'Apple Health',
    language: user?.language || 'English',

    // Section 2: Fitness & Assessment
    fitnessGoal: user?.fitnessGoal || 'Muscle Gain',
    fitnessLevel: user?.fitnessLevel || 'Intermediate',
    workoutLocation: user?.workoutLocation || 'Gym',
    workoutFrequency: user?.workoutFrequency || 4,
    targetMusclesPriority: user?.targetMusclesPriority || ['Chest', 'Shoulders', 'Arms'],
    fitnessAssessment: user?.fitnessAssessment || { pushUpsMax: 25, pullUpsMax: 8, squatComfort: true, canRun5k: true, avgDailySteps: 8500, bodyFatPercent: 16.5 },
    homeEquipment: user?.homeEquipment || ['Yoga Mat', 'Dumbbells'],
    gymEquipment: user?.gymEquipment || ['Barbell', 'Bench', 'Cable Machine'],
    cardioEquipment: user?.cardioEquipment || ['Treadmill', 'Rowing Machine'],

    // Section 3: Nutrition
    dietType: user?.dietType || 'Non-Vegetarian',
    allergies: user?.allergies || ['Peanuts'],
    customAllergies: user?.customAllergies || '',
    cuisines: user?.cuisines || ['Indian', 'Italian'],
    supplements: user?.supplements || ['Whey Protein', 'Creatine'],
    cookingSkill: user?.cookingSkill || 'Average',
    mealBudget: user?.mealBudget || 'Medium',

    // Section 4: Health & Sleep
    medicalConditions: user?.medicalConditions || ['None'],
    customMedical: user?.customMedical || '',
    injuries: user?.injuries || ['Knee'],
    customInjuries: user?.customInjuries || '',
    sleepSchedule: user?.sleepSchedule || { sleepTime: '23:00', wakeTime: '07:00', shiftWorker: false, chronotype: 'Night Owl' },

    // Section 5: AI Preferences
    aiBehavior: user?.aiBehavior || ['Scientific', 'Motivational', 'Short Responses'],
    aiPermissions: user?.aiPermissions || { personalizedWorkouts: true, personalizedMeals: true, weeklyReports: true, recoverySuggestions: true, smartNotifications: true },

    // Section 6: Notifications
    notifications: user?.notifications || { workoutReminders: true, mealReminders: true, waterReminders: true, sleepReminders: true, pushNotifications: true, emailNotifications: true },

    // Section 7: Security & Privacy
    privacyControls: user?.privacyControls || { shareAnonymizedData: true, storeProgressPhotos: true }
  });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm((prev) => ({ ...prev, ...user }));
    }
  }, [user]);

  const handleUpdate = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(profileForm);
      addToast('✅ Settings & Profile updated successfully!', 'success');
    } catch (err) {
      addToast('Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleArrayItem = (field, item) => {
    setProfileForm((prev) => {
      const arr = prev[field] || [];
      const updated = arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];
      return { ...prev, [field]: updated };
    });
  };

  const handleToggleNested = (section, field, value) => {
    setProfileForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value !== undefined ? value : !prev[section]?.[field]
      }
    }));
  };

  const handleExportData = async () => {
    try {
      const res = await apiService.fetchApi('/settings/export');
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(res.data || profileForm, null, 2));
      const anchor = document.createElement('a');
      anchor.setAttribute('href', dataStr);
      anchor.setAttribute('download', `fitai_userdata_${Date.now()}.json`);
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      addToast('📥 Profile data exported!', 'success');
    } catch (err) {
      addToast('Failed to export data', 'error');
    }
  };

  const score = user?.derived?.profileCompletionScore || 80;

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* 1. Header Profile Completion Score Banner */}
      <GlassCard style={{ padding: '24px', marginBottom: '28px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.95))' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase' }}>
              SETTINGS & PROGRESSIVE PROFILE METER
            </span>
            <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#fff', margin: '2px 0' }}>
              {user?.name || 'FitAI Athlete'} Profile
            </h2>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Complete profile sections to unlock 100% precision in Groq AI recommendations.
            </div>
          </div>

          <div style={{ textAlign: 'right', minWidth: '200px' }}>
            <div style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-muted)', marginBottom: '4px' }}>
              PROFILE COMPLETION SCORE
            </div>
            <div style={{ fontSize: '22px', fontWeight: '900', color: 'var(--primary)' }}>{score}% Complete</div>
            <div style={{ height: '8px', background: 'var(--bg-card-alt)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginTop: '6px' }}>
              <div style={{ height: '100%', width: `${score}%`, background: 'var(--primary)', transition: 'width 0.4s ease' }} />
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 2. 7 Streamlined Settings Tabs Navigation */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {[
          { key: 'profile', label: 'Profile & Body', icon: User },
          { key: 'fitness', label: 'Fitness & Equipment', icon: Dumbbell },
          { key: 'nutrition', label: 'Nutrition & Diet', icon: Apple },
          { key: 'health', label: 'Health & Sleep', icon: HeartPulse },
          { key: 'ai', label: 'AI Preferences', icon: Bot },
          { key: 'notifications', label: 'Notifications', icon: Bell },
          { key: 'security', label: 'Security & Privacy', icon: ShieldCheck }
        ].map((t) => {
          const IconComp = t.icon;
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              style={{
                padding: '10px 16px',
                borderRadius: 'var(--radius-md)',
                border: isActive ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                background: isActive ? 'var(--primary)' : 'var(--bg-card-alt)',
                color: isActive ? '#000' : 'var(--text-muted)',
                fontWeight: '800',
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <IconComp size={15} color={isActive ? '#000' : 'var(--primary)'} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Settings Form Container */}
      <form onSubmit={handleUpdate}>
        {/* TAB 1: Profile & Measurements */}
        {activeTab === 'profile' && (
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Personal Identity & Body Measurements</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
              <Input label="Full Name" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
              <SelectDropdown label="Gender" value={profileForm.gender} onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })} options={[{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }, { value: 'Other', label: 'Other' }]} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '24px' }}>
              <Input label="Height (cm)" type="number" value={profileForm.height} onChange={(e) => setProfileForm({ ...profileForm, height: e.target.value })} />
              <Input label="Weight (kg)" type="number" value={profileForm.weight} onChange={(e) => setProfileForm({ ...profileForm, weight: e.target.value })} />
              <Input label="Target Weight (kg)" type="number" value={profileForm.targetWeight} onChange={(e) => setProfileForm({ ...profileForm, targetWeight: e.target.value })} />
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '12px' }}>Detailed Body Measurements (cm)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '24px' }}>
              {['neck', 'chest', 'waist', 'hips', 'armLeft', 'armRight', 'thighLeft', 'thighRight', 'calfLeft', 'calfRight'].map((mKey) => (
                <Input
                  key={mKey}
                  label={mKey.toUpperCase()}
                  type="number"
                  value={profileForm.bodyMeasurements?.[mKey] || ''}
                  onChange={(e) => handleToggleNested('bodyMeasurements', mKey, Number(e.target.value))}
                />
              ))}
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '12px' }}>Future-Ready Integrations</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <Input label="Preferred Gym" value={profileForm.preferredGym} onChange={(e) => setProfileForm({ ...profileForm, preferredGym: e.target.value })} />
              <Input label="Fitness Wearable" value={profileForm.fitnessWearable} onChange={(e) => setProfileForm({ ...profileForm, fitnessWearable: e.target.value })} />
              <Input label="Health App Integration" value={profileForm.healthIntegration} onChange={(e) => setProfileForm({ ...profileForm, healthIntegration: e.target.value })} />
            </div>
          </GlassCard>
        )}

        {/* TAB 2: Fitness & Equipment */}
        {activeTab === 'fitness' && (
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Fitness Goals, Assessment & Equipment</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
              <SelectDropdown label="Primary Goal" value={profileForm.fitnessGoal} onChange={(e) => setProfileForm({ ...profileForm, fitnessGoal: e.target.value })} options={[{ value: 'Muscle Gain', label: 'Muscle Gain' }, { value: 'Lose Fat', label: 'Lose Fat' }, { value: 'Build Strength', label: 'Build Strength' }]} />
              <SelectDropdown label="Experience Level" value={profileForm.fitnessLevel} onChange={(e) => setProfileForm({ ...profileForm, fitnessLevel: e.target.value })} options={[{ value: 'Beginner', label: 'Beginner' }, { value: 'Intermediate', label: 'Intermediate' }, { value: 'Advanced', label: 'Advanced' }]} />
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '10px' }}>Target Muscle Focus Ranking</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
              {['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Glutes', 'Cardio'].map((m) => {
                const isSelected = profileForm.targetMusclesPriority?.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleToggleArrayItem('targetMusclesPriority', m)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                      background: isSelected ? 'rgba(245, 196, 0, 0.2)' : 'var(--bg-card-alt)',
                      color: isSelected ? 'var(--primary)' : 'var(--text-muted)',
                      fontWeight: '800',
                      cursor: 'pointer'
                    }}
                  >
                    {m} {isSelected ? '✓' : '+'}
                  </button>
                );
              })}
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '10px' }}>Categorized Equipment (Home / Gym)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              <Input label="Push-ups Max" type="number" value={profileForm.fitnessAssessment?.pushUpsMax} onChange={(e) => handleToggleNested('fitnessAssessment', 'pushUpsMax', Number(e.target.value))} />
              <Input label="Pull-ups Max" type="number" value={profileForm.fitnessAssessment?.pullUpsMax} onChange={(e) => handleToggleNested('fitnessAssessment', 'pullUpsMax', Number(e.target.value))} />
              <Input label="Body Fat %" type="number" value={profileForm.fitnessAssessment?.bodyFatPercent} onChange={(e) => handleToggleNested('fitnessAssessment', 'bodyFatPercent', Number(e.target.value))} />
            </div>
          </GlassCard>
        )}

        {/* TAB 3: Nutrition */}
        {activeTab === 'nutrition' && (
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Dietary Preferences, Cuisines & Supplements</h3>

            <SelectDropdown label="Diet Type" value={profileForm.dietType} onChange={(e) => setProfileForm({ ...profileForm, dietType: e.target.value })} options={[{ value: 'Non-Vegetarian', label: 'Non-Vegetarian' }, { value: 'Vegetarian', label: 'Vegetarian' }, { value: 'Vegan', label: 'Vegan' }]} />

            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', margin: '16px 0 10px' }}>Favorite Cuisines</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {['Indian', 'South Indian', 'North Indian', 'Chinese', 'Italian', 'Mexican'].map((c) => {
                const isSelected = profileForm.cuisines?.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleToggleArrayItem('cuisines', c)}
                    style={{ padding: '8px 14px', borderRadius: 'var(--radius-sm)', border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)', background: isSelected ? 'rgba(245, 196, 0, 0.2)' : 'var(--bg-card-alt)', color: isSelected ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '800', cursor: 'pointer' }}
                  >
                    {c}
                  </button>
                );
              })}
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', margin: '16px 0 10px' }}>Daily Supplements</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {['Whey Protein', 'Creatine Monohydrate', 'Multivitamins', 'Omega-3 Fish Oil', 'Pre-workout'].map((s) => {
                const isSelected = profileForm.supplements?.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleToggleArrayItem('supplements', s)}
                    style={{ padding: '8px 14px', borderRadius: 'var(--radius-sm)', border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)', background: isSelected ? 'rgba(245, 196, 0, 0.2)' : 'var(--bg-card-alt)', color: isSelected ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '800', cursor: 'pointer' }}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </GlassCard>
        )}

        {/* TAB 4: Health */}
        {activeTab === 'health' && (
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Health Profile & Sleep Schedule</h3>

            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '10px' }}>Predefined Medical Conditions</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {['Diabetes', 'Hypertension', 'Thyroid', 'Asthma', 'PCOS', 'None'].map((cond) => {
                const isSelected = profileForm.medicalConditions?.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => handleToggleArrayItem('medicalConditions', cond)}
                    style={{ padding: '8px 14px', borderRadius: 'var(--radius-sm)', border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)', background: isSelected ? 'rgba(245, 196, 0, 0.2)' : 'var(--bg-card-alt)', color: isSelected ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '800', cursor: 'pointer' }}
                  >
                    {cond}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <Input label="Sleep Time" type="time" value={profileForm.sleepSchedule?.sleepTime} onChange={(e) => handleToggleNested('sleepSchedule', 'sleepTime', e.target.value)} />
              <Input label="Wake Time" type="time" value={profileForm.sleepSchedule?.wakeTime} onChange={(e) => handleToggleNested('sleepSchedule', 'wakeTime', e.target.value)} />
            </div>
          </GlassCard>
        )}

        {/* TAB 5: AI Preferences */}
        {activeTab === 'ai' && (
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>AI Behavior & Permissions</h3>

            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '10px' }}>AI Coach Personality Tags</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
              {['Scientific', 'Motivational', 'Friendly', 'Strict', 'Funny', 'Short Responses', 'Detailed Explanations'].map((tag) => {
                const isSelected = profileForm.aiBehavior?.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleArrayItem('aiBehavior', tag)}
                    style={{ padding: '8px 14px', borderRadius: 'var(--radius-sm)', border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)', background: isSelected ? 'rgba(245, 196, 0, 0.2)' : 'var(--bg-card-alt)', color: isSelected ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '800', cursor: 'pointer' }}
                  >
                    {tag} {isSelected ? '✓' : '+'}
                  </button>
                );
              })}
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '10px' }}>AI Functional Permissions</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {['personalizedWorkouts', 'personalizedMeals', 'weeklyReports', 'recoverySuggestions'].map((perm) => (
                <div key={perm} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card-alt)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#fff' }}>Enable {perm}</span>
                  <SwitchToggle checked={Boolean(profileForm.aiPermissions?.[perm])} onChange={(v) => handleToggleNested('aiPermissions', perm, v)} />
                </div>
              ))}
            </div>
          </GlassCard>
        )}

        {/* TAB 6: Notifications */}
        {activeTab === 'notifications' && (
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Smart Notification Reminders</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {['workoutReminders', 'mealReminders', 'waterReminders', 'sleepReminders', 'pushNotifications', 'emailNotifications'].map((notif) => (
                <div key={notif} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card-alt)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#fff' }}>{notif}</span>
                  <SwitchToggle checked={Boolean(profileForm.notifications?.[notif])} onChange={(v) => handleToggleNested('notifications', notif, v)} />
                </div>
              ))}
            </div>
          </GlassCard>
        )}

        {/* TAB 7: Security & Privacy */}
        {activeTab === 'security' && (
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Security & Data Controls</h3>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
              <Button type="button" variant="secondary" icon={Download} onClick={handleExportData}>
                Export Full Profile JSON
              </Button>
              <Button type="button" variant="danger" icon={Trash2} onClick={() => setIsDeleteModalOpen(true)}>
                Delete Account
              </Button>
            </div>
          </GlassCard>
        )}

        {/* Save Button Bar */}
        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="submit" variant="primary" size="lg" loading={saving} icon={Save}>
            Save Settings & Profile
          </Button>
        </div>
      </form>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Account Confirmation">
        <p style={{ color: 'var(--danger)', fontSize: '13px', marginBottom: '20px' }}>
          Are you sure you want to delete your account? This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
          <Button variant="danger" onClick={logout}>Confirm Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default ProfileSettings;

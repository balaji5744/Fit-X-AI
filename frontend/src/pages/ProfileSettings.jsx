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
  Settings,
  ShieldCheck,
  Award,
  Download,
  Trash2,
  Smartphone,
  Bell,
  Globe,
  Lock,
  Sparkles,
  Save,
  CheckCircle2,
  Activity
} from 'lucide-react';

export const ProfileSettings = () => {
  const { user, updateProfile, logout } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'settings' | 'integrations' | 'achievements'

  // Settings State
  const [settings, setSettings] = useState({
    pushNotifications: true,
    emailNotifications: true,
    privacyPublic: false,
    language: 'en',
    appleHealthSynced: true,
    googleFitSynced: false,
    garminSynced: true,
    stravaSynced: true
  });

  const [loading, setLoading] = useState(true);

  // Profile Edit Form State
  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Alex Rivers',
    age: user?.age || 26,
    height: user?.height || 178,
    weight: user?.weight || 74.2,
    fitnessGoal: user?.fitnessGoal || 'hypertrophy',
    fitnessLevel: user?.fitnessLevel || 'intermediate'
  });

  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await apiService.fetchApi('/settings');
      if (res.data) setSettings(res.data);
    } catch (err) {
      addToast('Failed to load settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleUpdateProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileForm);
      addToast('Profile metrics updated successfully!', 'success');
    } catch (err) {
      addToast('Failed to update profile', 'error');
    }
  };

  const handleToggleSetting = async (field, value) => {
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    try {
      await apiService.fetchApi('/settings', {
        method: 'PUT',
        body: JSON.stringify(updated)
      });
      addToast('Preference updated', 'success');
    } catch (err) {
      addToast('Failed to update setting', 'error');
    }
  };

  const handleExportData = async () => {
    try {
      const res = await apiService.fetchApi('/settings/export');
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(res.data, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `fitai_pro_userdata_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      addToast('📥 Full user data exported to JSON!', 'success');
    } catch (err) {
      addToast('Failed to export user data', 'error');
    }
  };

  const handleDeleteAccountConfirm = async () => {
    try {
      await apiService.fetchApi('/settings/account', { method: 'DELETE' });
      addToast('Account deleted', 'info');
      logout();
    } catch (err) {
      addToast('Failed to delete account', 'error');
    }
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
    : 'AR';

  if (loading) {
    return (
      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '40px 24px' }}>
        <SkeletonLoader height="140px" borderRadius="var(--radius-lg)" style={{ marginBottom: '24px' }} />
      </div>
    );
  }

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* 1. Hero Profile Card */}
      <GlassCard style={{ padding: '28px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--pink-accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontSize: '24px', fontWeight: '800', boxShadow: 'var(--glow-primary)' }}>
              {initials}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: '800' }}>{user?.name || 'Alex Rivers'}</h1>
                <Badge variant={user?.role === 'ADMIN' ? 'danger' : user?.role === 'TRAINER' ? 'warning' : 'primary'}>
                  <ShieldCheck size={12} /> {user?.role || 'USER'}
                </Badge>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{user?.email || 'alex.runner@fitai.pro'}</p>
              <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--text-dim)', marginTop: '8px' }}>
                <span>Age: <strong>{profileForm.age}</strong></span>
                <span>Height: <strong>{profileForm.height} cm</strong></span>
                <span>Weight: <strong>{profileForm.weight} kg</strong></span>
              </div>
            </div>
          </div>

          <Button variant="secondary" icon={Download} onClick={handleExportData}>
            Export My Data
          </Button>
        </div>
      </GlassCard>

      {/* 2. Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <Button variant={activeTab === 'profile' ? 'primary' : 'secondary'} icon={User} onClick={() => setActiveTab('profile')}>
          Profile Metrics
        </Button>
        <Button variant={activeTab === 'integrations' ? 'primary' : 'secondary'} icon={Smartphone} onClick={() => setActiveTab('integrations')}>
          Connected Health Apps
        </Button>
        <Button variant={activeTab === 'settings' ? 'primary' : 'secondary'} icon={Settings} onClick={() => setActiveTab('settings')}>
          App Preferences
        </Button>
        <Button variant={activeTab === 'achievements' ? 'primary' : 'secondary'} icon={Award} onClick={() => setActiveTab('achievements')}>
          Achievements & Badges
        </Button>
      </div>

      {/* 3. Tab Contents */}
      {activeTab === 'profile' && (
        <GlassCard style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Edit Fitness Goals & Body Metrics</h3>
          <form onSubmit={handleUpdateProfileSubmit}>
            <Input label="Full Name" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} required />
            
            <div className="responsive-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
              <Input label="Age" type="number" value={profileForm.age} onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })} required />
              <Input label="Height (cm)" type="number" value={profileForm.height} onChange={(e) => setProfileForm({ ...profileForm, height: e.target.value })} required />
              <Input label="Weight (kg)" type="number" step="0.1" value={profileForm.weight} onChange={(e) => setProfileForm({ ...profileForm, weight: e.target.value })} required />
            </div>

            <div className="responsive-grid-split" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <SelectDropdown
                label="Primary Fitness Goal"
                value={profileForm.fitnessGoal}
                onChange={(e) => setProfileForm({ ...profileForm, fitnessGoal: e.target.value })}
                options={[
                  { value: 'hypertrophy', label: 'Muscle Building (Hypertrophy)' },
                  { value: 'fatloss', label: 'Fat Loss & Athletic Conditioning' },
                  { value: 'endurance', label: 'Stamina & Endurance' }
                ]}
              />
              <SelectDropdown
                label="Experience Level"
                value={profileForm.fitnessLevel}
                onChange={(e) => setProfileForm({ ...profileForm, fitnessLevel: e.target.value })}
                options={[
                  { value: 'beginner', label: 'Beginner' },
                  { value: 'intermediate', label: 'Intermediate' },
                  { value: 'advanced', label: 'Advanced' }
                ]}
              />
            </div>

            <Button type="submit" variant="primary" icon={Save} style={{ marginTop: '10px' }}>
              Save Profile Changes
            </Button>
          </form>
        </GlassCard>
      )}

      {activeTab === 'integrations' && (
        <GlassCard style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Connected Fitness & Health Devices</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { key: 'appleHealthSynced', title: 'Apple Health & Watch', desc: 'Sync active heart rate, steps, and basal calories', synced: settings.appleHealthSynced },
              { key: 'garminSynced', title: 'Garmin Connect', desc: 'Sync HRV status, sleep duration, and body battery', synced: settings.garminSynced },
              { key: 'stravaSynced', title: 'Strava GPS', desc: 'Sync outdoor runs, cycling, and cardio activities', synced: settings.stravaSynced },
              { key: 'googleFitSynced', title: 'Google Fit', desc: 'Sync Android step counter & activity logs', synced: settings.googleFitSynced }
            ].map((app) => (
              <div key={app.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'var(--bg-card-alt)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: '800' }}>{app.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{app.desc}</div>
                </div>
                <SwitchToggle
                  checked={app.synced}
                  onChange={(val) => handleToggleSetting(app.key, val)}
                />
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {activeTab === 'settings' && (
        <GlassCard style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Application Preferences & Privacy</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <SwitchToggle
              label="Push Notifications for Workout Timers & Rest Alerts"
              checked={settings.pushNotifications}
              onChange={(val) => handleToggleSetting('pushNotifications', val)}
            />
            <SwitchToggle
              label="Weekly Fitness Progress Email Digest"
              checked={settings.emailNotifications}
              onChange={(val) => handleToggleSetting('emailNotifications', val)}
            />
            <SwitchToggle
              label="Public Profile & Leaderboard Visibility"
              checked={settings.privacyPublic}
              onChange={(val) => handleToggleSetting('privacyPublic', val)}
            />

            <div style={{ paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
              <SelectDropdown
                label="App Interface Language"
                value={settings.language}
                onChange={(e) => handleToggleSetting('language', e.target.value)}
                options={[
                  { value: 'en', label: 'English (US)' },
                  { value: 'es', label: 'Spanish (Español)' },
                  { value: 'fr', label: 'French (Français)' },
                  { value: 'de', label: 'German (Deutsch)' }
                ]}
              />
            </div>

            <div style={{ paddingTop: '20px', borderTop: '1px solid var(--danger-bg)' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--danger)', marginBottom: '8px' }}>Danger Zone</h4>
              <Button variant="danger" icon={Trash2} onClick={() => setIsDeleteModalOpen(true)}>
                Delete Account & Purge Data
              </Button>
            </div>
          </div>
        </GlassCard>
      )}

      {activeTab === 'achievements' && (
        <GlassCard style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Unlocked Achievements & Badges</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            {[
              { title: '14-Day Streak Master', desc: 'Logged workouts for 14 consecutive days', date: 'Unlocked yesterday' },
              { title: 'Century Bench Lifter', desc: 'Pressed over 100 kg on Bench Press 1RM', date: 'Unlocked last week' },
              { title: 'Hydration Champion', desc: 'Met daily 3.0L water goal for 7 days', date: 'Unlocked 3 days ago' },
              { title: 'AI Routine Innovator', desc: 'Generated & completed 20 AI routines', date: 'Unlocked 2 weeks ago' }
            ].map((ach) => (
              <div key={ach.title} style={{ background: 'var(--bg-card-alt)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Award size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '800' }}>{ach.title}</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>{ach.desc}</div>
                  <div style={{ fontSize: '10px', color: 'var(--success)', marginTop: '6px', fontWeight: '700' }}>{ach.date}</div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Delete Account Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Confirm Account Deletion">
        <div style={{ color: 'var(--danger)', marginBottom: '16px', fontSize: '14px' }}>
          <strong>Warning:</strong> Deleting your account will permanently purge your workout history, nutrition logs, and AI fitness model records.
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="secondary" fullWidth onClick={() => setIsDeleteModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" fullWidth onClick={handleDeleteAccountConfirm}>
            Yes, Permanently Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default ProfileSettings;

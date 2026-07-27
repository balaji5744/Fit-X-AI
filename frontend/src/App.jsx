import React, { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import WorkoutPlanner from './pages/WorkoutPlanner';
import Nutrition from './pages/Nutrition';
import Analytics from './pages/Analytics';
import Recovery from './pages/Recovery';
import AiCoach from './pages/AiCoach';
import ProfileSettings from './pages/ProfileSettings';
import LandingPage from './pages/LandingPage';
import Sidebar from './components/Sidebar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui/ToastNotification';
import Modal from './components/ui/Modal';
import Button from './components/ui/Button';
import { Input } from './components/ui/Input';
import SelectDropdown from './components/ui/SelectDropdown';
import { ErrorBoundary } from './components/ErrorPages';
import OfflineBanner from './components/OfflineBanner';
import './styles/animations.css';

const MainApp = () => {
  const { user, isAuthenticated, updateProfile } = useAuth();
  const [currentRoute, setCurrentRoute] = useState('dashboard');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    age: user?.age || 26,
    height: user?.height || 178,
    weight: user?.weight || 74,
    fitnessGoal: user?.fitnessGoal || 'hypertrophy',
    fitnessLevel: user?.fitnessLevel || 'intermediate'
  });

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileForm);
      setIsProfileModalOpen(false);
    } catch (err) {}
  };

  return (
    <div className="app-container" style={{ minHeight: '100vh', background: 'var(--bg-main)', color: 'var(--text-main)' }}>
      <OfflineBanner />

      {!isAuthenticated ? (
        <LandingPage onLoginSuccess={() => setCurrentRoute('dashboard')} />
      ) : (
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: '100vh' }}>
          {/* Sidebar & Mobile Navigation */}
          <Sidebar currentRoute={currentRoute} onNavigate={setCurrentRoute} />

          {/* Main Content Area */}
          <main style={{ flex: 1, minWidth: 0, overflowX: 'hidden', paddingBottom: isMobile ? '76px' : '0px' }}>
            {currentRoute === 'dashboard' && (
              <Dashboard
                onNavigateToWorkout={() => setCurrentRoute('workouts')}
                onNavigateToAnalytics={() => setCurrentRoute('analytics')}
              />
            )}
            {currentRoute === 'workouts' && <WorkoutPlanner />}
            {currentRoute === 'nutrition' && <Nutrition />}
            {currentRoute === 'analytics' && <Analytics />}
            {currentRoute === 'recovery' && <Recovery />}
            {currentRoute === 'ai-coach' && <AiCoach />}
            {currentRoute === 'profile-settings' && <ProfileSettings />}
          </main>
        </div>
      )}

      {/* Profile Edit Modal */}
      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} title="Edit User Profile & Metrics">
        <form onSubmit={handleUpdateProfile}>
          <Input label="Full Name" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            <Input label="Age" type="number" value={profileForm.age} onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })} />
            <Input label="Height (cm)" type="number" value={profileForm.height} onChange={(e) => setProfileForm({ ...profileForm, height: e.target.value })} />
            <Input label="Weight (kg)" type="number" value={profileForm.weight} onChange={(e) => setProfileForm({ ...profileForm, weight: e.target.value })} />
          </div>
          <SelectDropdown
            label="Fitness Goal"
            value={profileForm.fitnessGoal}
            onChange={(e) => setProfileForm({ ...profileForm, fitnessGoal: e.target.value })}
            options={[
              { value: 'hypertrophy', label: 'Muscle Building' },
              { value: 'fatloss', label: 'Fat Loss' },
              { value: 'endurance', label: 'Endurance' }
            ]}
          />
          <Button type="submit" variant="primary" fullWidth style={{ marginTop: '14px' }}>
            Save Changes
          </Button>
        </form>
      </Modal>
    </div>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;

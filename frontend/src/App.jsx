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
import OnboardingWizard from './components/OnboardingWizard';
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
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Trigger Phase 1 Onboarding Wizard if user has not completed onboarding
  useEffect(() => {
    if (user && user.hasCompletedOnboarding === false) {
      setIsOnboardingOpen(true);
    }
  }, [user]);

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
                onOpenOnboarding={() => setIsOnboardingOpen(true)}
              />
            )}
            {currentRoute === 'workouts' && <WorkoutPlanner />}
            {currentRoute === 'nutrition' && <Nutrition />}
            {currentRoute === 'analytics' && <Analytics />}
            {currentRoute === 'recovery' && <Recovery />}
            {currentRoute === 'ai-coach' && <AiCoach />}
            {currentRoute === 'profile-settings' && <ProfileSettings />}
          </main>

          {/* Phase 1 Essential Onboarding Wizard */}
          <OnboardingWizard
            isOpen={isOnboardingOpen}
            onClose={() => setIsOnboardingOpen(false)}
            onFinish={() => setCurrentRoute('dashboard')}
          />
        </div>
      )}
    </div>
  );
};

export default function App() {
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

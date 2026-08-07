import React, { useState, useEffect } from 'react';
import { NavView, Concourse, UserRole, CandidateProfile, ThemeMode } from './types';
import { INITIAL_CANDIDATE, MOCK_CONCOURS } from './data/mockData';
import { NavigationSidebar } from './components/NavigationSidebar';
import { TopHeader } from './components/TopHeader';
import { OralSimulatorView } from './components/OralSimulatorView';
import { CatalogueView } from './components/CatalogueView';
import { ConcourseDetailView } from './components/ConcourseDetailView';
import { PastPapersView } from './components/PastPapersView';
import { QuizExamView } from './components/QuizExamView';
import { FlashcardsView } from './components/FlashcardsView';
import { AiQuizGenView } from './components/AiQuizGenView';
import { CalendarView } from './components/CalendarView';
import { ForumView } from './components/ForumView';
import { TutorChatView } from './components/TutorChatView';
import { OrientationView } from './components/OrientationView';
import { PricingView } from './components/PricingView';
import { ProfileView } from './components/ProfileView';
import { DashboardView } from './components/DashboardView';
import { AnalyticsView } from './components/AnalyticsView';
import { TeacherDashboardView } from './components/TeacherDashboardView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { AuthView } from './components/AuthView';
import { CheckpointsView } from './components/CheckpointsView';
import { LandingView } from './components/LandingView';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [userRole, setUserRole] = useState<UserRole>('candidat');
  const [candidate, setCandidate] = useState<CandidateProfile>(INITIAL_CANDIDATE);
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [selectedConcourse, setSelectedConcourse] = useState<Concourse>(MOCK_CONCOURS[0]);
  const [sessionTimeSeconds, setSessionTimeSeconds] = useState(863);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);

  // Global Session Timer Interval
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionTimeSeconds((prev) => (prev >= 1800 ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatSessionTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartSimulation = () => {
    setActiveView('simulations');
    setSessionTimeSeconds(863);
  };

  const handleSelectConcourse = (conc: Concourse) => {
    setSelectedConcourse(conc);
    setActiveView('concourse_detail');
  };

  const handleLoginSuccess = (user: { name: string; role: UserRole; isPremium: boolean }) => {
    setUserRole(user.role);
    setCandidate((prev) => ({
      ...prev,
      name: user.name,
      role: user.role,
      isPremium: user.isPremium,
    }));
    setIsAuthenticated(true);
    if (user.role === 'enseignant') setActiveView('teacher_dashboard');
    else if (user.role === 'admin') setActiveView('admin_dashboard');
    else setActiveView('dashboard');
  };

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  if (!isAuthenticated) {
    return <AuthView onLoginSuccess={handleLoginSuccess} />;
  }

  // Full Landing Page view option
  if (activeView === 'landing') {
    return (
      <LandingView
        onLoginClick={(role) => {
          setUserRole(role);
          setCandidate((prev) => ({ ...prev, role }));
          if (role === 'enseignant') setActiveView('teacher_dashboard');
          else if (role === 'admin') setActiveView('admin_dashboard');
          else setActiveView('dashboard');
        }}
        onExploreConcours={() => setActiveView('catalogue')}
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className={`font-sans min-h-screen flex flex-col lg:flex-row overflow-hidden transition-colors duration-300 ${
      themeMode === 'light' ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
    }`}>
      
      {/* Sidebar Navigation */}
      <NavigationSidebar
        activeView={activeView}
        setActiveView={setActiveView}
        onNewSimulation={handleStartSimulation}
        userRole={userRole}
        setUserRole={(role) => {
          setUserRole(role);
          setCandidate((prev) => ({ ...prev, role }));
        }}
        onOpenNotifications={() => setShowNotificationsModal(true)}
        unreadNotifsCount={2}
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col lg:ml-64 h-[calc(100vh-56px)] lg:h-screen overflow-hidden">
        
        {/* Top Header */}
        <TopHeader
          activeView={activeView}
          setActiveView={setActiveView}
          sessionTimeFormatted={formatSessionTime(sessionTimeSeconds)}
          onNotificationsClick={() => setShowNotificationsModal(true)}
          userName={candidate.name}
          userRole={userRole}
          onLogout={() => setIsAuthenticated(false)}
        />

        {/* View Viewport */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
          
          {activeView === 'dashboard' && (
            <DashboardView
              setActiveView={setActiveView}
              onStartSimulation={handleStartSimulation}
              candidate={candidate}
              onSelectConcourse={(id) => {
                const found = MOCK_CONCOURS.find((c) => c.id === id) || MOCK_CONCOURS[0];
                handleSelectConcourse(found);
              }}
            />
          )}

          {activeView === 'checkpoints' && (
            <CheckpointsView
              onStartCheckpointTask={(taskId) => {
                if (taskId.includes('oral') || taskId.includes('sim')) {
                  handleStartSimulation();
                } else {
                  setActiveView('past_papers');
                }
              }}
            />
          )}

          {activeView === 'catalogue' && (
            <CatalogueView
              onSelectConcourse={handleSelectConcourse}
              onStartSimulation={handleStartSimulation}
            />
          )}

          {activeView === 'concourse_detail' && (
            <ConcourseDetailView
              concourse={selectedConcourse}
              onBack={() => setActiveView('catalogue')}
              onStartQuiz={() => setActiveView('quiz_exam')}
              onStartOral={handleStartSimulation}
            />
          )}

          {activeView === 'past_papers' && <PastPapersView />}

          {activeView === 'quiz_exam' && <QuizExamView />}

          {activeView === 'flashcards' && <FlashcardsView />}

          {activeView === 'ai_quiz_gen' && <AiQuizGenView />}

          {activeView === 'calendar' && <CalendarView />}

          {activeView === 'forum' && <ForumView />}

          {activeView === 'simulations' && (
            <OralSimulatorView
              concourseTitle={selectedConcourse ? selectedConcourse.title : 'ENAM Cycle A'}
              onFinishSimulation={() => setActiveView('analytics')}
            />
          )}

          {activeView === 'tutors' && <TutorChatView />}

          {activeView === 'orientation' && <OrientationView />}

          {activeView === 'pricing' && <PricingView />}

          {activeView === 'analytics' && <AnalyticsView />}

          {activeView === 'profile' && <ProfileView />}

          {activeView === 'teacher_dashboard' && <TeacherDashboardView />}

          {activeView === 'admin_dashboard' && <AdminDashboardView />}

        </div>

      </main>

      {/* Notification Center Modal */}
      {showNotificationsModal && (
        <NotificationCenterModal onClose={() => setShowNotificationsModal(false)} />
      )}

    </div>
  );
}

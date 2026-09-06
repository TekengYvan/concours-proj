import React, { useState, useEffect, useCallback, useRef } from 'react';
import { NavView, Concourse, UserRole, CandidateProfile } from './types';
import { fetchConcours, fetchEnrollments, getCurrentUser, logoutUser, enrollInConcourse, leaveConcourse, fetchActivitySummary, fetchNotifications, heartbeatStudySession } from './services/api';
import { mapConcours } from './services/mappers';
import { NavigationSidebar } from './components/NavigationSidebar';
import { TopHeader } from './components/TopHeader';
import { LandingView } from './components/LandingView';
import { DashboardView } from './components/DashboardView';
import { CheckpointsView } from './components/CheckpointsView';
import { CatalogueView } from './components/CatalogueView';
import { ConcourseDetailView } from './components/ConcourseDetailView';
import { PastPapersView } from './components/PastPapersView';
import { QuizExamView } from './components/QuizExamView';
import { FlashcardsView } from './components/FlashcardsView';
import { AiQuizGenView } from './components/AiQuizGenView';
import { CalendarView } from './components/CalendarView';
import { ForumView } from './components/ForumView';
import { OralSimulatorView } from './components/OralSimulatorView';
import { TutorChatView } from './components/TutorChatView';
import { OrientationView } from './components/OrientationView';
import { MentalHealthView } from './components/MentalHealthView';
import { PricingView } from './components/PricingView';
import { AnalyticsView } from './components/AnalyticsView';
import { ProfileView } from './components/ProfileView';
import { TeacherDashboardView } from './components/TeacherDashboardView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { ResourceLibraryView } from './components/ResourceLibraryView';
import { LeaderboardView } from './components/LeaderboardView';
import { CoursesView } from './components/CoursesView';
import { FullExamView } from './components/FullExamView';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { AuthView } from './components/AuthView';
import { ChatWidget } from './components/ChatWidget';

// Navigation is only a convenience. These rules also guard direct view changes.
const ROLE_HOME: Record<UserRole, NavView> = {
  candidat: 'dashboard',
  enseignant: 'teacher_dashboard',
  admin: 'admin_dashboard',
};

const ROLE_ACCESS: Record<UserRole, NavView[]> = {
  candidat: ['dashboard', 'checkpoints', 'catalogue', 'concourse_detail', 'courses', 'past_papers', 'quiz_exam', 'full_exam', 'flashcards', 'ai_quiz_gen', 'calendar', 'forum', 'simulations', 'tutors', 'resources', 'leaderboard', 'orientation', 'mental_health', 'pricing', 'analytics', 'profile'],
  enseignant: ['teacher_dashboard', 'teacher_messages', 'teacher_content', 'teacher_grading', 'forum', 'profile'],
  admin: ['admin_dashboard', 'admin_users', 'admin_concours', 'admin_structure', 'admin_moderation', 'forum', 'profile'],
};

const NEW_CANDIDATE_TEMPLATE: CandidateProfile = {
  name: '',
  email: '',
  phone: '',
  address: '',
  diploma: '',
  university: '',
  targetConcours: '',
  memberSince: '',
  activePrep: '',
  avatarUrl: '',
  role: 'candidat',
  isPremium: true,
  interests: [],
  enrolledConcoursIds: [],
  stats: {
    completedCourses: 0,
    averageScore: 0,
    simulationHours: 0,
    completedQuizzes: 0,
    flashcardsMastered: 0,
    passProbability: 0,
  },
  security: {
    twoFactorEnabled: false,
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
  },
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<UserRole>('candidat');
  const [candidate, setCandidate] = useState<CandidateProfile>(NEW_CANDIDATE_TEMPLATE);

  const [activeView, setActiveView] = useState<NavView>('landing');
  const [concoursList, setConcoursList] = useState<Concourse[]>([]);
  const [selectedConcourse, setSelectedConcourse] = useState<Concourse | null>(null);
  const [activeConcourseId, setActiveConcourseId] = useState<string>('enam-a');
  const [enrolledConcoursIds, setEnrolledConcoursIds] = useState<string[]>([]);
  const [sessionTimeSeconds, setSessionTimeSeconds] = useState(0);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [examLocked, setExamLocked] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [sessionRestored, setSessionRestored] = useState(false);
  const studySessionKeyRef = useRef<string>('');

  // Visible timer for the current active session.
  useEffect(() => {
    if (!isAuthenticated || document.hidden) return;
    const interval = setInterval(() => {
      if (!document.hidden) setSessionTimeSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const refreshUnread = () => fetchNotifications()
      .then((items) => setUnreadNotifications(items.filter((item: any) => !item.read).length))
      .catch(() => undefined);
    const interval = window.setInterval(refreshUnread, 30000);
    window.addEventListener('focus', refreshUnread);
    return () => { window.clearInterval(interval); window.removeEventListener('focus', refreshUnread); };
  }, [isAuthenticated]);

  // Persist genuine active work time; long heartbeat gaps are rejected server-side as idle.
  useEffect(() => {
    if (!isAuthenticated || userRole !== 'candidat') return;
    const newKey = () => {
      studySessionKeyRef.current = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;
      setSessionTimeSeconds(0);
    };
    const pulse = (action: 'heartbeat' | 'end' = 'heartbeat') => {
      if (!studySessionKeyRef.current) newKey();
      return heartbeatStudySession({
        sessionKey: studySessionKeyRef.current,
        action,
        context: { view: activeView, concoursId: activeConcourseId },
      }).then((summary) => setCandidate((current) => ({
        ...current,
        stats: { ...current.stats, studyHours: summary.totalHours, simulationHours: summary.totalHours },
      }))).catch(() => undefined);
    };
    newKey();
    pulse();
    const interval = window.setInterval(() => { if (!document.hidden) pulse(); }, 30000);
    const visibility = () => {
      if (document.hidden) pulse('end');
      else { newKey(); pulse(); }
    };
    const beforeUnload = () => {
      const token = localStorage.getItem('prepconcours_token');
      if (!token || !studySessionKeyRef.current) return;
      fetch('/api/study-sessions/', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ sessionKey: studySessionKeyRef.current, action: 'end', context: { view: activeView, concoursId: activeConcourseId } }),
      }).catch(() => undefined);
    };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('beforeunload', beforeUnload);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('beforeunload', beforeUnload);
      pulse('end');
    };
  }, [isAuthenticated, userRole]);

  // Restore the authenticated session from the persistent API token.
  useEffect(() => {
    async function restoreSession() {
      if (!localStorage.getItem('prepconcours_token')) {
        setSessionRestored(true);
        return;
      }
      try {
        const rawUser = await getCurrentUser();
        const profile = rawUser.profile || {};
        const role = (rawUser.role || 'candidat') as UserRole;
        setUserRole(role);
        setCandidate((current) => ({
          ...current,
          name: `${rawUser.first_name || ''} ${rawUser.last_name || ''}`.trim() || rawUser.username,
          email: rawUser.email || '', phone: profile.phone || '', address: profile.address || '',
          diploma: profile.diploma || '', university: profile.university || '',
          targetConcours: profile.target_concours || '', memberSince: rawUser.date_joined?.slice(0, 4) || '',
          avatarUrl: profile.avatar_url || '', role, isPremium: Boolean(profile.is_premium),
          interests: profile.interests || [], security: {
            twoFactorEnabled: Boolean(profile.two_factor_enabled), emailNotifications: profile.email_notifications !== false,
            smsNotifications: Boolean(profile.sms_notifications), pushNotifications: profile.push_notifications !== false,
          },
        }));
        setIsAuthenticated(true);
        setActiveView(ROLE_HOME[role]);
      } catch {
        localStorage.removeItem('prepconcours_token');
      } finally {
        setSessionRestored(true);
      }
    }
    restoreSession();
  }, []);

  useEffect(() => {
    const profileUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ avatarUrl?: string; name?: string }>).detail;
      setCandidate((current) => ({ ...current, ...(detail?.avatarUrl ? { avatarUrl: detail.avatarUrl } : {}), ...(detail?.name ? { name: detail.name } : {}) }));
    };
    window.addEventListener('prepconcours:profile-updated', profileUpdated);
    return () => window.removeEventListener('prepconcours:profile-updated', profileUpdated);
  }, []);

  useEffect(() => {
    async function loadPersistentData() {
      try {
        const raw = await fetchConcours();
        const mapped = raw.map(mapConcours);
        setConcoursList(mapped);
        setSelectedConcourse((current) => current || mapped[0] || null);
        setActiveConcourseId((current) => current || mapped[0]?.id || '');
        if (isAuthenticated) {
          const [enrollments, summary, notifications] = await Promise.all([fetchEnrollments(), fetchActivitySummary(), fetchNotifications()]);
          const ids = enrollments.map((item: any) => item.concourse_detail?.id_code).filter(Boolean);
          setEnrolledConcoursIds(ids);
          setCandidate((current) => ({ ...current, enrolledConcoursIds: ids, stats: { ...current.stats, ...summary } }));
          setUnreadNotifications(notifications.filter((item: any) => !item.read).length);
        }
      } catch {
        // Individual pages display explicit API errors; App keeps navigation available.
      }
    }
    loadPersistentData();
  }, [isAuthenticated]);

  useEffect(() => {
    const unauthorized = () => {
      localStorage.removeItem('prepconcours_token');
      setIsAuthenticated(false);
      setActiveView('auth');
    };
    window.addEventListener('prepconcours:unauthorized', unauthorized);
    return () => window.removeEventListener('prepconcours:unauthorized', unauthorized);
  }, []);

  const formatSessionTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hours > 0 ? `${hours.toString().padStart(2, '0')}:` : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Block navigation while an exam is in progress
  const navigate = useCallback(
    (view: NavView) => {
      if (examLocked && view !== 'quiz_exam' && view !== 'full_exam') return; // lock navigation during exam
      if (!ROLE_ACCESS[userRole].includes(view)) {
        setActiveView(ROLE_HOME[userRole]);
        return;
      }
      setActiveView(view);
    },
    [examLocked, userRole]
  );

  useEffect(() => {
    if (isAuthenticated && !ROLE_ACCESS[userRole].includes(activeView)) {
      setActiveView(ROLE_HOME[userRole]);
    }
  }, [activeView, isAuthenticated, userRole]);

  const handleStartSimulation = () => {
    setActiveView('simulations');
    setSessionTimeSeconds(0);
  };

  const handleSelectConcourse = (conc: Concourse) => {
    setSelectedConcourse(conc);
    setActiveConcourseId(conc.id);
    setActiveView('concourse_detail');
  };

  const handleToggleEnroll = async () => {
    if (!selectedConcourse) return;
    const enrolled = enrolledConcoursIds.includes(selectedConcourse.id);
    if (enrolled) await leaveConcourse(selectedConcourse.id);
    else await enrollInConcourse(selectedConcourse.id);
    setEnrolledConcoursIds((prev) => enrolled ? prev.filter((id) => id !== selectedConcourse.id) : [...prev, selectedConcourse.id]);
    const refreshed = (await fetchConcours()).map(mapConcours);
    setConcoursList(refreshed);
    setSelectedConcourse(refreshed.find((item) => item.id === selectedConcourse.id) || null);
  };

  const handleLoginSuccess = (user: {
    name: string;
    email: string;
    role: UserRole;
    isPremium: boolean;
    targetConcours?: string;
    concoursId?: string;
  }) => {
    setUserRole(user.role);
    setCandidate({
      ...NEW_CANDIDATE_TEMPLATE,
      name: user.name,
      email: user.email,
      role: user.role,
      isPremium: user.isPremium,
      targetConcours: user.targetConcours || '',
    });
    if (user.concoursId) setActiveConcourseId(user.concoursId);
    setIsAuthenticated(true);
    if (user.role === 'enseignant') setActiveView('teacher_dashboard');
    else if (user.role === 'admin') setActiveView('admin_dashboard');
    else setActiveView('dashboard');
  };

  const handleLogout = async () => {
    await logoutUser();
    setIsAuthenticated(false);
    setUserRole('candidat');
    setActiveView('landing');
    setExamLocked(false);
  };

  if (!sessionRestored) return <div className="min-h-screen grid place-items-center text-sm text-slate-500">Chargement de votre espace…</div>;

  // Auth view (login / signup / forgot) — shown even when not authenticated
  if (activeView === 'auth') {
    return (
      <AuthView
        onLoginSuccess={handleLoginSuccess}
        onBackToLanding={() => setActiveView('landing')}
      />
    );
  }

  // Public catalogue (no auth required)
  if (activeView === 'catalog_public') {
    return (
      <CatalogueView
        onSelectConcourse={(conc) => {
          setSelectedConcourse(conc);
          setActiveConcourseId(conc.id);
          setActiveView('concourse_detail');
        }}
        onStartSimulation={() => setActiveView('auth')}
      />
    );
  }

  // Not authenticated -> show Landing (public) with login/signup
  if (!isAuthenticated) {
    return (
      <LandingView
        onLoginClick={(role) => {
          setUserRole(role);
          setActiveView('auth');
        }}
        onExploreConcours={() => setActiveView('catalog_public')}
      />
    );
  }

  // Authenticated landing page view
  if (activeView === 'landing') {
    return (
      <LandingView
        onLoginClick={(role) => {
          setUserRole(role);
          setActiveView('auth');
        }}
        onExploreConcours={() => setActiveView('catalogue')}
      />
    );
  }

  const activeConcourse = concoursList.find((c) => c.id === activeConcourseId) || concoursList[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col lg:flex-row overflow-hidden">
      {/* Sidebar Navigation */}
      <NavigationSidebar
        activeView={activeView}
        setActiveView={navigate}
        onNewSimulation={handleStartSimulation}
        userRole={userRole}
        onOpenNotifications={() => setShowNotificationsModal(true)}
        unreadNotifsCount={unreadNotifications}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col lg:ml-64 h-[calc(100vh-56px)] lg:h-screen overflow-hidden">
        {/* Top Header */}
        <TopHeader
          activeView={activeView}
          setActiveView={navigate}
          sessionTimeFormatted={formatSessionTime(sessionTimeSeconds)}
          onNotificationsClick={() => setShowNotificationsModal(true)}
          userName={candidate.name}
          avatarUrl={candidate.avatarUrl}
          userRole={userRole}
          onLogout={handleLogout}
        />

        {/* View Viewport */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
          {activeView === 'dashboard' && (
            <DashboardView
              setActiveView={navigate}
              onStartSimulation={handleStartSimulation}
              candidate={candidate}
              onSelectConcourse={(id) => {
                const found = concoursList.find((c) => c.id === id);
                if (found) handleSelectConcourse(found);
              }}
            />
          )}

          {activeView === 'checkpoints' && (
            <CheckpointsView
              setActiveView={navigate}
              onStartSimulation={handleStartSimulation}
              onStartCheckpointTask={(taskId) => {
                if (taskId.includes('oral') || taskId.includes('sim')) {
                  handleStartSimulation();
                } else if (taskId.includes('quiz')) {
                  setActiveView('quiz_exam');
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

          {activeView === 'courses' && (
            <CoursesView
              activeConcourseId={activeConcourseId}
              enrolledConcoursIds={enrolledConcoursIds}
              onConcourseChange={(id) => setActiveConcourseId(id)}
            />
          )}

          {activeView === 'concourse_detail' && (
            <ConcourseDetailView
              concourse={selectedConcourse || activeConcourse}
              onBack={() => setActiveView('catalogue')}
              onStartQuiz={() => setActiveView('quiz_exam')}
              onStartOral={handleStartSimulation}
              isEnrolled={Boolean(selectedConcourse && enrolledConcoursIds.includes(selectedConcourse.id))}
              onToggleEnroll={handleToggleEnroll}
            />
          )}

          {activeView === 'past_papers' && (
            <PastPapersView activeConcourseId={activeConcourseId} />
          )}

          {activeView === 'quiz_exam' && (
            <QuizExamView
              activeConcourseId={activeConcourseId}
              enrolledConcoursIds={enrolledConcoursIds}
              onConcourseChange={(id) => setActiveConcourseId(id)}
              onExamLockChange={(locked) => setExamLocked(locked)}
            />
          )}

{activeView === 'full_exam' && (
            <FullExamView
              activeConcourseId={activeConcourseId}
              enrolledConcoursIds={enrolledConcoursIds}
              onConcourseChange={(id) => setActiveConcourseId(id)}
              onExamLockChange={(locked) => setExamLocked(locked)}
            />
          )}

          {activeView === 'flashcards' && (
            <FlashcardsView activeConcourseId={activeConcourseId} />
          )}

          {activeView === 'resources' && <ResourceLibraryView />}

          {activeView === 'ai_quiz_gen' && <AiQuizGenView />}

          {activeView === 'calendar' && <CalendarView />}

          {activeView === 'forum' && <ForumView />}

          {activeView === 'leaderboard' && <LeaderboardView setActiveView={navigate} />}

          {activeView === 'simulations' && (
            <OralSimulatorView
              concourseTitle={activeConcourse ? activeConcourse.title : ''}
              activeConcourseId={activeConcourseId}
              enrolledConcoursIds={enrolledConcoursIds}
              onConcourseChange={(id) => setActiveConcourseId(id)}
              onFinishSimulation={() => setActiveView('analytics')}
            />
          )}

          {activeView === 'tutors' && <TutorChatView />}

          {activeView === 'orientation' && <OrientationView />}

          {activeView === 'mental_health' && <MentalHealthView />}

          {activeView === 'pricing' && <PricingView />}

          {activeView === 'analytics' && <AnalyticsView />}

          {activeView === 'profile' && <ProfileView role={userRole} />}

          {activeView === 'teacher_dashboard' && <TeacherDashboardView initialTab="dashboard" />}
          {activeView === 'teacher_messages' && <TeacherDashboardView initialTab="chat" />}
          {activeView === 'teacher_content' && <TeacherDashboardView initialTab="content" />}
          {activeView === 'teacher_grading' && <TeacherDashboardView initialTab="grading" />}

          {activeView === 'admin_dashboard' && <AdminDashboardView initialTab="pilotage" />}
          {activeView === 'admin_users' && <AdminDashboardView initialTab="users" />}
          {activeView === 'admin_concours' && <AdminDashboardView initialTab="pedagogical" />}
          {activeView === 'admin_structure' && <AdminDashboardView initialTab="platform" />}
          {activeView === 'admin_moderation' && <AdminDashboardView initialTab="moderation" />}
        </div>
      </main>

      {/* Floating AI Assistant (candidate only) */}
{userRole === 'candidat' && activeView !== 'simulations' && activeView !== 'full_exam' && !examLocked && (
        <ChatWidget userName={candidate.name} />
      )}

      {/* Notification Center Modal */}
      {showNotificationsModal && (
        <NotificationCenterModal onClose={() => setShowNotificationsModal(false)} onReadChange={setUnreadNotifications} onNavigate={navigate} />
      )}
    </div>
  );
}

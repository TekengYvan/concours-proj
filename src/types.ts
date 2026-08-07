export type UserRole = 'candidat' | 'enseignant' | 'admin';

export type ThemeMode = 'dark' | 'light';

export type NavView =
  | 'landing'
  | 'dashboard'
  | 'checkpoints'
  | 'catalogue'
  | 'concourse_detail'
  | 'past_papers'
  | 'quiz_exam'
  | 'flashcards'
  | 'ai_quiz_gen'
  | 'calendar'
  | 'forum'
  | 'simulations'
  | 'tutors'
  | 'orientation'
  | 'mental_health'
  | 'pricing'
  | 'analytics'
  | 'profile'
  | 'teacher_dashboard'
  | 'admin_dashboard';

export interface Concourse {
  id: string;
  title: string;
  category: 'Administratif' | 'Militaire & Sécurité' | 'Santé' | 'Justice & Droit' | 'Finances' | 'Ingénierie & Tech' | 'Enseignement (ENS)';
  categoryColor: 'blue' | 'red' | 'amber' | 'emerald' | 'purple' | 'cyan' | 'indigo';
  icon: string;
  nextSession: string;
  enrolled: number;
  description: string;
  difficulty: 'Intermédiaire' | 'Avancé' | 'Exigeant';
  modulesCount: number;
  requirements?: string[];
  subjects?: string[];
  examDate?: string;
  registrationDeadline?: string;
  successRate?: string;
  careerPaths?: string[];
}

export interface OralQuestion {
  id: number;
  number: number;
  total: number;
  text: string;
  category: string;
  timeLimitSeconds: number;
}

export interface AnalysisMeters {
  clarity: number;
  relevance: number;
  posture: number;
  coachTip: string;
  juryFeedback?: string;
}

export interface TutorAttachment {
  name: string;
  size: string;
  type: string;
}

export interface TutorMessage {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  timestamp: string;
  attachment?: TutorAttachment;
}

export interface TutorProfile {
  id: string;
  name: string;
  role: string;
  badge: string;
  email: string;
  availability: string;
  rating: number;
  reviewsCount: number;
  avatarUrl: string;
  online: boolean;
  specialty: string;
}

export interface CandidateProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  diploma: string;
  university: string;
  targetConcours: string;
  memberSince: string;
  activePrep: string;
  avatarUrl: string;
  role: UserRole;
  isPremium: boolean;
  stats: {
    completedCourses: number;
    averageScore: number;
    simulationHours: number;
    completedQuizzes: number;
    flashcardsMastered: number;
    passProbability: number;
  };
  security: {
    twoFactorEnabled: boolean;
    emailNotifications: boolean;
    smsNotifications: boolean;
    pushNotifications: boolean;
  };
}

export interface SimulationHistory {
  id: string;
  date: string;
  concourse: string;
  score: number;
  duration: string;
  clarity: number;
  relevance: number;
  posture: number;
  feedback: string;
}

export interface PastPaper {
  id: string;
  title: string;
  concourse: string;
  year: number;
  session: string;
  subject: string;
  duration: string;
  coefficient: number;
  pdfUrl?: string;
  questionsCount: number;
  solutionAvailable: boolean;
  contentPreview: string;
  officialCorrectionText: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  subject: string;
  category?: string;
}

export interface Flashcard {
  id: string;
  subject: string;
  front: string;
  back: string;
  category: string;
  mastered?: boolean;
}

export interface RevisionEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  type: 'quiz' | 'oral' | 'exam' | 'study' | 'deadline';
  concourse: string;
  completed: boolean;
}

export interface ForumPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  authorBadge: string;
  concourseTag: string;
  title: string;
  content: string;
  timestamp: string;
  likes: number;
  repliesCount: number;
  aiVerified?: boolean;
  replies?: {
    id: string;
    authorName: string;
    authorAvatar: string;
    text: string;
    timestamp: string;
    isAi?: boolean;
  }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'reminder' | 'exam' | 'tutor' | 'system' | 'badge';
}

export interface CheckpointTask {
  id: string;
  title: string;
  type: 'quiz' | 'paper' | 'oral' | 'reading';
  completed: boolean;
  points: number;
  targetId?: string;
}

export interface CheckpointMilestone {
  id: string;
  number: number;
  title: string;
  description: string;
  concourse: string;
  status: 'completed' | 'in_progress' | 'locked';
  progressPercent: number;
  unlockedAt?: string;
  badgeAwarded?: string;
  tasks: CheckpointTask[];
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  badge?: string;
  features: string[];
  recommended?: boolean;
}

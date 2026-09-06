export type UserRole = 'candidat' | 'enseignant' | 'admin';

export type ThemeMode = 'dark' | 'light';

export type NavView =
| 'landing'
  | 'auth'
  | 'catalog_public'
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
  | 'teacher_messages'
  | 'teacher_content'
  | 'teacher_grading'
  | 'admin_dashboard'
  | 'admin_users'
  | 'admin_concours'
  | 'admin_structure'
  | 'admin_moderation'
  | 'resources'
  | 'courses'
  | 'leaderboard'
  | 'full_exam';

export interface Concourse {
  id: string;
  databaseId?: number;
  title: string;
  category: string;
  categoryColor: 'blue' | 'red' | 'amber' | 'emerald' | 'purple' | 'cyan' | 'indigo';
  icon: string;
  nextSession: string;
  enrolled: number;
  description: string;
  difficulty: 'Intermédiaire' | 'Avancé' | 'Exigeant' | 'Non renseigné';
  modulesCount: number;
  requirements?: string[];
  subjects?: string[];
  examDate?: string;
  registrationDeadline?: string;
  successRate?: string;
  careerPaths?: string[];
  sourceName?: string;
  sourceUrl?: string;
  verifiedAt?: string;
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
  interests: string[];
  enrolledConcoursIds: string[];
  stats: {
    completedCourses: number;
    averageScore: number;
    simulationHours: number;
    studyHours?: number;
    assessmentHours?: number;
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

export interface QuizConfig {
  concourseId: string;
  title: string;
  durationMinutes: number;
  questionCount: number;
  passingScore: number;
  concourse: string;
}

export interface QuizBank {
  config: QuizConfig;
  questions: QuizQuestion[];
}

// ——— Full Exam Blanc (reproduces the real composition of each concours) ———

export interface ExamQcmQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface ExamEpreuve {
  id: string;
  title: string;
  subject: string;
  type: 'qcm' | 'dissertation' | 'cas_pratique' | 'questions_courtes' | 'code';
  durationMinutes: number;
  coefficient: number;
  instructions?: string[];
  sections?: Array<{ title: string; points: number; description: string }>;
  totalPoints?: number;
  // For QCM
  questions?: ExamQcmQuestion[];
  // For dissertation / cas pratique
  thesis?: string;
  correction?: string;
  // Model answer for essays (shows the "good answer" after correction)
  modelAnswer?: string;
  language?: string;
  starterCode?: string;
}

export interface ExamOralQuestion {
  id: number;
  text: string;
  category?: string;
  suggestedAnswer: string;
  timeLimitSeconds: number;
}

export interface ExamBlanc {
  id: string;
  concourseId: string;
  concourse: string;
  title: string;
  description: string;
  passingScore: number; // % weighted average required
  officialStructure?: boolean;
  structureNotice?: string;
  sourceName?: string;
  sourceUrl?: string;
  epreuves: ExamEpreuve[];
  oral?: OralEpreuve;
}

export interface OralEpreuve {
  title: string;
  durationMinutes: number;
  coefficient: number;
  questions: ExamOralQuestion[];
}

export interface Flashcard {
  id: string;
  contentId?: number;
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
    authorBadge?: string;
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
  actionUrl?: string;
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
  contentId?: number;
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

export interface Resource {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'audio' | 'fiche' | 'glossaire';
  concourse: string;
  subject: string;
  description: string;
  size?: string;
  duration?: string;
  pages?: number;
  downloads: number;
  tags: string[];
  premium: boolean;
  updatedAt: string;
  author: string;
  url?: string;
}

export interface Course {
  id: string;
  contentId?: number;
  title: string;
  concourse: string;
  subject: string;
  instructor: string;
  description: string;
  level: 'Débutant' | 'Intermédiaire' | 'Avancé';
  duration: string;
  lessonsCount: number;
  progress: number;
  modules: {
    id: string;
    title: string;
    lessons: {
      id: string;
      title: string;
      type: 'video' | 'pdf' | 'quiz' | 'exercise';
      duration: string;
      completed: boolean;
      summary?: string;
      url?: string;
      videoUrl?: string;
      documentUrl?: string;
      content?: string;
    }[];
  }[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatarUrl: string;
  concourse: string;
  score: number;
  quizzesPassed: number;
  rank: number;
  isCurrentUser?: boolean;
}

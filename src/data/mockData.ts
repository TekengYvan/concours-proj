import {
  Concourse,
  OralQuestion,
  TutorProfile,
  TutorMessage,
  CandidateProfile,
  SimulationHistory,
  PastPaper,
  QuizQuestion,
  Flashcard,
  RevisionEvent,
  ForumPost,
  NotificationItem,
  SubscriptionPlan,
  CheckpointMilestone,
} from '../types';

export const MOCK_CONCOURS: Concourse[] = [
  {
    id: 'enam-a',
    title: 'ENAM Cycle A & B',
    category: 'Administratif',
    categoryColor: 'blue',
    icon: 'account_balance',
    nextSession: 'Oct 2024',
    enrolled: 4250,
    description: 'Grande École de la Haute Fonction Publique. Administration Générale, Greffe et Régies Financières.',
    difficulty: 'Exigeant',
    modulesCount: 32,
    requirements: ['Master 2 ou Licence en Droit / Éco / Gestion', 'Moins de 32 ans au 1er Janvier'],
    subjects: ['Droit Administratif', 'Économie Publique', 'Culture Générale & Enjeux Géopolitiques', 'Grand Entretien Oral'],
    examDate: '15-18 Octobre 2024',
    registrationDeadline: '15 Septembre 2024',
    successRate: '8.4%',
    careerPaths: ['Administrateur Civil', 'Inspecteur du Trésor', 'Directeur de Cabinet', 'Magistrat Administratif']
  },
  {
    id: 'iai-ingeniere',
    title: 'IAI (Institut Africain d\'Informatique)',
    category: 'Ingénierie & Tech',
    categoryColor: 'cyan',
    icon: 'code',
    nextSession: 'Sept 2024',
    enrolled: 2900,
    description: 'Concours d\'entrée en Cycle Ingénieur et Licence Pro Génie Logiciel, Systèmes & Réseaux, IA.',
    difficulty: 'Avancé',
    modulesCount: 26,
    requirements: ['Bac C, D, F, S ou Licence Math/Info', 'Excellente maîtrise du raisonnement algorithmique'],
    subjects: ['Mathématiques Supérieures', 'Logique & Algorithmique', 'Anglais Technique', 'Physique-Informatique'],
    examDate: '02 Septembre 2024',
    registrationDeadline: '20 Août 2024',
    successRate: '14.2%',
    careerPaths: ['Ingénieur IA', 'Architecte Cloud', 'Développeur Fullstack', 'Expert Cybersécurité']
  },
  {
    id: 'ens-enseignement',
    title: 'ENS (École Normale Supérieure)',
    category: 'Enseignement (ENS)',
    categoryColor: 'indigo',
    icon: 'school',
    nextSession: 'Août 2024',
    enrolled: 3800,
    description: 'Formation des Professeurs d\'Enseignement Secondaire (DIPES I et DIPES II) et Conseillers d\'Orientation.',
    difficulty: 'Avancé',
    modulesCount: 28,
    requirements: ['Licence dans la spécialité visée', 'Solide culture pédagogique'],
    subjects: ['Didactique des Disciplines', 'Épreuve Spécialisée de Filière', 'Dissertation Littéraire / Scientifique'],
    examDate: '28 Août 2024',
    registrationDeadline: '10 Août 2024',
    successRate: '11.5%',
    careerPaths: ['Professeur de Lycée', 'Inspecteur Pédagogique', 'Conseiller d\'Orientation', 'Formateur de Formateurs']
  },
  {
    id: 'police-emia',
    title: 'Police Nationale & EMIA',
    category: 'Militaire & Sécurité',
    categoryColor: 'red',
    icon: 'security',
    nextSession: 'Nov 2024',
    enrolled: 5100,
    description: 'Concours direct et interne pour Commissaires, Officiers de Police et Élèves Officiers de l\'EMIA.',
    difficulty: 'Exigeant',
    modulesCount: 24,
    requirements: ['Licence ou Master', 'Aptitude physique contrôlée', 'Nationalité requise'],
    subjects: ['Droit Pénal Général & Spécial', 'Procédure Pénale', 'Épreuve Physique & Sportive', 'Grand Oral du Jury'],
    examDate: '12-14 Novembre 2024',
    registrationDeadline: '01 Octobre 2024',
    successRate: '9.1%',
    careerPaths: ['Commissaire de Police', 'Capitaine de Gendarmerie', 'Officier de Renseignement', 'Directeur de la Sécurité']
  },
  {
    id: 'fmsb-sante',
    title: 'FMSB & Concours Médicaux',
    category: 'Santé',
    categoryColor: 'amber',
    icon: 'local_hospital',
    nextSession: 'Sept 2024',
    enrolled: 6400,
    description: 'Concours national unique d\'accès aux études Médicales, Pharmaceutiques et Odontostomatologiques.',
    difficulty: 'Exigeant',
    modulesCount: 35,
    requirements: ['Bac Scientifique (C, D, S) avec mention', 'Moins de 23 ans'],
    subjects: ['Biologie & Anatomie', 'Chimie Organique & Générale', 'Physique Médicale', 'Culture Médicale & Éthique'],
    examDate: '20 Septembre 2024',
    registrationDeadline: '05 Septembre 2024',
    successRate: '6.8%',
    careerPaths: ['Médecin Généraliste', 'Chirurgien', 'Pharmacien Biologiste', 'Chirurgien Dentiste']
  },
  {
    id: 'enm-magistrature',
    title: 'Magistrature & ENM',
    category: 'Justice & Droit',
    categoryColor: 'purple',
    icon: 'gavel',
    nextSession: 'Déc 2024',
    enrolled: 2150,
    description: 'Concours d\'accès aux fonctions de Magistrat (Auditeur de Justice) et Greffier en Chef.',
    difficulty: 'Exigeant',
    modulesCount: 30,
    requirements: ['Master 2 en Droit Public ou Privé', 'Nationalité requise'],
    subjects: ['Cas Pratique Droit Civil / Pénal', 'Droit Constitutionnel', 'Grand Entretien de Culture Générale'],
    examDate: '05-08 Décembre 2024',
    registrationDeadline: '15 Novembre 2024',
    successRate: '7.2%',
    careerPaths: ['Juge d\'Instruction', 'Procureur de la République', 'Magistrat du Siège', 'Président de Tribunal']
  },
  {
    id: 'douanes-tresor',
    title: 'Douanes & Trésor Public',
    category: 'Finances',
    categoryColor: 'emerald',
    icon: 'payments',
    nextSession: 'Janv 2025',
    enrolled: 3100,
    description: 'Inspection des Douanes, Contrôleurs du Trésor et Impôts.',
    difficulty: 'Avancé',
    modulesCount: 22,
    requirements: ['Licence ou Master en Économie, Finance ou Comptabilité'],
    subjects: ['Droit Douanier', 'Finances Publiques', 'Comptabilité Générale', 'Économie Internationale'],
    examDate: '18 Janvier 2025',
    registrationDeadline: '15 Décembre 2024',
    successRate: '12.0%',
    careerPaths: ['Inspecteur des Douanes', 'Comptable Public', 'Vérificateur des Impôts', 'Analyste Financier d\'État']
  }
];

export const MOCK_QUESTIONS: OralQuestion[] = [
  {
    id: 1,
    number: 1,
    total: 5,
    category: 'Présentation & Parcours',
    text: 'Présentez brièvement votre profil académique et ce qui motive aujourd\'hui votre engagement dans la fonction publique.',
    timeLimitSeconds: 180
  },
  {
    id: 2,
    number: 2,
    total: 5,
    category: 'Motivation & Ambition',
    text: 'Présentez votre parcours et expliquez vos motivations pour rejoindre ce programme d\'excellence.',
    timeLimitSeconds: 180
  },
  {
    id: 3,
    number: 3,
    total: 5,
    category: 'Culture Juridique & Institutions',
    text: 'Quelle est selon vous la frontière exacte entre la police administrative et la police judiciaire dans un État de droit ?',
    timeLimitSeconds: 240
  },
  {
    id: 4,
    number: 4,
    total: 5,
    category: 'Éthique & Déontologie',
    text: 'Comment réagiriez-vous si un supérieur hiérarchique vous donnait une instruction manifestement contraire à l\'intérêt général ?',
    timeLimitSeconds: 210
  },
  {
    id: 5,
    number: 5,
    total: 5,
    category: 'Vision & Prospective',
    text: 'Quelles sont les qualités majeures d\'un grand serviteur de l\'État face à la transformation numérique et à l\'IA ?',
    timeLimitSeconds: 240
  }
];

export const MOCK_TUTORS: TutorProfile[] = [
  {
    id: 'dubois',
    name: 'Dr. Laurent Dubois',
    role: 'Professeur Agrégé',
    badge: 'Expert Droit Public & ENAM',
    email: 'l.dubois@prep-concours.fr',
    availability: 'Dispo: Lun - Mer (14h-18h)',
    rating: 4.9,
    reviewsCount: 142,
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    online: true,
    specialty: 'Droit Administratif & Institutions'
  },
  {
    id: 'martin',
    name: 'Prof. Sophie Martin',
    role: 'Enseignante-Chercheure IAI',
    badge: 'Spécialiste Algorithmique & IA',
    email: 's.martin@prep-concours.fr',
    availability: 'Dispo: Mar - Ven (10h-16h)',
    rating: 4.8,
    reviewsCount: 110,
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    online: true,
    specialty: 'Informatique & Logique Mathematique'
  },
  {
    id: 'renard',
    name: 'Jean-Paul Renard',
    role: 'Ancien Président de Jury',
    badge: 'Grand Entretien Oral',
    email: 'jp.renard@prep-concours.fr',
    availability: 'Dispo: Jeu - Sam (15h-19h)',
    rating: 5.0,
    reviewsCount: 184,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    online: false,
    specialty: 'Techniques d\'Oral & Posture'
  }
];

export const MOCK_MESSAGES_DUBOIS: TutorMessage[] = [
  {
    id: 'msg-1',
    sender: 'tutor',
    text: 'Bonjour Jean, avez-vous pu réviser le chapitre sur les actes administratifs unilatéraux ? C\'est un sujet récurrent à l\'ENAM.',
    timestamp: '10:42'
  },
  {
    id: 'msg-2',
    sender: 'user',
    text: 'Bonjour Professeur. Oui, j\'ai relu la fiche synthétique. Cependant, j\'aimerais clarifier le recours pour excès de pouvoir.',
    timestamp: '10:45'
  },
  {
    id: 'msg-3',
    sender: 'tutor',
    text: 'C\'est un point fondamental ! Le REP vise à faire annuler un acte illégal avec effet rétroactif. Je vous transmets une fiche jurisprudentielle résumée.',
    timestamp: '10:50',
    attachment: {
      name: 'Fiche_REP_Jurisprudence_Synthèse.pdf',
      size: '280 KB',
      type: 'pdf'
    }
  }
];

export const INITIAL_CANDIDATE: CandidateProfile = {
  name: 'Jean Dupont',
  email: 'jean.dupont@email.com',
  phone: '+237 6 99 12 34 56',
  address: 'Douala / Yaoundé, Cameroun',
  diploma: 'Master en Droit Public',
  university: 'Université de Yaoundé II / Paris 1',
  targetConcours: 'ENAM Cycle A, Magistrature',
  memberSince: 'Septembre 2023',
  activePrep: 'Préparation Élite Active',
  avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
  role: 'candidat',
  isPremium: true,
  stats: {
    completedCourses: 14,
    averageScore: 86,
    simulationHours: 28,
    completedQuizzes: 48,
    flashcardsMastered: 135,
    passProbability: 84
  },
  security: {
    twoFactorEnabled: true,
    emailNotifications: true,
    smsNotifications: true,
    pushNotifications: true
  }
};

export const MOCK_HISTORY: SimulationHistory[] = [
  {
    id: 'hist-1',
    date: '04 Août 2026',
    concourse: 'ENAM Cycle A',
    score: 86,
    duration: '28:15',
    clarity: 90,
    relevance: 84,
    posture: 84,
    feedback: 'Très bon débit de parole, argumentation rigoureuse sur le bloc droit public.'
  },
  {
    id: 'hist-2',
    date: '01 Août 2026',
    concourse: 'Police Nationale (EMIA)',
    score: 81,
    duration: '25:40',
    clarity: 82,
    relevance: 78,
    posture: 83,
    feedback: 'Amélioration nette de la posture, attention aux hésitations lors de la question d\'éthique.'
  },
  {
    id: 'hist-3',
    date: '28 Juillet 2026',
    concourse: 'Magistrature (ENM)',
    score: 89,
    duration: '29:50',
    clarity: 93,
    relevance: 89,
    posture: 85,
    feedback: 'Prestation remarquable. Excellente maîtrise des références légales.'
  }
];

export const MOCK_PAST_PAPERS: PastPaper[] = [
  {
    id: 'paper-1',
    title: 'Épreuve de Droit Administratif & Institutions',
    concourse: 'ENAM Cycle A',
    year: 2023,
    session: 'Principale',
    subject: 'Droit Public',
    duration: '4 Heures',
    coefficient: 4,
    questionsCount: 1,
    solutionAvailable: true,
    contentPreview: 'Sujet : "L\'évolution du principe d\'impartialité dans le droit de la commande publique contemporain."',
    officialCorrectionText: `ÉLÉMENTS DE CORRECTION OFFICIELLE (BARÈME 20/20):

I. L'AFFIRMATION PROGRESSIVE DU PRINCIPE D'IMPARTIALITÉ
A. Les fondements textuels et jurisprudentiels (Jurisprudence CE 2015 "Société Corsica Ferries")
B. La dualité de l'impartialité : subjective (absence de parti pris) et objective (apparence de neutralité).

II. LES ENJEUX ET NOUVEAUX DÉFIS DANS LE CONTEXTE DE LA DIGITALISATION
A. Le contrôle renforcé des conflits d'intérêts dans la fonction publique.
B. L'impact de l'impartialité sur la sécurité juridique des contrats administratifs.`
  },
  {
    id: 'paper-2',
    title: 'Épreuve d\'Algorithmique & Structures de Données',
    concourse: 'IAI (Ingénierie)',
    year: 2023,
    session: 'Session Unique',
    subject: 'Informatique',
    duration: '3 Heures',
    coefficient: 5,
    questionsCount: 4,
    solutionAvailable: true,
    contentPreview: 'Sujet : Écriture d\'un algorithme d\'optimisation de graphes et analyse de complexité spatiale O(N log N).',
    officialCorrectionText: `SOLUTION OFFICIELLE ALGORITHME:
- Algorithme de Dijkstra adapté avec file de priorité (Min-Heap).
- Complexité temporelle : O((V + E) log V).
- Pseudo-code validé par le jury d'examen.`
  },
  {
    id: 'paper-3',
    title: 'Dissertation de Culture Générale & Enjeux Contemporains',
    concourse: 'Police Nationale / EMIA',
    year: 2022,
    session: 'Principale',
    subject: 'Culture Générale',
    duration: '4 Heures',
    coefficient: 3,
    questionsCount: 1,
    solutionAvailable: true,
    contentPreview: 'Sujet : "La souveraineté numérique à l\'ère des géants technologiques mondiaux : défi ou illusion pour les États ?"',
    officialCorrectionText: `PLAN DE CORRECTION CONSEILLÉ:
1. Les facteurs d'érosion de la souveraineté étatique traditionnelle.
2. Les stratégies de reconquête : souveraineté des données, data centers locaux, réglementations strictes.`
  },
  {
    id: 'paper-4',
    title: 'Épreuve d\'Anatomie-Physiologie & Biologie Cellulaire',
    concourse: 'FMSB (Médecine)',
    year: 2023,
    session: 'Session Unique',
    subject: 'Biologie & Santé',
    duration: '2 Heures',
    coefficient: 6,
    questionsCount: 60,
    solutionAvailable: true,
    contentPreview: '60 QCM à choix multiples portant sur la régulation glycémique, le cycle cellulaire et le système nerveux autonome.',
    officialCorrectionText: `CORRIGÉ QCM FMSB 2023:
Q1: C | Q2: A | Q3: D | Q4: B | Q5: A...
Explications détaillées fournies par le collège des professeurs de médecine.`
  }
];

export const MOCK_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "En droit administratif, quel arrêt fondateur consacre le principe de continuité du service public ?",
    options: [
      "Arrêt Blanco (1873)",
      "Arrêt Dehaene (1950)",
      "Arrêt Nicolo (1989)",
      "Arrêt Heyriès (1918)"
    ],
    correctAnswer: 1,
    explanation: "L'arrêt Dehaene (CE Assemblée, 7 juillet 1950) reconnaît la continuité du service public comme un principe de valeur constitutionnelle.",
    subject: "Droit Administratif",
    category: "ENAM"
  },
  {
    id: 2,
    question: "Quelle est la complexité temporelle moyenne de l'algorithme QuickSort ?",
    options: [
      "O(N)",
      "O(N log N)",
      "O(N²)",
      "O(1)"
    ],
    correctAnswer: 1,
    explanation: "La complexité moyenne de QuickSort est O(N log N), bien que dans le pire des cas (tableau déjà trié sans pivot aléatoire) elle soit O(N²).",
    subject: "Algorithmique",
    category: "IAI"
  },
  {
    id: 3,
    question: "Quelle autorité est compétente pour prononcer la révocation d'un agent public titulaire du cycle A ?",
    options: [
      "Le Chef d'Établissement",
      "Le Ministre de la Fonction Publique / Chef du Gouvernement",
      "Le Conseil Supérieur de la Magistrature",
      "Le Préfet du Département"
    ],
    correctAnswer: 1,
    explanation: "La révocation est la sanction disciplinaire la plus sévère du 4ème groupe, prononcée par l'autorité investie du pouvoir de nomination après avis du Conseil de Discipline.",
    subject: "Statut Général Fonction Publique",
    category: "ENAM"
  },
  {
    id: 4,
    question: "Quel hormone est directement responsable de la baisse du taux de glucose sanguin (glycémie) ?",
    options: [
      "Glucagon",
      "Adrénaline",
      "Insuline",
      "Cortisol"
    ],
    correctAnswer: 2,
    explanation: "L'insuline est la seule hormone hypoglycémiante de l'organisme, sécrétée par les cellules bêta des îlots de Langerhans du pancréas.",
    subject: "Physiologie",
    category: "FMSB"
  }
];

export const MOCK_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-1',
    subject: 'Droit Administratif',
    category: 'ENAM',
    front: 'Qu\'est-ce que la théorie des circonstances exceptionnelles ?',
    back: 'Théorie jurisprudentielle (Arrêt Heyriès 1918, Dame Dol et Laurent 1919) permettant à l\'administration d\'étendre ses pouvoirs et de déroger temporairement aux règles de légalité ordinaires pour assurer la continuité de l\'État.',
    mastered: true
  },
  {
    id: 'fc-2',
    subject: 'Finances Publiques',
    category: 'ENAM / Douanes',
    front: 'Quels sont les 4 grands principes budgétaires classiques ?',
    back: '1. Annualité\n2. Unité\n3. Universalité (Non-contraction + Non-affectation)\n4. Spécialité des crédits.',
    mastered: false
  },
  {
    id: 'fc-3',
    subject: 'Informatique & Algorithmique',
    category: 'IAI',
    front: 'Différence entre Pile (Stack) et File (Queue) ?',
    back: 'Pile = LIFO (Last In, First Out). Exemple : pile d\'assiettes, appel de fonctions.\nFile = FIFO (First In, First Out). Exemple : file d\'attente d\'impression.',
    mastered: true
  },
  {
    id: 'fc-4',
    subject: 'Procédure Pénale',
    category: 'Magistrature / Police',
    front: 'Quelles sont les conditions de validité de la garde à vue ?',
    back: 'Motivée par un crime/délit puni d\'emprisonnement, durée maximale 24h (renouvelable sous contrôle du procureur), droits notifiés immédiatement (avocat, médecin, silence).',
    mastered: false
  }
];

export const MOCK_REVISION_EVENTS: RevisionEvent[] = [
  {
    id: 'ev-1',
    title: 'Simulation Entretien Oral ENAM',
    date: '2026-08-06',
    time: '14:00',
    type: 'oral',
    concourse: 'ENAM Cycle A',
    completed: false
  },
  {
    id: 'ev-2',
    title: 'Grand Quiz Droit Public (50 QCM)',
    date: '2026-08-07',
    time: '10:30',
    type: 'quiz',
    concourse: 'ENAM Cycle A',
    completed: true
  },
  {
    id: 'ev-3',
    title: 'Examen Blanc Chronométré IAI',
    date: '2026-08-10',
    time: '08:00',
    type: 'exam',
    concourse: 'IAI Ingénierie',
    completed: false
  },
  {
    id: 'ev-4',
    title: 'Date Limite Inscription Concours FMSB',
    date: '2026-08-15',
    time: '23:59',
    type: 'deadline',
    concourse: 'FMSB Médecine',
    completed: false
  }
];

export const MOCK_FORUM_POSTS: ForumPost[] = [
  {
    id: 'post-1',
    authorName: 'Amina K.',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    authorBadge: 'Candidat ENAM 2024',
    concourseTag: 'ENAM Cycle A',
    title: 'Comment structurer le plan détaillé d\'une dissertation de droit public ?',
    content: 'Bonjour à tous les futurs admis ! Avez-vous une méthode infaillible pour ne pas perdre de temps lors du brouillon pour les sujets d\'actualité institutionnelle ?',
    timestamp: 'Il y a 2 heures',
    likes: 24,
    repliesCount: 6,
    aiVerified: true,
    replies: [
      {
        id: 'rep-1',
        authorName: 'Assistant IA Prep Concours',
        authorAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&q=80',
        text: "Pour l'ENAM, la règle d'or est le plan binaire (I. A, B / II. A, B). Consacrez 45 min au brouillon : 15 min de remue-méninges, 20 min de problématisation et 10 min de rédaction de l'introduction complète.",
        timestamp: 'Il y a 1 heure',
        isAi: true
      },
      {
        id: 'rep-2',
        authorName: 'Marc O.',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
        text: 'Tout à fait d\'accord avec l\'IA ! J\'utilise la fiche synthétique dispo sur l\'app.',
        timestamp: 'Il y a 45 min'
      }
    ]
  },
  {
    id: 'post-2',
    authorName: 'Samuel T.',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    authorBadge: 'Candidat IAI 2024',
    concourseTag: 'IAI Ingénierie',
    title: 'Groupe d\'étude Algorithmique & Graphes pour le concours IAI',
    content: 'Nous organisons une session de révision en visio ce samedi à 16h sur la résolution des épreuves 2021-2023 d\'algorithmique. Qui veut nous rejoindre ?',
    timestamp: 'Il y a 5 heures',
    likes: 18,
    repliesCount: 4,
    aiVerified: false
  }
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Nouveau Corrigé Disponible',
    message: 'Le corrigé officiel de l\'épreuve ENAM 2023 Droit Public a été publié par le Dr. Dubois.',
    timestamp: 'Il y a 10 minutes',
    read: false,
    type: 'tutor'
  },
  {
    id: 'notif-2',
    title: 'Rappel Simulation d\'Oral',
    message: 'Votre session orale de grand entretien IA commence dans 2 heures.',
    timestamp: 'Il y a 1 heure',
    read: false,
    type: 'reminder'
  },
  {
    id: 'notif-3',
    title: 'Nouveau Badge Débloqué !',
    message: 'Félicitations ! Vous avez obtenu le badge "Maître de la Déontologie" (85%+ en Quiz).',
    timestamp: 'Hier',
    read: true,
    type: 'badge'
  },
  {
    id: 'notif-4',
    title: 'Ouverture des Inscriptions',
    message: 'Les inscriptions officielles au concours EMIA / Police sont ouvertes.',
    timestamp: 'Il y a 2 jours',
    read: true,
    type: 'exam'
  }
];

export const MOCK_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Pass Découverte',
    price: '0 FCFA',
    period: 'Gratuit pour toujours',
    description: 'Accès de base pour tester la plateforme et découvrir nos outils.',
    features: [
      'Accès au catalogue des concours',
      '1 Simulation d\'oral IA gratuite par mois',
      'Quiz de révision (limité à 5 QCM/jour)',
      'Accès au forum communautaire'
    ]
  },
  {
    id: 'pro',
    name: 'Pass Prépa Pro',
    price: '15 000 FCFA',
    period: '/ mois',
    badge: 'Populaire',
    recommended: true,
    description: 'La formule idéale pour réussir son concours avec un accompagnement complet.',
    features: [
      'Simulations orales IA illimitées',
      'Accès complet aux anciennes épreuves & corrigés',
      'Générateur de quiz IA illimité à partir de documents',
      'Messagerie directe avec les tuteurs agrégés',
      'Calendrier de révision personnalisé',
      'Export PDF des fiches & statistiques'
    ]
  },
  {
    id: 'elite',
    name: 'Pass Élite Concours',
    price: '35 000 FCFA',
    period: '/ trimestre',
    badge: 'Succès Garanti',
    description: 'Accompagnement VIP sur-mesure pour les grands concours les plus sélectifs.',
    features: [
      'Tous les avantages du Pass Prépa Pro',
      'Corrections individuelles de dissertations par des agrégés',
      'Coaching hebdomadaire en visio 1-on-1',
      'Accès prioritaire aux banques d\'examens blancs',
      'Garantie "Re-préparation offerte" en cas de non-admissibilité'
    ]
  }
];

export const MOCK_CHECKPOINTS: CheckpointMilestone[] = [
  {
    id: 'cp-1',
    number: 1,
    title: 'Diagnostic & Socle Théorique Fondamental',
    description: 'Validation des connaissances de base en Droit Administratif, Institutions Publiques et Culture Générale.',
    concourse: 'ENAM - Administration Générale',
    status: 'completed',
    progressPercent: 100,
    unlockedAt: '12 Juillet 2024',
    badgeAwarded: 'Major du Socle',
    tasks: [
      { id: 't1-1', title: 'Réussir le Test Diagnostic initial (> 75%)', type: 'quiz', completed: true, points: 50 },
      { id: 't1-2', title: 'Télécharger et lire la fiche de Jurisprudence Administrative', type: 'reading', completed: true, points: 30 },
      { id: 't1-3', title: 'Compléter le premier Quiz d\'évaluation rapide', type: 'quiz', completed: true, points: 40 }
    ]
  },
  {
    id: 'cp-2',
    number: 2,
    title: 'Épreuves Écrites Blancs & Entraînement Annales',
    description: 'Maîtrise de la méthodologie de la dissertation administrative et du cas pratique avec épreuves corrigées.',
    concourse: 'ENAM - Administration Générale',
    status: 'in_progress',
    progressPercent: 65,
    badgeAwarded: 'Expert Méthodologique',
    tasks: [
      { id: 't2-1', title: 'Consulter et réaliser l\'épreuve ENAM 2022 (Culture Générale)', type: 'paper', completed: true, points: 100 },
      { id: 't2-2', title: 'Passer un Examen Blanc Chronométré de 3h', type: 'paper', completed: true, points: 150 },
      { id: 't2-3', title: 'Générer un quiz ciblé IA sur les Procédures Administratives', type: 'quiz', completed: false, points: 60 },
      { id: 't2-4', title: 'Rédiger une synthèse de cas pratique soumise au tuteur', type: 'reading', completed: false, points: 80 }
    ]
  },
  {
    id: 'cp-3',
    number: 3,
    title: 'Grand Oral & Simulation Live devant Jury IA',
    description: 'Préparation intensive à l\'entretien individuel de motivation, posture professionnelle et réactivité.',
    concourse: 'ENAM - Administration Générale',
    status: 'in_progress',
    progressPercent: 35,
    badgeAwarded: 'Orateur Éloquent',
    tasks: [
      { id: 't3-1', title: 'Passer une première simulation d\'oral IA de 15 minutes', type: 'oral', completed: true, points: 120 },
      { id: 't3-2', title: 'Obtenir une note de clarté verbale supérieure à 80%', type: 'oral', completed: false, points: 100 },
      { id: 't3-3', title: 'Suivre le module vidéo "Gestion du stress face au jury"', type: 'reading', completed: false, points: 50 }
    ]
  },
  {
    id: 'cp-4',
    number: 4,
    title: 'Sprint Final & Concours Blanc National',
    description: 'Dernière ligne droite avec simulation en conditions réelles et classement national d\'admissibilité.',
    concourse: 'ENAM - Administration Générale',
    status: 'locked',
    progressPercent: 0,
    badgeAwarded: 'Candidat Admissible',
    tasks: [
      { id: 't4-1', title: 'Participer au Concours Blanc National Inter-Candidats', type: 'paper', completed: false, points: 200 },
      { id: 't4-2', title: 'Validation finale du bilan par un Tuteur Agrégé', type: 'oral', completed: false, points: 150 },
      { id: 't4-3', title: 'Revue intégrale du passeport de révision', type: 'reading', completed: false, points: 80 }
    ]
  }
];


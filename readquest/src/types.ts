export type Genre =
  | 'Fantasy'
  | 'Sci-Fi'
  | 'Mystery'
  | 'Graphic Novel'
  | 'Science'
  | 'Adventure'
  | 'Biography'
  | 'Realistic Fiction';

export type BookStatus = 'reading' | 'completed' | 'wishlist';

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: Genre;
  totalPages: number;
  pagesRead: number;
  status: BookStatus;
  rating?: number;
  coverGradient: string;
  coverEmoji: string;
  startedAt?: string;
  completedAt?: string;
  dueDate?: string;
  gradeLevel?: string;
}

export interface ReadingLogEntry {
  id: string;
  bookId: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  pagesRead: number;
  note: string;
  xpEarned: number;
}

export type BookCondition = 'New' | 'Good' | 'Fair' | 'Needs Repair';

export interface LibraryCatalogBook {
  id: string;
  title: string;
  author: string;
  genre: Genre;
  totalPages: number;
  gradeLevel: string;
  description: string;
  coverGradient: string;
  coverEmoji: string;
  available: boolean;
  isbn?: string;
  qrCode?: string;
  totalCopies?: number;
  checkedOutCopies?: number;
  shelfLocation?: string;
  condition?: BookCondition;
}

export interface StudentProfile {
  name: string;
  grade: string;
  school: string;
  avatarEmoji: string;
  monthlyBookGoal: number;
  weeklyMinuteGoal: number;
  weeklyDaysGoal?: number;
  monthlyPageGoal?: number;
}

export interface BadgeInfo {
  id: string;
  name: string;
  description: string;
  emoji: string;
  gradient: string;
  unlocked: boolean;
  progressLabel: string;
  progressPct: number;
}

export type UserRole = 'student' | 'teacher' | 'library';

export interface AuthAccount {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  password: string;
  school: string;
  // Student-specific
  grade?: string;
  studentId?: string;
  avatarEmoji?: string;
  // Teacher-specific
  classroom?: string;
  // Library-specific
  libraryCode?: string;
}

export interface ClassmateEntry {
  id: string;
  name: string;
  avatarEmoji: string;
  booksCompleted: number;
  xp: number;
  favoriteGenre: Genre;
  streakDays?: number;
  achievements?: { emoji: string; name: string }[];
}

export interface BookReview {
  id: string;
  bookTitle: string;
  authorName: string;
  authorAvatar: string;
  date: string;
  rating: number;
  comment: string;
}

export interface ClassroomGoal {
  monthlyBookGoal: number;
  weeklyMinuteGoal: number;
  weeklyDaysGoal: number;
  classTotalBooksTarget: number;
  challengeTitle: string;
}

export type NotificationCategory = 'goal' | 'return';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  severity: 'info' | 'warning' | 'urgent' | 'success';
  title: string;
  message: string;
  actionLabel?: string;
  bookId?: string;
}

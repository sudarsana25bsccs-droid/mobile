import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Sparkles, X } from 'lucide-react';
import { type AuthPageMode } from './components/auth/AuthShell';
import {
  LibraryLoginPage,
  LibraryRegisterPage,
} from './components/auth/LibraryAuthPages';
import {
  StudentLoginPage,
  StudentRegisterPage,
} from './components/auth/StudentAuthPages';
import {
  TeacherLoginPage,
  TeacherRegisterPage,
} from './components/auth/TeacherAuthPages';
import { BadgesAndClass } from './components/BadgesAndClass';
import { BookFormModal } from './components/BookFormModal';
import {
  BookReviewsModal,
  type ReviewTargetBook,
} from './components/BookReviewsModal';
import { BookSearchPage } from './components/BookSearchPage';
import { Header, type ActiveTab } from './components/Header';
import { LibraryCatalog } from './components/LibraryCatalog';
import { LibraryDashboard } from './components/LibraryDashboard';
import { LogReadingModal } from './components/LogReadingModal';
import { NotificationsPanel } from './components/NotificationsPanel';
import { ProfileModal } from './components/ProfileModal';
import { QuestHub } from './components/QuestHub';
import { ReadingHistoryPage } from './components/ReadingHistoryPage';
import { ReadingLogView } from './components/ReadingLogView';
import { ReadingReportsView } from './components/ReadingReportsView';
import { ScannerModal } from './components/ScannerModal';
import { TeacherDashboard } from './components/TeacherDashboard';
import { DEMO_ACCOUNTS } from './data/authData';
import {
  INITIAL_BOOKS,
  INITIAL_LOGS,
  INITIAL_PROFILE,
  INITIAL_REVIEWS,
  LIBRARY_CATALOG,
} from './data/mockData';
import type {
  AppNotification,
  AuthAccount,
  BadgeInfo,
  Book,
  BookReview,
  BookStatus,
  ClassroomGoal,
  Genre,
  LibraryCatalogBook,
  ReadingLogEntry,
  StudentProfile,
  UserRole,
} from './types';
import { computeQuestStats } from './utils/questStats';
import { computeNotifications } from './utils/reminders';

const STORAGE_KEY = 'readquest_state_v2';

const DEFAULT_CLASSROOM_GOAL: ClassroomGoal = {
  monthlyBookGoal: 6,
  weeklyMinuteGoal: 150,
  weeklyDaysGoal: 5,
  classTotalBooksTarget: 30,
  challengeTitle: 'Winter Reading Quest Challenge',
};

interface SavedState {
  profile: StudentProfile;
  books: Book[];
  logs: ReadingLogEntry[];
  catalog: LibraryCatalogBook[];
  reviews: BookReview[];
  classroomGoal: ClassroomGoal;
  accounts: AuthAccount[];
  currentUserId: string | null;
}

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedState>;
      if (
        parsed.profile &&
        Array.isArray(parsed.books) &&
        Array.isArray(parsed.logs)
      ) {
        return {
          profile: parsed.profile,
          books: parsed.books,
          logs: parsed.logs,
          catalog: Array.isArray(parsed.catalog)
            ? parsed.catalog
            : LIBRARY_CATALOG,
          reviews: Array.isArray(parsed.reviews)
            ? parsed.reviews
            : INITIAL_REVIEWS,
          classroomGoal: parsed.classroomGoal ?? DEFAULT_CLASSROOM_GOAL,
          accounts: Array.isArray(parsed.accounts)
            ? parsed.accounts
            : DEMO_ACCOUNTS,
          currentUserId: parsed.currentUserId ?? null,
        };
      }
    }
  } catch {
    // Fallback to demo data
  }
  return {
    profile: INITIAL_PROFILE,
    books: INITIAL_BOOKS,
    logs: INITIAL_LOGS,
    catalog: LIBRARY_CATALOG,
    reviews: INITIAL_REVIEWS,
    classroomGoal: DEFAULT_CLASSROOM_GOAL,
    accounts: DEMO_ACCOUNTS,
    currentUserId: null,
  };
}

function parseHashAuth(): { role: UserRole; mode: AuthPageMode } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const parts = hash.split('/');
  const mode: AuthPageMode = parts[0] === 'register' ? 'register' : 'login';
  const role: UserRole =
    parts[1] === 'teacher' || parts[1] === 'library' ? parts[1] : 'student';
  return { role, mode };
}

export function App() {
  const initial = useMemo(() => loadSavedState(), []);
  const initialAuth = useMemo(() => parseHashAuth(), []);

  const [accounts, setAccounts] = useState<AuthAccount[]>(initial.accounts);
  const [currentUserId, setCurrentUserId] = useState<string | null>(
    initial.currentUserId
  );
  const [authRole, setAuthRole] = useState<UserRole>(initialAuth.role);
  const [authMode, setAuthMode] = useState<AuthPageMode>(initialAuth.mode);

  const [profile, setProfile] = useState<StudentProfile>(initial.profile);
  const [books, setBooks] = useState<Book[]>(initial.books);
  const [logs, setLogs] = useState<ReadingLogEntry[]>(initial.logs);
  const [catalog, setCatalog] = useState<LibraryCatalogBook[]>(initial.catalog);
  const [reviews, setReviews] = useState<BookReview[]>(initial.reviews);
  const [classroomGoal, setClassroomGoal] = useState<ClassroomGoal>(
    initial.classroomGoal
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('hub');
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logModalBookId, setLogModalBookId] = useState<string | undefined>(
    undefined
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [bookFormOpen, setBookFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | undefined>(undefined);
  const [reviewTarget, setReviewTarget] = useState<ReviewTargetBook | null>(
    null
  );
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] =
    useState<BadgeInfo | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState<
    string[]
  >([]);
  const [toast, setToast] = useState<string | null>(null);

  const prevUnlockedRef = useRef<{ userId: string | null; ids: Set<string> }>({
    userId: initial.currentUserId,
    ids: new Set(),
  });

  const currentUser = useMemo(
    () => accounts.find((a) => a.id === currentUserId) ?? null,
    [accounts, currentUserId]
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          books,
          logs,
          catalog,
          reviews,
          classroomGoal,
          accounts,
          currentUserId,
        })
      );
      if (currentUser && currentUser.role === 'student') {
        localStorage.setItem(
          `readquest_student_data_${currentUser.id}`,
          JSON.stringify({ profile, books, logs })
        );
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [
    profile,
    books,
    logs,
    catalog,
    reviews,
    classroomGoal,
    accounts,
    currentUserId,
    currentUser,
  ]);

  useEffect(() => {
    if (!currentUser) {
      window.location.hash = `#/${authMode}/${authRole}`;
    }
  }, [authMode, authRole, currentUser]);

  useEffect(() => {
    function onHashChange() {
      const parsed = parseHashAuth();
      setAuthRole(parsed.role);
      setAuthMode(parsed.mode);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3400);
  }

  function completeSignIn(account: AuthAccount) {
    setCurrentUserId(account.id);
    if (account.role === 'student') {
      try {
        const raw = localStorage.getItem(
          `readquest_student_data_${account.id}`
        );
        if (raw) {
          const saved = JSON.parse(raw) as {
            profile: StudentProfile;
            books: Book[];
            logs: ReadingLogEntry[];
          };
          setProfile(saved.profile);
          setBooks(saved.books);
          setLogs(saved.logs);
        } else if (account.id === 'acc-student-1') {
          setProfile(INITIAL_PROFILE);
          setBooks(INITIAL_BOOKS);
          setLogs(INITIAL_LOGS);
        } else {
          setProfile({
            name: account.name,
            grade: account.grade ?? 'Grade 5',
            school: account.school,
            avatarEmoji: account.avatarEmoji ?? '🦊',
            monthlyBookGoal: 6,
            weeklyMinuteGoal: 150,
          });
          setBooks([]);
          setLogs([]);
        }
      } catch {
        setProfile({
          name: account.name,
          grade: account.grade ?? 'Grade 5',
          school: account.school,
          avatarEmoji: account.avatarEmoji ?? '🦊',
          monthlyBookGoal: 6,
          weeklyMinuteGoal: 150,
        });
      }
      setActiveTab('hub');
    }
    showToast(`Welcome, ${account.name}!`);
  }

  function handleRoleLogin(
    role: UserRole,
    identifier: string,
    password: string
  ): string | null {
    const idLower = identifier.toLowerCase();
    const match = accounts.find(
      (a) =>
        a.role === role &&
        (a.email.toLowerCase() === idLower ||
          a.studentId?.toLowerCase() === idLower ||
          a.libraryCode?.toLowerCase() === idLower)
    );
    if (!match) {
      return `No ${role} account found for "${identifier}".`;
    }
    if (match.password !== password) {
      return 'Incorrect password. Please try again.';
    }
    completeSignIn(match);
    return null;
  }

  function handleRoleRegister(newAccount: Omit<AuthAccount, 'id'>): string | null {
    const exists = accounts.some(
      (a) =>
        a.role === newAccount.role &&
        a.email.toLowerCase() === newAccount.email.toLowerCase()
    );
    if (exists) {
      return `A ${newAccount.role} account with this email already exists.`;
    }
    const created: AuthAccount = {
      ...newAccount,
      id: `acc-${newAccount.role}-${Date.now()}`,
    };
    setAccounts((prev) => [...prev, created]);
    completeSignIn(created);
    return null;
  }

  function handleDemoLogin(role: UserRole) {
    const demo = accounts.find((a) => a.role === role);
    if (demo) completeSignIn(demo);
  }

  function handleSignOut() {
    if (currentUser) {
      setAuthRole(currentUser.role);
      setAuthMode('login');
    }
    setCurrentUserId(null);
    showToast('Signed out of ReadQuest.');
  }

  const stats = useMemo(() => computeQuestStats(books, logs), [books, logs]);

  const notifications = useMemo(() => {
    if (!currentUser) return [];
    return computeNotifications({
      role: currentUser.role,
      profile,
      books,
      logs,
      catalog,
      weeklyMinutes: stats.weeklyMinutes,
      weeklyActiveDays: stats.weeklyActiveDays,
      completedCount: stats.completedCount,
      monthlyPages: stats.monthlyPages,
      streak: stats.streak,
    });
  }, [currentUser, profile, books, logs, catalog, stats]);

  const unreadNotificationsCount = notifications.filter(
    (n) => !dismissedNotificationIds.includes(n.id)
  ).length;

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'student') return;

    const currentUnlockedIds = new Set(
      stats.badges.filter((b) => b.unlocked).map((b) => b.id)
    );

    if (prevUnlockedRef.current.userId !== currentUser.id) {
      prevUnlockedRef.current = {
        userId: currentUser.id,
        ids: currentUnlockedIds,
      };
      return;
    }

    if (prevUnlockedRef.current.ids.size === 0 && currentUnlockedIds.size > 0 && books.length > 0 && logs.length > 0) {
      // Initial hydration for already-signed-in student
      prevUnlockedRef.current.ids = currentUnlockedIds;
      return;
    }

    const fresh = stats.badges.find(
      (b) => b.unlocked && !prevUnlockedRef.current.ids.has(b.id)
    );
    prevUnlockedRef.current.ids = currentUnlockedIds;

    if (fresh) {
      setNewlyUnlockedBadge(fresh);
    }
  }, [stats.badges, currentUser, books.length, logs.length]);

  function handleQuickAddPages(bookId: string, pages: number) {
    const today = new Date().toISOString().slice(0, 10);
    let finishedNow = false;

    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        const nextPages = Math.min(b.totalPages, b.pagesRead + pages);
        const completed = nextPages >= b.totalPages;
        if (completed && b.status !== 'completed') finishedNow = true;
        return {
          ...b,
          pagesRead: nextPages,
          status: completed ? 'completed' : 'reading',
          completedAt: completed ? today : b.completedAt,
          rating: completed ? (b.rating ?? 5) : b.rating,
        };
      })
    );

    const xpEarned = pages + 20;
    setLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        bookId,
        date: today,
        minutes: 15,
        pagesRead: pages,
        note: '',
        xpEarned,
      },
      ...prev,
    ]);

    showToast(
      finishedNow
        ? `Book finished! +${xpEarned + 100} XP earned!`
        : `Logged +${pages} pages! +${xpEarned} XP`
    );
  }

  function handleMarkFinished(bookId: string) {
    const today = new Date().toISOString().slice(0, 10);
    const target = books.find((b) => b.id === bookId);
    if (!target) return;

    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId
          ? {
              ...b,
              pagesRead: b.totalPages,
              status: 'completed',
              completedAt: today,
              rating: b.rating ?? 5,
            }
          : b
      )
    );
    showToast(`Awesome job finishing "${target.title}"! +100 Bonus XP`);
  }

  function handleOpenLogForBook(bookId?: string) {
    setLogModalBookId(bookId);
    setLogModalOpen(true);
  }

  function handleSubmitSession(payload: {
    bookId?: string;
    newBook?: {
      title: string;
      author: string;
      genre: Genre;
      totalPages: number;
      coverGradient: string;
      coverEmoji: string;
    };
    minutes: number;
    pagesRead: number;
    date: string;
    note: string;
    markCompleted: boolean;
    rating?: number;
  }) {
    let targetBookId = payload.bookId;

    if (payload.newBook) {
      const newId = `book-${Date.now()}`;
      targetBookId = newId;
      const pagesDone = payload.markCompleted
        ? payload.newBook.totalPages
        : Math.min(payload.newBook.totalPages, payload.pagesRead);
      const isDone =
        payload.markCompleted || pagesDone >= payload.newBook.totalPages;

      const created: Book = {
        id: newId,
        title: payload.newBook.title,
        author: payload.newBook.author,
        genre: payload.newBook.genre,
        totalPages: payload.newBook.totalPages,
        pagesRead: pagesDone,
        status: isDone ? 'completed' : 'reading',
        rating: isDone ? (payload.rating ?? 5) : undefined,
        coverGradient: payload.newBook.coverGradient,
        coverEmoji: payload.newBook.coverEmoji,
        startedAt: payload.date,
        completedAt: isDone ? payload.date : undefined,
      };
      setBooks((prev) => [created, ...prev]);
    } else if (targetBookId) {
      setBooks((prev) =>
        prev.map((b) => {
          if (b.id !== targetBookId) return b;
          const nextPages = payload.markCompleted
            ? b.totalPages
            : Math.min(b.totalPages, b.pagesRead + payload.pagesRead);
          const isDone = payload.markCompleted || nextPages >= b.totalPages;
          return {
            ...b,
            pagesRead: nextPages,
            status: isDone ? 'completed' : 'reading',
            completedAt: isDone ? payload.date : b.completedAt,
            rating: isDone ? (payload.rating ?? b.rating ?? 5) : b.rating,
          };
        })
      );
    }

    if (targetBookId) {
      const xpEarned =
        payload.pagesRead * 1 +
        payload.minutes * 2 +
        (payload.markCompleted ? 100 : 0);

      setLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          bookId: targetBookId,
          date: payload.date,
          minutes: payload.minutes,
          pagesRead: payload.pagesRead,
          note: payload.note,
          xpEarned,
        },
        ...prev,
      ]);

      showToast(`Reading session saved! +${xpEarned} XP earned`);
    }

    setLogModalOpen(false);
    setLogModalBookId(undefined);
  }

  function handleRateBook(bookId: string, rating: number) {
    const target = books.find((b) => b.id === bookId);
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, rating } : b))
    );
    if (target) {
      showToast(`Rated "${target.title}" ${rating}/5 stars!`);
    }
  }

  function handleStartWishlistBook(bookId: string) {
    const today = new Date().toISOString().slice(0, 10);
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId ? { ...b, status: 'reading', startedAt: today } : b
      )
    );
    showToast('Moved book to Currently Reading!');
  }

  function handleDeleteLog(logId: string) {
    setLogs((prev) => prev.filter((l) => l.id !== logId));
    showToast('Reading log entry removed.');
  }

  function handleAddFromCatalog(
    item: LibraryCatalogBook,
    targetStatus: 'reading' | 'wishlist'
  ) {
    const today = new Date().toISOString().slice(0, 10);
    const newBook: Book = {
      id: `book-${Date.now()}`,
      title: item.title,
      author: item.author,
      genre: item.genre,
      totalPages: item.totalPages,
      pagesRead: 0,
      status: targetStatus,
      coverGradient: item.coverGradient,
      coverEmoji: item.coverEmoji,
      gradeLevel: item.gradeLevel,
      startedAt: targetStatus === 'reading' ? today : undefined,
    };
    setBooks((prev) => [newBook, ...prev]);
    showToast(
      targetStatus === 'reading'
        ? `Added "${item.title}" to Currently Reading!`
        : `Saved "${item.title}" to your Wishlist!`
    );
  }

  function handleToggleCatalogAvailability(catalogId: string) {
    setCatalog((prev) =>
      prev.map((c) =>
        c.id === catalogId ? { ...c, available: !c.available } : c
      )
    );
    showToast('Library catalog status updated!');
  }

  function handleAddCatalogBook(book: Omit<LibraryCatalogBook, 'id'>) {
    setCatalog((prev) => [{ ...book, id: `cat-${Date.now()}` }, ...prev]);
    showToast(`Added "${book.title}" to the School Library Catalog!`);
  }

  function handleUpdateCatalogBook(updated: LibraryCatalogBook) {
    setCatalog((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
    showToast(`Updated "${updated.title}" in catalog!`);
  }

  function handleDeleteCatalogBook(catalogId: string) {
    const target = catalog.find((c) => c.id === catalogId);
    setCatalog((prev) => prev.filter((c) => c.id !== catalogId));
    if (target) {
      showToast(`Removed "${target.title}" from catalog.`);
    }
  }

  function handleBorrowScannedCatalogBook(
    item: LibraryCatalogBook,
    initialMinutes: number,
    initialPages: number
  ) {
    const today = new Date().toISOString().slice(0, 10);
    const existing = books.find(
      (b) => b.title.toLowerCase() === item.title.toLowerCase()
    );
    const targetId = existing ? existing.id : `book-${Date.now()}`;

    if (existing) {
      setBooks((prev) =>
        prev.map((b) =>
          b.id === existing.id
            ? {
                ...b,
                status: 'reading',
                pagesRead: Math.min(b.totalPages, b.pagesRead + initialPages),
                startedAt: b.startedAt ?? today,
              }
            : b
        )
      );
    } else {
      const pagesDone = Math.min(item.totalPages, Math.max(0, initialPages));
      setBooks((prev) => [
        {
          id: targetId,
          title: item.title,
          author: item.author,
          genre: item.genre,
          totalPages: item.totalPages,
          pagesRead: pagesDone,
          status: pagesDone >= item.totalPages ? 'completed' : 'reading',
          coverGradient: item.coverGradient,
          coverEmoji: item.coverEmoji,
          gradeLevel: item.gradeLevel,
          startedAt: today,
        },
        ...prev,
      ]);
    }

    setCatalog((prev) =>
      prev.map((c) => (c.id === item.id ? { ...c, available: false } : c))
    );

    const xpEarned = initialPages + initialMinutes * 2;
    if (initialMinutes > 0 || initialPages > 0) {
      setLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          bookId: targetId,
          date: today,
          minutes: initialMinutes,
          pagesRead: initialPages,
          note: `Borrowed via QR/Barcode scan (${item.qrCode ?? item.isbn ?? item.id})`,
          xpEarned,
        },
        ...prev,
      ]);
    }

    setScannerOpen(false);
    showToast(
      `Borrowed & logged "${item.title}"!${xpEarned > 0 ? ` +${xpEarned} XP` : ''}`
    );
  }

  function handleBorrowCustomScannedBook(payload: {
    title: string;
    author: string;
    genre: Genre;
    totalPages: number;
    scannedCode: string;
    initialMinutes: number;
    initialPages: number;
  }) {
    const today = new Date().toISOString().slice(0, 10);
    const newId = `book-${Date.now()}`;
    const pagesDone = Math.min(
      payload.totalPages,
      Math.max(0, payload.initialPages)
    );

    setBooks((prev) => [
      {
        id: newId,
        title: payload.title,
        author: payload.author,
        genre: payload.genre,
        totalPages: payload.totalPages,
        pagesRead: pagesDone,
        status: pagesDone >= payload.totalPages ? 'completed' : 'reading',
        coverGradient: 'from-sky-500 via-indigo-500 to-purple-500',
        coverEmoji: '📖',
        startedAt: today,
      },
      ...prev,
    ]);

    const xpEarned = payload.initialPages + payload.initialMinutes * 2;
    if (payload.initialMinutes > 0 || payload.initialPages > 0) {
      setLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          bookId: newId,
          date: today,
          minutes: payload.initialMinutes,
          pagesRead: payload.initialPages,
          note: `Borrowed via barcode scan (${payload.scannedCode})`,
          xpEarned,
        },
        ...prev,
      ]);
    }

    setScannerOpen(false);
    showToast(`Borrowed & logged "${payload.title}"! +${xpEarned} XP`);
  }

  function handleSaveBookForm(payload: {
    id?: string;
    title: string;
    author: string;
    genre: Genre;
    totalPages: number;
    pagesRead: number;
    status: BookStatus;
    rating?: number;
    startedAt?: string;
    completedAt?: string;
    coverGradient: string;
    coverEmoji: string;
  }) {
    if (payload.id) {
      setBooks((prev) =>
        prev.map((b) =>
          b.id === payload.id
            ? {
                ...b,
                title: payload.title,
                author: payload.author,
                genre: payload.genre,
                totalPages: payload.totalPages,
                pagesRead: payload.pagesRead,
                status: payload.status,
                rating:
                  payload.status === 'completed'
                    ? (payload.rating ?? b.rating ?? 5)
                    : undefined,
                startedAt: payload.startedAt,
                completedAt: payload.completedAt,
                coverGradient: payload.coverGradient,
                coverEmoji: payload.coverEmoji,
              }
            : b
        )
      );
      showToast(`Updated "${payload.title}"!`);
    } else {
      const created: Book = {
        id: `book-${Date.now()}`,
        title: payload.title,
        author: payload.author,
        genre: payload.genre,
        totalPages: payload.totalPages,
        pagesRead: payload.pagesRead,
        status: payload.status,
        rating:
          payload.status === 'completed' ? (payload.rating ?? 5) : undefined,
        startedAt: payload.startedAt,
        completedAt: payload.completedAt,
        coverGradient: payload.coverGradient,
        coverEmoji: payload.coverEmoji,
      };
      setBooks((prev) => [created, ...prev]);
      showToast(`Added "${payload.title}" to your reading log!`);
    }
    setBookFormOpen(false);
    setEditingBook(undefined);
  }

  function handleAddReview(payload: {
    bookTitle: string;
    rating: number;
    comment: string;
  }) {
    const today = new Date().toISOString().slice(0, 10);
    const created: BookReview = {
      id: `rev-${Date.now()}`,
      bookTitle: payload.bookTitle,
      authorName: profile.name,
      authorAvatar: profile.avatarEmoji,
      date: today,
      rating: payload.rating,
      comment: payload.comment,
    };
    setReviews((prev) => [created, ...prev]);
    showToast(`Review posted for "${payload.bookTitle}"! +25 XP`);
  }

  function handleDeleteReview(reviewId: string) {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    showToast('Review removed.');
  }

  function handleUpdateClassroomGoal(
    goal: ClassroomGoal,
    applyToStudents: boolean
  ) {
    setClassroomGoal(goal);
    if (applyToStudents) {
      setProfile((prev) => ({
        ...prev,
        monthlyBookGoal: goal.monthlyBookGoal,
        weeklyMinuteGoal: goal.weeklyMinuteGoal,
        weeklyDaysGoal: goal.weeklyDaysGoal,
      }));
    }
    showToast(
      applyToStudents
        ? 'Classroom goals saved and applied to students!'
        : 'Classroom goals updated!'
    );
  }

  function handleNotificationAction(item: AppNotification) {
    if (item.actionLabel === 'Log Reading') {
      setNotificationsOpen(false);
      handleOpenLogForBook(undefined);
      return;
    }
    if (item.actionLabel === 'Renew +7d' && item.bookId) {
      const target = books.find((b) => b.id === item.bookId);
      const base = target?.dueDate
        ? new Date(`${target.dueDate}T00:00:00`)
        : new Date();
      base.setDate(base.getDate() + 7);
      const nextDue = base.toISOString().slice(0, 10);
      setBooks((prev) =>
        prev.map((b) => (b.id === item.bookId ? { ...b, dueDate: nextDue } : b))
      );
      setDismissedNotificationIds((prev) => [...prev, item.id]);
      showToast(
        `Renewed "${target?.title ?? 'book'}"! New return date: ${nextDue}`
      );
    }
  }

  function handleResetDemo() {
    setProfile(INITIAL_PROFILE);
    setBooks(INITIAL_BOOKS);
    setLogs(INITIAL_LOGS);
    setCatalog(LIBRARY_CATALOG);
    setReviews(INITIAL_REVIEWS);
    setProfileModalOpen(false);
    showToast('Demo library data restored!');
  }

  // Separate Login & Registration pages for Student, Teacher, and Library
  if (!currentUser) {
    return (
      <>
        {authRole === 'student' && authMode === 'login' && (
          <StudentLoginPage
            onLogin={(id, pw) => handleRoleLogin('student', id, pw)}
            onDemoLogin={() => handleDemoLogin('student')}
            onSwitchRole={setAuthRole}
            onSwitchMode={setAuthMode}
          />
        )}
        {authRole === 'student' && authMode === 'register' && (
          <StudentRegisterPage
            onRegister={handleRoleRegister}
            onSwitchRole={setAuthRole}
            onSwitchMode={setAuthMode}
          />
        )}
        {authRole === 'teacher' && authMode === 'login' && (
          <TeacherLoginPage
            onLogin={(id, pw) => handleRoleLogin('teacher', id, pw)}
            onDemoLogin={() => handleDemoLogin('teacher')}
            onSwitchRole={setAuthRole}
            onSwitchMode={setAuthMode}
          />
        )}
        {authRole === 'teacher' && authMode === 'register' && (
          <TeacherRegisterPage
            onRegister={handleRoleRegister}
            onSwitchRole={setAuthRole}
            onSwitchMode={setAuthMode}
          />
        )}
        {authRole === 'library' && authMode === 'login' && (
          <LibraryLoginPage
            onLogin={(id, pw) => handleRoleLogin('library', id, pw)}
            onDemoLogin={() => handleDemoLogin('library')}
            onSwitchRole={setAuthRole}
            onSwitchMode={setAuthMode}
          />
        )}
        {authRole === 'library' && authMode === 'register' && (
          <LibraryRegisterPage
            onRegister={handleRoleRegister}
            onSwitchRole={setAuthRole}
            onSwitchMode={setAuthMode}
          />
        )}

        {newlyUnlockedBadge && (
        <div className="fixed bottom-20 right-5 z-50 animate-pop max-w-sm rounded-3xl bg-white border-2 border-amber-300 shadow-2xl p-4 flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${newlyUnlockedBadge.gradient} flex items-center justify-center text-2xl shrink-0 shadow-md`}
          >
            {newlyUnlockedBadge.emoji}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-600">
              <Award className="w-3.5 h-3.5" />
              <span>Milestone Badge Unlocked!</span>
            </div>
            <div className="font-display font-bold text-slate-800 truncate">
              {newlyUnlockedBadge.name}
            </div>
            <p className="text-xs text-slate-500 truncate">
              {newlyUnlockedBadge.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewlyUnlockedBadge(null)}
            className="p-1 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {toast && (
          <div className="fixed bottom-5 right-5 z-50 animate-pop flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 text-white text-sm font-bold shadow-xl border border-white/10">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5]">
      <Header
        role={currentUser.role}
        accountName={currentUser.name}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenLogModal={() => handleOpenLogForBook(undefined)}
        onOpenScanner={() => setScannerOpen(true)}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        onSignOut={handleSignOut}
        unreadNotificationsCount={unreadNotificationsCount}
        profile={profile}
        level={stats.level}
        streak={stats.streak}
        totalXp={stats.totalXp}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {currentUser.role === 'student' && (
          <>
            {activeTab === 'hub' && (
              <QuestHub
                profile={profile}
                books={books}
                logs={logs}
                reviews={reviews}
                catalog={catalog}
                stats={stats}
                onQuickAddPages={handleQuickAddPages}
                onMarkFinished={handleMarkFinished}
                onLogForBook={(id) => handleOpenLogForBook(id)}
                onRateBook={handleRateBook}
                onOpenReviews={(book) => setReviewTarget(book)}
                onUpdateGoals={(goals) => {
                  setProfile((prev) => ({
                    ...prev,
                    weeklyMinuteGoal: goals.weeklyMinuteGoal,
                    weeklyDaysGoal: goals.weeklyDaysGoal,
                    monthlyBookGoal: goals.monthlyBookGoal,
                    monthlyPageGoal: goals.monthlyPageGoal,
                  }));
                  showToast('Weekly & monthly reading goals updated!');
                }}
                onOpenQuickLog={() => handleOpenLogForBook(undefined)}
                onBorrowCatalogBook={(item) =>
                  handleAddFromCatalog(item, 'reading')
                }
                onOpenCatalog={() => setActiveTab('catalog')}
                onOpenBadges={() => setActiveTab('badges')}
                onOpenReadingLog={() => setActiveTab('log')}
              />
            )}

            {activeTab === 'log' && (
              <ReadingLogView
                books={books}
                logs={logs}
                reviews={reviews}
                onRateBook={handleRateBook}
                onStartWishlistBook={handleStartWishlistBook}
                onDeleteLog={handleDeleteLog}
                onLogForBook={(id) => handleOpenLogForBook(id)}
                onOpenAddBook={() => {
                  setEditingBook(undefined);
                  setBookFormOpen(true);
                }}
                onEditBook={(book) => {
                  setEditingBook(book);
                  setBookFormOpen(true);
                }}
                onOpenReviews={(book) => setReviewTarget(book)}
              />
            )}

            {activeTab === 'history' && (
              <ReadingHistoryPage
                profile={profile}
                books={books}
                logs={logs}
              />
            )}

            {activeTab === 'reports' && (
              <ReadingReportsView
                profile={profile}
                books={books}
                logs={logs}
              />
            )}

            {activeTab === 'search' && (
              <BookSearchPage
                catalog={catalog}
                userBooks={books}
                reviews={reviews}
                onAddFromCatalog={handleAddFromCatalog}
                onOpenReviews={(book) => setReviewTarget(book)}
              />
            )}

            {activeTab === 'catalog' && (
              <LibraryCatalog
                userBooks={books}
                catalog={catalog}
                onAddFromCatalog={handleAddFromCatalog}
              />
            )}

            {activeTab === 'badges' && (
              <BadgesAndClass
                badges={stats.badges}
                profile={profile}
                userXp={stats.totalXp}
                userCompletedCount={stats.completedCount}
              />
            )}
          </>
        )}

        {currentUser.role === 'teacher' && (
          <TeacherDashboard
            account={currentUser}
            studentProfile={profile}
            classroomGoal={classroomGoal}
            books={books}
            logs={logs}
            studentStats={stats}
            onUpdateClassroomGoal={handleUpdateClassroomGoal}
          />
        )}

        {currentUser.role === 'library' && (
          <LibraryDashboard
            account={currentUser}
            catalog={catalog}
            books={books}
            logs={logs}
            reviews={reviews}
            studentProfile={profile}
            onToggleAvailability={handleToggleCatalogAvailability}
            onAddCatalogBook={handleAddCatalogBook}
            onUpdateCatalogBook={handleUpdateCatalogBook}
            onDeleteCatalogBook={handleDeleteCatalogBook}
            onDeleteReview={handleDeleteReview}
          />
        )}
      </main>

      <footer className="border-t border-amber-100 bg-white/60 py-4 text-center text-xs font-medium text-slate-400">
        ReadQuest • School Library Reading Log • Happy Reading! 📚✨
      </footer>

      {logModalOpen && (
        <LogReadingModal
          books={books}
          initialBookId={logModalBookId}
          onClose={() => {
            setLogModalOpen(false);
            setLogModalBookId(undefined);
          }}
          onSubmitSession={handleSubmitSession}
        />
      )}

      {profileModalOpen && (
        <ProfileModal
          profile={profile}
          onClose={() => setProfileModalOpen(false)}
          onSave={(updated) => {
            setProfile(updated);
            setProfileModalOpen(false);
            showToast('Profile & reading goals updated!');
          }}
          onResetDemo={handleResetDemo}
        />
      )}

      {scannerOpen && (
        <ScannerModal
          catalog={catalog}
          onClose={() => setScannerOpen(false)}
          onBorrowCatalogBook={handleBorrowScannedCatalogBook}
          onBorrowCustomBook={handleBorrowCustomScannedBook}
        />
      )}

      {bookFormOpen && (
        <BookFormModal
          existingBook={editingBook}
          onClose={() => {
            setBookFormOpen(false);
            setEditingBook(undefined);
          }}
          onSave={handleSaveBookForm}
        />
      )}

      {reviewTarget && (
        <BookReviewsModal
          book={reviewTarget}
          reviews={reviews}
          currentUserName={profile.name}
          onClose={() => setReviewTarget(null)}
          onAddReview={handleAddReview}
          onDeleteReview={handleDeleteReview}
        />
      )}

      {notificationsOpen && (
        <NotificationsPanel
          notifications={notifications}
          dismissedIds={dismissedNotificationIds}
          onDismiss={(id) =>
            setDismissedNotificationIds((prev) => [...prev, id])
          }
          onDismissAll={() =>
            setDismissedNotificationIds(notifications.map((n) => n.id))
          }
          onAction={handleNotificationAction}
          onClose={() => setNotificationsOpen(false)}
        />
      )}

      {newlyUnlockedBadge && (
        <div className="fixed bottom-20 right-5 z-50 animate-pop max-w-sm rounded-3xl bg-white border-2 border-amber-300 shadow-2xl p-4 flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${newlyUnlockedBadge.gradient} flex items-center justify-center text-2xl shrink-0 shadow-md`}
          >
            {newlyUnlockedBadge.emoji}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-600">
              <Award className="w-3.5 h-3.5" />
              <span>Milestone Badge Unlocked!</span>
            </div>
            <div className="font-display font-bold text-slate-800 truncate">
              {newlyUnlockedBadge.name}
            </div>
            <p className="text-xs text-slate-500 truncate">
              {newlyUnlockedBadge.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewlyUnlockedBadge(null)}
            className="p-1 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-pop flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 text-white text-sm font-bold shadow-xl border border-white/10">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;

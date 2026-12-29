import { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BadgesAndClass } from './components/BadgesAndClass';
import { Header, type ActiveTab } from './components/Header';
import { LibraryCatalog } from './components/LibraryCatalog';
import { LogReadingModal } from './components/LogReadingModal';
import { ProfileModal } from './components/ProfileModal';
import { QuestHub } from './components/QuestHub';
import { ReadingLogView } from './components/ReadingLogView';
import {
  INITIAL_BOOKS,
  INITIAL_LOGS,
  INITIAL_PROFILE,
} from './data/mockData';
import type {
  Book,
  Genre,
  LibraryCatalogBook,
  ReadingLogEntry,
  StudentProfile,
} from './types';
import { computeQuestStats } from './utils/questStats';

const STORAGE_KEY = 'readquest_state_v1';

interface SavedState {
  profile: StudentProfile;
  books: Book[];
  logs: ReadingLogEntry[];
}

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedState;
      if (parsed.profile && Array.isArray(parsed.books) && Array.isArray(parsed.logs)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to demo data
  }
  return {
    profile: INITIAL_PROFILE,
    books: INITIAL_BOOKS,
    logs: INITIAL_LOGS,
  };
}

export function App() {
  const initial = useMemo(() => loadSavedState(), []);
  const [profile, setProfile] = useState<StudentProfile>(initial.profile);
  const [books, setBooks] = useState<Book[]>(initial.books);
  const [logs, setLogs] = useState<ReadingLogEntry[]>(initial.logs);

  const [activeTab, setActiveTab] = useState<ActiveTab>('hub');
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logModalBookId, setLogModalBookId] = useState<string | undefined>(
    undefined
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile, books, logs })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, books, logs]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3400);
  }

  const stats = useMemo(() => computeQuestStats(books, logs), [books, logs]);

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
        rating: isDone ? 5 : undefined,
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
            rating: isDone ? (b.rating ?? 5) : b.rating,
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
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, rating } : b))
    );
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

  function handleResetDemo() {
    setProfile(INITIAL_PROFILE);
    setBooks(INITIAL_BOOKS);
    setLogs(INITIAL_LOGS);
    setProfileModalOpen(false);
    showToast('Demo library data restored!');
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenLogModal={() => handleOpenLogForBook(undefined)}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        profile={profile}
        level={stats.level}
        streak={stats.streak}
        totalXp={stats.totalXp}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'hub' && (
          <QuestHub
            profile={profile}
            books={books}
            logs={logs}
            stats={stats}
            onQuickAddPages={handleQuickAddPages}
            onMarkFinished={handleMarkFinished}
            onLogForBook={(id) => handleOpenLogForBook(id)}
            onOpenCatalog={() => setActiveTab('catalog')}
          />
        )}

        {activeTab === 'log' && (
          <ReadingLogView
            books={books}
            logs={logs}
            onRateBook={handleRateBook}
            onStartWishlistBook={handleStartWishlistBook}
            onDeleteLog={handleDeleteLog}
            onLogForBook={(id) => handleOpenLogForBook(id)}
          />
        )}

        {activeTab === 'catalog' && (
          <LibraryCatalog
            userBooks={books}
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

      {/* Celebratory Toast */}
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

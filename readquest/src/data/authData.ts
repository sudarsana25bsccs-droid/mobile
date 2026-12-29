import type { AuthAccount, UserRole } from '../types';

export const ROLE_META: Record<
  UserRole,
  {
    title: string;
    shortLabel: string;
    tagline: string;
    emoji: string;
    gradient: string;
    accentBg: string;
    accentText: string;
    accentBorder: string;
    buttonClass: string;
  }
> = {
  student: {
    title: 'Student Portal',
    shortLabel: 'Student',
    tagline: 'Track your books, earn XP, and unlock reading badges!',
    emoji: '🎒',
    gradient: 'from-indigo-600 via-purple-600 to-pink-500',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    accentBorder: 'border-indigo-200',
    buttonClass:
      'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:opacity-95',
  },
  teacher: {
    title: 'Teacher Portal',
    shortLabel: 'Teacher',
    tagline: 'Monitor class reading goals, streaks, and student reflections.',
    emoji: '🍎',
    gradient: 'from-emerald-600 via-teal-500 to-sky-500',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    buttonClass:
      'bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-500 hover:opacity-95',
  },
  library: {
    title: 'Library Portal',
    shortLabel: 'Library',
    tagline: 'Manage school library catalog, checkouts, and reading trends.',
    emoji: '🏛️',
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-800',
    accentBorder: 'border-amber-200',
    buttonClass:
      'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:opacity-95',
  },
};

export const DEMO_ACCOUNTS: AuthAccount[] = [
  {
    id: 'acc-student-1',
    role: 'student',
    name: 'Maya Lin',
    email: 'maya.lin@oakwood.edu',
    password: 'read123',
    school: 'Oakwood Elementary Library',
    grade: 'Grade 5',
    studentId: 'STU-5042',
    avatarEmoji: '🦊',
  },
  {
    id: 'acc-teacher-1',
    role: 'teacher',
    name: 'Mr. Daniel Rivera',
    email: 'd.rivera@oakwood.edu',
    password: 'teach123',
    school: 'Oakwood Elementary Library',
    grade: 'Grade 5',
    classroom: 'Room 204',
  },
  {
    id: 'acc-library-1',
    role: 'library',
    name: 'Ms. Clara Bennett',
    email: 'library@oakwood.edu',
    password: 'lib123',
    school: 'Oakwood Elementary Library',
    libraryCode: 'OAK-LIB-01',
  },
];

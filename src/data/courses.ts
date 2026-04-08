import type { Course } from '../types';

export const courses: Course[] = [
  // Mathematics
  { id: 'MATH101', name: 'Algebra I',     department: 'Mathematics', maxEnrollment: 28 },
  { id: 'MATH102', name: 'Geometry',      department: 'Mathematics', maxEnrollment: 28 },
  { id: 'MATH103', name: 'Algebra II',    department: 'Mathematics', maxEnrollment: 28 },
  { id: 'MATH104', name: 'Pre-Calculus',  department: 'Mathematics', maxEnrollment: 26 },
  { id: 'MATH105', name: 'Calculus',      department: 'Mathematics', maxEnrollment: 24 },

  // English
  { id: 'ENG101', name: 'English 9',      department: 'English',     maxEnrollment: 28 },
  { id: 'ENG102', name: 'English 10',     department: 'English',     maxEnrollment: 28 },
  { id: 'ENG103', name: 'English 11',     department: 'English',     maxEnrollment: 28 },
  { id: 'ENG104', name: 'English 12',     department: 'English',     maxEnrollment: 28 },

  // Science
  { id: 'SCI101', name: 'Biology',              department: 'Science',  maxEnrollment: 26 },
  { id: 'SCI102', name: 'Chemistry',            department: 'Science',  maxEnrollment: 24 },
  { id: 'SCI103', name: 'Physics',              department: 'Science',  maxEnrollment: 24 },
  { id: 'SCI104', name: 'Environmental Science',department: 'Science',  maxEnrollment: 28 },

  // History
  { id: 'HIST101', name: 'World History',  department: 'History',    maxEnrollment: 28 },
  { id: 'HIST102', name: 'U.S. History',   department: 'History',    maxEnrollment: 28 },
  { id: 'HIST103', name: 'Government',     department: 'History',    maxEnrollment: 26 },

  // Electives
  { id: 'ELEC101', name: 'Art',             department: 'Electives',  maxEnrollment: 24 },
  { id: 'ELEC102', name: 'Music',           department: 'Electives',  maxEnrollment: 24 },
  { id: 'ELEC103', name: 'Physical Education', department: 'Electives', maxEnrollment: 32 },
  { id: 'ELEC104', name: 'Computer Science',department: 'Electives',  maxEnrollment: 26 },
];

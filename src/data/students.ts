/**
 * Phase 1 – Mock Student Dataset
 *
 * Each student requests 6 courses: 1 Math + 1 English + 1 Science +
 * 1 History + 2 Electives.
 *
 * Elective structure (two non-overlapping groups):
 *   Group A — Art + Music  (ELEC101 + ELEC102): 12 students
 *   Group B — PE  + CS     (ELEC103 + ELEC104): 13 students
 *
 * No student crosses groups, so the elective conflict graph contains only
 * two disjoint edges:
 *   ELEC101 ↔ ELEC102  (all Group A students co-request them)
 *   ELEC103 ↔ ELEC104  (all Group B students co-request them)
 *
 * Because ELEC101/ELEC103 share no co-requests they can occupy the same
 * period (different teachers), as can ELEC102/ELEC104.  This means all
 * four electives fit into just two elective periods, leaving six full
 * periods available for the 16 academic sections.
 */

import type { Student } from '../types';

export const students: Student[] = [
  // ── Grade 9 — Group A: Art+Music ─────────────────────────────────────────
  {
    id: 'S01', name: 'Ava Mitchell', grade: 9,
    requestedCourseIds: ['MATH101', 'ENG101', 'SCI101', 'HIST101', 'ELEC101', 'ELEC102'],
  },
  {
    id: 'S02', name: 'Ben Torres', grade: 9,
    requestedCourseIds: ['MATH101', 'ENG101', 'SCI101', 'HIST101', 'ELEC101', 'ELEC102'],
  },
  // ── Grade 9 — Group B: PE+CS ─────────────────────────────────────────────
  {
    id: 'S03', name: 'Chloe Nguyen', grade: 9,
    requestedCourseIds: ['MATH101', 'ENG101', 'SCI104', 'HIST101', 'ELEC103', 'ELEC104'],
  },
  {
    id: 'S04', name: 'Daniel Park', grade: 9,
    requestedCourseIds: ['MATH101', 'ENG101', 'SCI101', 'HIST101', 'ELEC103', 'ELEC104'],
  },
  {
    id: 'S05', name: 'Emma Wilson', grade: 9,
    requestedCourseIds: ['MATH102', 'ENG101', 'SCI101', 'HIST101', 'ELEC103', 'ELEC104'],
  },
  // ── Grade 9 — Group A ────────────────────────────────────────────────────
  {
    id: 'S06', name: 'Felix Ramirez', grade: 9,
    requestedCourseIds: ['MATH101', 'ENG101', 'SCI104', 'HIST101', 'ELEC101', 'ELEC102'],
  },
  // ── Grade 9 — Group B ────────────────────────────────────────────────────
  {
    id: 'S07', name: 'Grace Chen', grade: 9,
    requestedCourseIds: ['MATH102', 'ENG101', 'SCI101', 'HIST101', 'ELEC103', 'ELEC104'],
  },

  // ── Grade 10 — Group B ───────────────────────────────────────────────────
  {
    id: 'S08', name: 'Henry Adams', grade: 10,
    requestedCourseIds: ['MATH102', 'ENG102', 'SCI102', 'HIST102', 'ELEC103', 'ELEC104'],
  },
  // ── Grade 10 — Group A ───────────────────────────────────────────────────
  {
    id: 'S09', name: 'Isabel Cruz', grade: 10,
    requestedCourseIds: ['MATH103', 'ENG102', 'SCI101', 'HIST102', 'ELEC101', 'ELEC102'],
  },
  {
    id: 'S10', name: 'James Lee', grade: 10,
    requestedCourseIds: ['MATH102', 'ENG102', 'SCI102', 'HIST101', 'ELEC101', 'ELEC102'],
  },
  // ── Grade 10 — Group B ───────────────────────────────────────────────────
  {
    id: 'S11', name: 'Kai Patel', grade: 10,
    requestedCourseIds: ['MATH103', 'ENG102', 'SCI104', 'HIST102', 'ELEC103', 'ELEC104'],
  },
  {
    id: 'S12', name: 'Luna Reyes', grade: 10,
    requestedCourseIds: ['MATH102', 'ENG102', 'SCI101', 'HIST102', 'ELEC103', 'ELEC104'],
  },
  // ── Grade 10 — Group A ───────────────────────────────────────────────────
  {
    id: 'S13', name: 'Marcus Brown', grade: 10,
    requestedCourseIds: ['MATH103', 'ENG102', 'SCI102', 'HIST102', 'ELEC101', 'ELEC102'],
  },

  // ── Grade 11 — Group B ───────────────────────────────────────────────────
  {
    id: 'S14', name: 'Nora Yamamoto', grade: 11,
    requestedCourseIds: ['MATH104', 'ENG103', 'SCI102', 'HIST102', 'ELEC103', 'ELEC104'],
  },
  // ── Grade 11 — Group A ───────────────────────────────────────────────────
  {
    id: 'S15', name: 'Oscar Diaz', grade: 11,
    requestedCourseIds: ['MATH103', 'ENG103', 'SCI103', 'HIST103', 'ELEC101', 'ELEC102'],
  },
  {
    id: 'S16', name: 'Priya Singh', grade: 11,
    requestedCourseIds: ['MATH104', 'ENG103', 'SCI102', 'HIST102', 'ELEC101', 'ELEC102'],
  },
  // ── Grade 11 — Group B ───────────────────────────────────────────────────
  {
    id: 'S17', name: 'Quinn Murphy', grade: 11,
    requestedCourseIds: ['MATH103', 'ENG103', 'SCI103', 'HIST103', 'ELEC103', 'ELEC104'],
  },
  {
    id: 'S18', name: 'Riley Johnson', grade: 11,
    requestedCourseIds: ['MATH104', 'ENG103', 'SCI104', 'HIST102', 'ELEC103', 'ELEC104'],
  },
  // ── Grade 11 — Group A ───────────────────────────────────────────────────
  {
    id: 'S19', name: 'Sam Okafor', grade: 11,
    requestedCourseIds: ['MATH104', 'ENG103', 'SCI103', 'HIST103', 'ELEC101', 'ELEC102'],
  },

  // ── Grade 12 — Group A ───────────────────────────────────────────────────
  {
    id: 'S20', name: 'Talia Brooks', grade: 12,
    requestedCourseIds: ['MATH105', 'ENG104', 'SCI103', 'HIST103', 'ELEC101', 'ELEC102'],
  },
  // ── Grade 12 — Group B ───────────────────────────────────────────────────
  {
    id: 'S21', name: 'Umar Hassan', grade: 12,
    requestedCourseIds: ['MATH104', 'ENG104', 'SCI102', 'HIST103', 'ELEC103', 'ELEC104'],
  },
  // ── Grade 12 — Group A ───────────────────────────────────────────────────
  {
    id: 'S22', name: 'Vera Popov', grade: 12,
    requestedCourseIds: ['MATH105', 'ENG104', 'SCI103', 'HIST103', 'ELEC101', 'ELEC102'],
  },
  // ── Grade 12 — Group B ───────────────────────────────────────────────────
  {
    id: 'S23', name: 'Will Turner', grade: 12,
    requestedCourseIds: ['MATH104', 'ENG104', 'SCI104', 'HIST102', 'ELEC103', 'ELEC104'],
  },
  // ── Grade 12 — Group A ───────────────────────────────────────────────────
  {
    id: 'S24', name: 'Xena Flores', grade: 12,
    requestedCourseIds: ['MATH105', 'ENG104', 'SCI103', 'HIST103', 'ELEC101', 'ELEC102'],
  },
  // ── Grade 12 — Group B ───────────────────────────────────────────────────
  {
    id: 'S25', name: 'Yusuf Malik', grade: 12,
    requestedCourseIds: ['MATH104', 'ENG104', 'SCI102', 'HIST103', 'ELEC103', 'ELEC104'],
  },
];

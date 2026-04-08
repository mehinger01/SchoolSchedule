/**
 * Phase 2 – Scheduling Engine
 *
 * Algorithm overview:
 *  1. Tally demand for each course from student requests.
 *  2. Create enough sections to accommodate demand (capped at maxEnrollment).
 *  3. Assign qualified teachers to sections (round-robin, respecting maxSections).
 *  4. Assign periods to sections, avoiding teacher period double-booking.
 *  5. Enroll students into sections, avoiding student period conflicts.
 *  6. Collect and categorise conflicts/exceptions.
 */

import type {
  Student,
  Teacher,
  Course,
  Section,
  StudentSchedule,
  TeacherSchedule,
  ConflictItem,
  ScheduleResult,
} from '../types';

import { TOTAL_PERIODS } from '../data';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function courseById(courses: Course[], id: string): Course | undefined {
  return courses.find((c) => c.id === id);
}

function teacherById(teachers: Teacher[], id: string): Teacher | undefined {
  return teachers.find((t) => t.id === id);
}

// ─── Main Engine ─────────────────────────────────────────────────────────────

export function runScheduler(
  students: Student[],
  teachers: Teacher[],
  courses: Course[],
): ScheduleResult {
  const conflicts: ConflictItem[] = [];

  // ── Step 1: Tally demand per course ──────────────────────────────────────
  const demand = new Map<string, number>();
  for (const student of students) {
    for (const cid of student.requestedCourseIds) {
      demand.set(cid, (demand.get(cid) ?? 0) + 1);
    }
  }

  // ── Step 2: Create sections ───────────────────────────────────────────────
  const sections: Section[] = [];
  let sectionCounter = 1;

  for (const course of courses) {
    const count = demand.get(course.id) ?? 0;
    if (count === 0) continue;

    const numSections = Math.ceil(count / course.maxEnrollment);
    for (let i = 0; i < numSections; i++) {
      sections.push({
        id: `SEC${String(sectionCounter++).padStart(3, '0')}`,
        courseId: course.id,
        teacherId: null,
        period: null,
        studentIds: [],
      });
    }
  }

  // ── Step 3: Assign teachers to sections ───────────────────────────────────
  // Track how many sections each teacher has been assigned
  const teacherSectionCount = new Map<string, number>(
    teachers.map((t) => [t.id, 0]),
  );

  // Group sections by course and pick teachers round-robin
  const sectionsByCourse = new Map<string, Section[]>();
  for (const sec of sections) {
    const arr = sectionsByCourse.get(sec.courseId) ?? [];
    arr.push(sec);
    sectionsByCourse.set(sec.courseId, arr);
  }

  for (const [courseId, secs] of sectionsByCourse) {
    // Qualified teachers for this course
    const qualified = teachers.filter(
      (t) =>
        t.qualifiedCourseIds.includes(courseId) &&
        (teacherSectionCount.get(t.id) ?? 0) < t.maxSections,
    );

    if (qualified.length === 0) {
      for (const sec of secs) {
        conflicts.push({
          type: 'no_teacher',
          message: `No qualified teacher available for section ${sec.id} (${courseById(courses, courseId)?.name ?? courseId}).`,
          sectionId: sec.id,
          courseId,
        });
      }
      continue;
    }

    let rr = 0; // round-robin index
    for (const sec of secs) {
      // Advance round-robin to a teacher still under their limit
      let attempts = 0;
      while (
        (teacherSectionCount.get(qualified[rr % qualified.length].id) ?? 0) >=
          qualified[rr % qualified.length].maxSections &&
        attempts < qualified.length
      ) {
        rr++;
        attempts++;
      }

      const teacher = qualified[rr % qualified.length];
      if (
        (teacherSectionCount.get(teacher.id) ?? 0) < teacher.maxSections
      ) {
        sec.teacherId = teacher.id;
        teacherSectionCount.set(
          teacher.id,
          (teacherSectionCount.get(teacher.id) ?? 0) + 1,
        );
        rr++;
      } else {
        conflicts.push({
          type: 'no_teacher',
          message: `All qualified teachers at capacity for section ${sec.id} (${courseById(courses, courseId)?.name ?? courseId}).`,
          sectionId: sec.id,
          courseId,
        });
      }
    }
  }

  // ── Step 4: Assign periods to sections ────────────────────────────────────
  // Teacher cannot have two sections in the same period
  const teacherPeriodUsed = new Map<string, Set<number>>();

  for (const sec of sections) {
    if (sec.teacherId === null) {
      // Try to assign a period even without a teacher
      let assigned = false;
      for (let p = 1; p <= TOTAL_PERIODS; p++) {
        sec.period = p;
        assigned = true;
        break;
      }
      if (!assigned) {
        conflicts.push({
          type: 'no_period',
          message: `No period available for section ${sec.id}.`,
          sectionId: sec.id,
        });
      }
      continue;
    }

    const usedPeriods =
      teacherPeriodUsed.get(sec.teacherId) ?? new Set<number>();

    let assigned = false;
    for (let p = 1; p <= TOTAL_PERIODS; p++) {
      if (!usedPeriods.has(p)) {
        sec.period = p;
        usedPeriods.add(p);
        teacherPeriodUsed.set(sec.teacherId, usedPeriods);
        assigned = true;
        break;
      }
    }

    if (!assigned) {
      conflicts.push({
        type: 'no_period',
        message: `No available period for section ${sec.id} — teacher ${teacherById(teachers, sec.teacherId)?.name ?? sec.teacherId} is fully booked.`,
        sectionId: sec.id,
        teacherId: sec.teacherId,
      });
      conflicts.push({
        type: 'teacher_overload',
        message: `${teacherById(teachers, sec.teacherId)?.name ?? sec.teacherId} has more sections than available periods.`,
        teacherId: sec.teacherId,
      });
    }
  }

  // ── Step 5: Enroll students ───────────────────────────────────────────────
  // Map courseId → sections that are schedulable (have a period)
  const availableSections = new Map<string, Section[]>();
  for (const sec of sections) {
    if (sec.period !== null) {
      const arr = availableSections.get(sec.courseId) ?? [];
      arr.push(sec);
      availableSections.set(sec.courseId, arr);
    }
  }

  // For each student, try to place each requested course
  for (const student of students) {
    const usedPeriods = new Set<number>();

    for (const courseId of student.requestedCourseIds) {
      const candidates = availableSections.get(courseId) ?? [];
      const course = courseById(courses, courseId);

      let placed = false;
      for (const sec of candidates) {
        const period = sec.period!;
        if (
          !usedPeriods.has(period) &&
          sec.studentIds.length < (course?.maxEnrollment ?? 99)
        ) {
          sec.studentIds.push(student.id);
          usedPeriods.add(period);
          placed = true;
          break;
        }
      }

      if (!placed) {
        // Check why: period conflict vs full sections
        const allFull = candidates.every(
          (s) => s.studentIds.length >= (course?.maxEnrollment ?? 99),
        );
        const periodConflict = candidates.some((s) =>
          usedPeriods.has(s.period!),
        );

        if (periodConflict) {
          conflicts.push({
            type: 'period_conflict',
            message: `${student.name} has a period conflict for ${course?.name ?? courseId} — all sections overlap with another course.`,
            studentId: student.id,
            courseId,
          });
        } else if (allFull) {
          conflicts.push({
            type: 'unplaced_request',
            message: `${student.name} could not be enrolled in ${course?.name ?? courseId} — all sections are full.`,
            studentId: student.id,
            courseId,
          });
        } else {
          conflicts.push({
            type: 'unplaced_request',
            message: `${student.name} could not be enrolled in ${course?.name ?? courseId}.`,
            studentId: student.id,
            courseId,
          });
        }
      }
    }
  }

  // ── Step 6: Build output structures ──────────────────────────────────────

  // Student schedules
  const studentSchedules: StudentSchedule[] = students.map((student) => {
    const enrolled: StudentSchedule['assignments'] = [];
    const unplaced: string[] = [];

    for (const courseId of student.requestedCourseIds) {
      const sec = sections.find(
        (s) => s.courseId === courseId && s.studentIds.includes(student.id),
      );
      if (sec && sec.period !== null) {
        const course = courseById(courses, courseId);
        const teacher = sec.teacherId
          ? teacherById(teachers, sec.teacherId)
          : null;
        enrolled.push({
          period: sec.period,
          courseId,
          courseName: course?.name ?? courseId,
          teacherName: teacher?.name ?? 'TBD',
          sectionId: sec.id,
        });
      } else {
        unplaced.push(courseId);
      }
    }

    enrolled.sort((a, b) => a.period - b.period);

    return {
      studentId: student.id,
      studentName: student.name,
      grade: student.grade,
      requestedCourseIds: student.requestedCourseIds,
      assignments: enrolled,
      unplacedCourseIds: unplaced,
    };
  });

  // Teacher schedules
  const teacherSchedules: TeacherSchedule[] = teachers.map((teacher) => {
    const assignedSections = sections.filter(
      (s) => s.teacherId === teacher.id && s.period !== null,
    );

    const assignments: TeacherSchedule['assignments'] = assignedSections.map(
      (sec) => ({
        sectionId: sec.id,
        courseId: sec.courseId,
        courseName: courseById(courses, sec.courseId)?.name ?? sec.courseId,
        period: sec.period!,
        enrollment: sec.studentIds.length,
      }),
    );

    assignments.sort((a, b) => a.period - b.period);

    return {
      teacherId: teacher.id,
      teacherName: teacher.name,
      qualifiedCourseIds: teacher.qualifiedCourseIds,
      assignments,
    };
  });

  // Summary metrics
  const unassignedSections = sections.filter(
    (s) => s.teacherId === null || s.period === null,
  ).length;

  const totalTeacherAssignments = sections.filter(
    (s) => s.teacherId !== null,
  ).length;

  const unresolvedRequests = studentSchedules.reduce(
    (acc, ss) => acc + ss.unplacedCourseIds.length,
    0,
  );

  // Deduplicate conflicts (same type + message)
  const seen = new Set<string>();
  const dedupedConflicts = conflicts.filter((c) => {
    const key = `${c.type}|${c.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return {
    studentSchedules,
    teacherSchedules,
    sections,
    conflicts: dedupedConflicts,
    summary: {
      totalStudents: students.length,
      totalSections: sections.length,
      totalTeacherAssignments,
      unresolvedRequests,
      unassignedSections,
    },
  };
}

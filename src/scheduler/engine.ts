/**
 * Phase 2 – Scheduling Engine
 *
 * Algorithm overview:
 *  1. Tally demand for each course from student requests.
 *  2. Create enough sections to accommodate demand (capped at maxEnrollment).
 *  3. Assign qualified teachers to sections (round-robin, respecting maxSections).
 *  4. Assign periods with the DSatur graph-coloring heuristic:
 *       - Build a conflict graph where an edge between two sections means a
 *         student co-requests both courses (soft) or they share a teacher (hard).
 *       - At each step pick the unassigned section with the highest "saturation
 *         degree" (most distinct periods already used by its placed neighbors).
 *         Ties broken by raw edge-count (most constrained first).
 *       - Assign the period with zero (or fewest) co-request conflicts with
 *         already-placed courses, breaking ties by least-loaded period.
 *  5. Enroll students into sections, processing most-constrained courses first.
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
  const teacherSectionCount = new Map<string, number>(
    teachers.map((t) => [t.id, 0]),
  );

  const sectionsByCourse = new Map<string, Section[]>();
  for (const sec of sections) {
    const arr = sectionsByCourse.get(sec.courseId) ?? [];
    arr.push(sec);
    sectionsByCourse.set(sec.courseId, arr);
  }

  for (const [courseId, secs] of sectionsByCourse) {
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

    let rr = 0;
    for (const sec of secs) {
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
      if ((teacherSectionCount.get(teacher.id) ?? 0) < teacher.maxSections) {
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

  // ── Step 4: Assign periods via DSatur graph-coloring ─────────────────────
  //
  // Two sections conflict if:
  //   (a) [hard] they share a teacher — must be different periods, or
  //   (b) [soft] at least one student co-requests both courses — should be
  //       different periods to allow that student to attend both.
  //
  // DSatur selects the unassigned section with the most "saturated"
  // neighbourhood (most distinct periods already used by its placed
  // conflict-graph neighbours) at every iteration. This mirrors the standard
  // graph-coloring DSatur heuristic and places the most-constrained sections
  // first, dramatically reducing cascading conflicts.

  // Build co-request pair set from student data
  const coRequestPairs = new Set<string>();
  for (const student of students) {
    const reqs = student.requestedCourseIds;
    for (let i = 0; i < reqs.length; i++) {
      for (let j = i + 1; j < reqs.length; j++) {
        coRequestPairs.add([reqs[i], reqs[j]].sort().join('|'));
      }
    }
  }

  const areCoRequested = (a: string, b: string): boolean =>
    coRequestPairs.has([a, b].sort().join('|'));

  // Fast section lookup
  const sectionById = new Map<string, Section>(sections.map((s) => [s.id, s]));

  // Pre-compute conflict neighbours for each section
  // (includes both hard teacher-constraint neighbours and soft co-request neighbours)
  const conflictNeighbors = new Map<string, string[]>();
  for (const sec of sections) {
    const nbrs: string[] = [];
    for (const other of sections) {
      if (other.id === sec.id) continue;
      const sameTeacher = sec.teacherId !== null && sec.teacherId === other.teacherId;
      const coReq = areCoRequested(sec.courseId, other.courseId);
      if (sameTeacher || coReq) nbrs.push(other.id);
    }
    conflictNeighbors.set(sec.id, nbrs);
  }

  // Period-assignment state
  const teacherPeriodUsed = new Map<string, Set<number>>();
  const coursesByPeriod = new Map<number, Set<string>>();
  for (let p = 1; p <= TOTAL_PERIODS; p++) {
    coursesByPeriod.set(p, new Set<string>());
  }

  const unassigned = new Set(sections.map((s) => s.id));

  while (unassigned.size > 0) {
    // ── DSatur selection: pick section with highest saturation degree ───────
    let bestSecId = '';
    let bestSat = -1;
    let bestDeg = -1;

    for (const secId of unassigned) {
      const nbrs = conflictNeighbors.get(secId) ?? [];

      // Saturation = number of distinct periods already used by placed neighbours
      const usedByNeighbors = new Set<number>();
      for (const nId of nbrs) {
        const nPeriod = sectionById.get(nId)?.period;
        if (nPeriod !== null && nPeriod !== undefined) usedByNeighbors.add(nPeriod);
      }
      const sat = usedByNeighbors.size;
      const deg = nbrs.length;

      if (sat > bestSat || (sat === bestSat && deg > bestDeg)) {
        bestSat = sat;
        bestDeg = deg;
        bestSecId = secId;
      }
    }

    unassigned.delete(bestSecId);
    const sec = sectionById.get(bestSecId)!;

    // ── Period selection: fewest co-request conflicts, then least load ──────
    const teacherUsed: Set<number> = sec.teacherId
      ? (teacherPeriodUsed.get(sec.teacherId) ?? new Set<number>())
      : new Set<number>();

    let bestPeriod = -1;
    let bestConflicts = Infinity;
    let bestLoad = Infinity;

    for (let p = 1; p <= TOTAL_PERIODS; p++) {
      if (teacherUsed.has(p)) continue;

      const coursesInPeriod = coursesByPeriod.get(p)!;
      let conflictScore = 0;
      for (const other of coursesInPeriod) {
        if (areCoRequested(sec.courseId, other)) conflictScore++;
      }
      const load = coursesInPeriod.size;

      if (
        conflictScore < bestConflicts ||
        (conflictScore === bestConflicts && load < bestLoad)
      ) {
        bestConflicts = conflictScore;
        bestLoad = load;
        bestPeriod = p;
      }
    }

    if (bestPeriod !== -1) {
      sec.period = bestPeriod;
      coursesByPeriod.get(bestPeriod)!.add(sec.courseId);
      if (sec.teacherId) {
        const usedSet =
          teacherPeriodUsed.get(sec.teacherId) ?? new Set<number>();
        usedSet.add(bestPeriod);
        teacherPeriodUsed.set(sec.teacherId, usedSet);
      }
    } else {
      // Teacher fully booked across all periods
      const tName = sec.teacherId
        ? (teacherById(teachers, sec.teacherId)?.name ?? sec.teacherId)
        : 'Unknown';
      conflicts.push({
        type: 'no_period',
        message: `No available period for section ${sec.id} — ${tName} is fully booked.`,
        sectionId: sec.id,
        teacherId: sec.teacherId ?? undefined,
      });
      conflicts.push({
        type: 'teacher_overload',
        message: `${tName} has more sections than available periods.`,
        teacherId: sec.teacherId ?? undefined,
      });
    }
  }

  // ── Step 4b: Hill-climbing local search to eliminate residual conflicts ───
  //
  // After DSatur, greedily try to move any section whose current period has
  // co-request conflicts to a better period.  We repeat until no beneficial
  // single-section move exists (local minimum).  Teacher-period constraints
  // are respected: a section can only move to a period where its teacher is
  // free (no other section of the same teacher is already there).

  {
    let improved = true;
    let safetyIter = 0;
    const MAX_LS_ITERS = 200;

    while (improved && safetyIter++ < MAX_LS_ITERS) {
      improved = false;

      for (const sec of sections) {
        if (sec.period === null) continue;

        const currentPeriod = sec.period;

        // Count co-request conflicts in current period
        let currentScore = 0;
        for (const other of coursesByPeriod.get(currentPeriod)!) {
          if (other !== sec.courseId && areCoRequested(sec.courseId, other)) {
            currentScore++;
          }
        }
        if (currentScore === 0) continue; // already conflict-free

        // Determine which periods this teacher is actually free for
        // (no other section by the same teacher is there)
        const teacherBlockedPeriods = new Set<number>();
        if (sec.teacherId) {
          for (const other of sections) {
            if (
              other.id !== sec.id &&
              other.teacherId === sec.teacherId &&
              other.period !== null
            ) {
              teacherBlockedPeriods.add(other.period);
            }
          }
        }

        let bestPeriod = currentPeriod;
        let bestScore = currentScore;
        let bestLoad = coursesByPeriod.get(currentPeriod)!.size;

        for (let p = 1; p <= TOTAL_PERIODS; p++) {
          if (p === currentPeriod) continue;
          if (teacherBlockedPeriods.has(p)) continue;

          const coursesInP = coursesByPeriod.get(p)!;
          let score = 0;
          for (const other of coursesInP) {
            if (areCoRequested(sec.courseId, other)) score++;
          }
          const load = coursesInP.size;

          if (
            score < bestScore ||
            (score === bestScore && load < bestLoad)
          ) {
            bestScore = score;
            bestLoad = load;
            bestPeriod = p;
          }
        }

        if (bestPeriod !== currentPeriod) {
          // Apply the move
          coursesByPeriod.get(currentPeriod)!.delete(sec.courseId);
          coursesByPeriod.get(bestPeriod)!.add(sec.courseId);

          // Update teacherPeriodUsed — rebuild the teacher's used-period set
          if (sec.teacherId) {
            const newUsed = new Set<number>();
            for (const other of sections) {
              if (other.teacherId === sec.teacherId) {
                const p = other.id === sec.id ? bestPeriod : other.period;
                if (p !== null) newUsed.add(p);
              }
            }
            teacherPeriodUsed.set(sec.teacherId, newUsed);
          }

          sec.period = bestPeriod;
          improved = true;
        }
      }
    }
  }

  // ── Step 5: Enroll students ───────────────────────────────────────────────
  // Map courseId → sections that have a period assigned
  const availableSections = new Map<string, Section[]>();
  for (const sec of sections) {
    if (sec.period !== null) {
      const arr = availableSections.get(sec.courseId) ?? [];
      arr.push(sec);
      availableSections.set(sec.courseId, arr);
    }
  }

  for (const student of students) {
    const usedPeriods = new Set<number>();

    // Process most-constrained courses first (fewest section options)
    const orderedRequests = [...student.requestedCourseIds].sort(
      (a, b) =>
        (availableSections.get(a)?.length ?? 0) -
        (availableSections.get(b)?.length ?? 0),
    );

    for (const courseId of orderedRequests) {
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
        const allFull = candidates.every(
          (s) => s.studentIds.length >= (course?.maxEnrollment ?? 99),
        );
        const periodConflict =
          candidates.length > 0 &&
          candidates.every((s) => usedPeriods.has(s.period!));

        if (periodConflict) {
          conflicts.push({
            type: 'period_conflict',
            message: `${student.name} has a period conflict for ${course?.name ?? courseId} — all sections overlap with another assigned course.`,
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

  // Deduplicate conflicts by type + message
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

// ─── Core Data Types ─────────────────────────────────────────────────────────

export type Student = {
  id: string;
  name: string;
  grade: number;
  requestedCourseIds: string[];
};

export type Teacher = {
  id: string;
  name: string;
  qualifiedCourseIds: string[];
  maxSections: number;
};

export type Course = {
  id: string;
  name: string;
  department: string;
  maxEnrollment: number;
};

// ─── Scheduler Output Types ───────────────────────────────────────────────────

export type Section = {
  id: string;
  courseId: string;
  teacherId: string | null;
  period: number | null;
  studentIds: string[];
};

export type StudentSchedule = {
  studentId: string;
  studentName: string;
  grade: number;
  requestedCourseIds: string[];
  assignments: {
    period: number;
    courseId: string;
    courseName: string;
    teacherName: string;
    sectionId: string;
  }[];
  unplacedCourseIds: string[];
};

export type TeacherSchedule = {
  teacherId: string;
  teacherName: string;
  qualifiedCourseIds: string[];
  assignments: {
    sectionId: string;
    courseId: string;
    courseName: string;
    period: number;
    enrollment: number;
  }[];
};

export type ConflictType =
  | 'unplaced_request'
  | 'no_teacher'
  | 'no_period'
  | 'teacher_overload'
  | 'period_conflict';

export type ConflictItem = {
  type: ConflictType;
  message: string;
  studentId?: string;
  teacherId?: string;
  sectionId?: string;
  courseId?: string;
};

export type ScheduleResult = {
  studentSchedules: StudentSchedule[];
  teacherSchedules: TeacherSchedule[];
  sections: Section[];
  conflicts: ConflictItem[];
  summary: {
    totalStudents: number;
    totalSections: number;
    totalTeacherAssignments: number;
    unresolvedRequests: number;
    unassignedSections: number;
  };
};

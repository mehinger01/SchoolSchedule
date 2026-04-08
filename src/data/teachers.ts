import type { Teacher } from '../types';

export const teachers: Teacher[] = [
  {
    id: 'T01',
    name: 'Ms. Anderson',
    qualifiedCourseIds: ['MATH101', 'MATH102', 'MATH103'],
    maxSections: 5,
  },
  {
    id: 'T02',
    name: 'Mr. Brown',
    qualifiedCourseIds: ['MATH103', 'MATH104', 'MATH105'],
    maxSections: 5,
  },
  {
    id: 'T03',
    name: 'Ms. Carter',
    qualifiedCourseIds: ['ENG101', 'ENG102'],
    maxSections: 5,
  },
  {
    id: 'T04',
    name: 'Mr. Davis',
    qualifiedCourseIds: ['ENG102', 'ENG103', 'ENG104'],
    maxSections: 5,
  },
  {
    id: 'T05',
    name: 'Ms. Evans',
    qualifiedCourseIds: ['SCI101', 'SCI104'],
    maxSections: 5,
  },
  {
    id: 'T06',
    name: 'Mr. Foster',
    qualifiedCourseIds: ['SCI102', 'SCI103'],
    maxSections: 5,
  },
  {
    id: 'T07',
    name: 'Ms. Green',
    qualifiedCourseIds: ['HIST101', 'HIST102'],
    maxSections: 5,
  },
  {
    id: 'T08',
    name: 'Mr. Harris',
    qualifiedCourseIds: ['HIST102', 'HIST103'],
    maxSections: 5,
  },
  {
    id: 'T09',
    name: 'Ms. Irving',
    qualifiedCourseIds: ['ELEC101', 'ELEC102'],
    maxSections: 5,
  },
  {
    id: 'T10',
    name: 'Mr. Johnson',
    qualifiedCourseIds: ['ELEC103'],
    maxSections: 6,
  },
  {
    id: 'T11',
    name: 'Ms. Kim',
    qualifiedCourseIds: ['ELEC104', 'MATH101'],
    maxSections: 5,
  },
];

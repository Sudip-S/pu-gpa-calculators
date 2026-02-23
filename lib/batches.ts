export type GradeLetter = "A+" | "A" | "B+" | "B" | "C+" | "C" | "D" | "F" | "";

export type Subject = {
  code?: string;
  title: string;
  creditHours: number;
};

export type Semester = {
  id: string;          // e.g., "1-1"
  name: string;        // e.g., "First Year / First Semester"
  subjects: Subject[];
};

export type BatchKey = "2010-2020" | "2020+";

export const gradePoints: Record<Exclude<GradeLetter, "">, number> = {
  "A+": 4.0,
  "A": 3.75,
  "B+": 3.5,
  "B": 3.0,
  "C+": 2.5,
  "C": 2.0,
  "D": 1.75,
  "F": 0.0,
};

export const batches: Record<BatchKey, { label: string; semesters: Semester[] }> = {
  "2010-2020": {
    label: "PU Batch 2010–2020",
    semesters: [
      {
        id: "1-1",
        name: "First Year / First Semester",
        subjects: [
          { title: "Communicative English", creditHours: 3 },
          { title: "Elements & Devices of Computing Technology", creditHours: 3 },
          { title: "Computer Programming", creditHours: 4 },
          { title: "Engineering Drawing-I", creditHours: 2 },
          { title: "Engineering Mathematics-I", creditHours: 3 },
          { title: "Physics", creditHours: 3 },
          { title: "Workshop Technology", creditHours: 2 },
        ],
      },
      {
        id: "1-2",
        name: "First Year / Second Semester",
        subjects: [
          { title: "Mathematics-II", creditHours: 3 },
          { title: "Chemistry", creditHours: 3 },
          { title: "Electrical Engineering", creditHours: 3 },
          { title: "Applied Mechanics", creditHours: 3 },
          { title: "Object Oriented Programming", creditHours: 3 },
          { title: "Digital Logic", creditHours: 3 },
        ],
      },
      {
        id: "2-1",
        name: "Second Year / First Semester",
        subjects: [
          { title: "Mathematics-III", creditHours: 3 },
          { title: "Electronic Devices & Circuits", creditHours: 3 },
          { title: "Information System", creditHours: 3 },
          { title: "Computer Organization & Design", creditHours: 3 },
          { title: "Data Structure & Algorithm", creditHours: 3 },
          { title: "Project-I", creditHours: 2 },
        ],
      },
      {
        id: "2-2",
        name: "Second Year / Second Semester",
        subjects: [
          { title: "Applied Sociology", creditHours: 2 },
          { title: "Microprocessor", creditHours: 3 },
          { title: "Communication Systems", creditHours: 3 },
          { title: "Discrete Structure", creditHours: 3 },
          { title: "Free & Open Source Programming", creditHours: 3 },
          { title: "Database Management System", creditHours: 3 },
        ],
      },
      {
        id: "3-1",
        name: "Third Year / First Semester",
        subjects: [
          { title: "Numerical Methods", creditHours: 4 },
          { title: "Algorithm Analysis & Design", creditHours: 3 },
          { title: "Computer Graphics", creditHours: 4 },
          { title: "Operating System", creditHours: 3 },
          { title: "Project-II", creditHours: 2 },
          { title: "Research Methodology", creditHours: 2 },
        ],
      },
      {
        id: "3-2",
        name: "Third Year / Second Semester",
        subjects: [
          { title: "Probability & Statistics", creditHours: 3 },
          { title: "Computer Network", creditHours: 4 },
          { title: "Multimedia Computing & Technology", creditHours: 3 },
          { title: "Theory of Computation", creditHours: 3 },
          { title: "Project & Organization Management", creditHours: 2 },
          { title: "Engineering Economics", creditHours: 3 },
        ],
      },
      {
        id: "4-1",
        name: "Fourth Year / First Semester",
        subjects: [
          { title: "Entrepreneurship", creditHours: 3 },
          { title: "Artificial Intelligence", creditHours: 3 },
          { title: "Software Engineering", creditHours: 3 },
          { title: "Simulation & Modeling", creditHours: 3 },
          { title: "Project-III", creditHours: 2 },
          { title: "Information Security", creditHours: 3 },
        ],
      },
      {
        id: "4-2",
        name: "Fourth Year / Second Semester",
        subjects: [
          { title: "Data Mining & Warehousing", creditHours: 3 },
          { title: "Engineering Professional Practice", creditHours: 2 },
          { title: "Cryptography", creditHours: 3 },
          { title: "Advanced Computer Architecture", creditHours: 3 },
          { title: "Project-IV", creditHours: 6 },
          { title: "E-Commerce", creditHours: 3 },
        ],
      },
    ],
  },

  // Placeholder — you’ll fill this with your 2020+ updated curriculum.
  "2020+": {
    label: "PU Batch 2020+",
    semesters: [
      { id: "1-1", name: "First Year / First Semester", subjects: [] },
    ],
  },
};
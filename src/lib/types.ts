// The shapes of the data our API sends back, so TypeScript can check the pages

export type PageMeta = { page: number; pageSize: number; total: number; totalPages: number };
export type Paginated<T> = { data: T[]; meta: PageMeta };

export type StudentStatus = "ACTIVE" | "INACTIVE" | "GRADUATED";
export type CourseStatus = "ACTIVE" | "ARCHIVED";

export type Student = {
  id: string;
  studentNo: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  dateOfBirth: string | null;
  status: StudentStatus;
  createdAt: string;
};

export type StudentListItem = Student & { enrollmentCount: number };

export type StudentDetail = Student & {
  enrollments: {
    id: string;
    enrolledAt: string;
    course: { id: string; code: string; title: string; credits: number; status: CourseStatus };
  }[];
};

export type Course = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  credits: number;
  capacity: number;
  status: CourseStatus;
};

export type CourseListItem = Course & { enrollmentCount: number };

export type CourseDetail = Course & {
  enrollments: {
    id: string;
    enrolledAt: string;
    student: { id: string; studentNo: string; firstName: string; lastName: string };
  }[];
};

export type Stats = {
  totalStudents: number;
  activeStudents: number;
  totalCourses: number;
  activeCourses: number;
  totalEnrollments: number;
  recentStudents: { id: string; studentNo: string; firstName: string; lastName: string; createdAt: string }[];
  topCourses: { id: string; code: string; title: string; capacity: number; enrollmentCount: number }[];
};

export type MyEnrollment = {
  id: string;
  enrolledAt: string;
  course: {
    id: string;
    code: string;
    title: string;
    description: string | null;
    credits: number;
    status: CourseStatus;
  };
};

// Quick end-to-end test of the API. Run it while the app is running:
//   npm run test:api                      (uses http://localhost:3000)
//   BASE_URL=http://localhost:3000 npm run test:api
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
let passed = 0;
let failed = 0;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

function check(name, ok, details) {
  if (ok) {
    passed++;
    console.log(`PASS  ${name}`);
  } else {
    failed++;
    console.log(`FAIL  ${name}`, details === undefined ? "" : JSON.stringify(details));
  }
}

async function login(email, password) {
  const r = await call("POST", "/api/auth/login", { body: { email, password } });
  return r.data?.accessToken;
}

// --- Auth ---
const admin = await login("admin@example.com", "Admin@123");
check("admin can log in", Boolean(admin));
const student = await login("student1@example.com", "Student@123");
check("student can log in", Boolean(student));
let r = await call("POST", "/api/auth/login", { body: { email: "admin@example.com", password: "wrong" } });
check("wrong password -> 401", r.status === 401, r);

// --- Permissions ---
r = await call("GET", "/api/students");
check("no token -> 401", r.status === 401, r);
r = await call("GET", "/api/students", { token: student });
check("student calling admin API -> 403", r.status === 403, r);

// --- List, search, filter, pagination ---
r = await call("GET", "/api/students?page=2&pageSize=5", { token: admin });
check("students page 2 of size 5", r.status === 200 && r.data.data.length === 5 && r.data.meta.page === 2, r.data?.meta);
r = await call("GET", "/api/students?search=perera", { token: admin });
check("search students by name", r.status === 200 && r.data.data.some((s) => s.lastName === "Perera"), r.data?.meta);
r = await call("GET", "/api/students?status=INACTIVE", { token: admin });
check(
  "filter students by status",
  r.status === 200 && r.data.data.length > 0 && r.data.data.every((s) => s.status === "INACTIVE"),
  r.data?.meta,
);
r = await call("GET", "/api/students?pageSize=1000", { token: admin });
check("pageSize over 100 -> 400", r.status === 400, r);
r = await call("GET", "/api/courses?search=cs", { token: admin });
check("search courses", r.status === 200 && r.data.data.length > 0, r.data?.meta);

// --- Courses ---
const code = `T${Date.now().toString().slice(-6)}`;
r = await call("POST", "/api/courses", { token: admin, body: { code, title: "Smoke Test Course", credits: 3, capacity: 1 } });
check("create course", r.status === 201, r.data);
const courseId = r.data?.data?.id;
r = await call("POST", "/api/courses", { token: admin, body: { code, title: "Duplicate", credits: 3, capacity: 1 } });
check("duplicate course code -> 409", r.status === 409, r.data);
r = await call("POST", "/api/courses", { token: admin, body: { code: "", title: "" } });
check("invalid course -> 400", r.status === 400, r.data);
r = await call("PATCH", `/api/courses/${courseId}`, { token: admin, body: { title: "Smoke Test Course (edited)" } });
check("update course", r.status === 200 && r.data.data.title.endsWith("(edited)"), r.data);

// --- Students ---
const email = `smoke${Date.now()}@example.com`;
r = await call("POST", "/api/students", {
  token: admin,
  body: { firstName: "Smoke", lastName: "Test", email, password: "Password1", role: "ADMIN" },
});
check("create student (extra 'role' field ignored)", r.status === 201 && r.data.data.studentNo.startsWith("STU"), r.data);
const studentId = r.data?.data?.id;
r = await call("POST", "/api/students", { token: admin, body: { firstName: "X", lastName: "Y", email, password: "Password1" } });
check("duplicate student email -> 409", r.status === 409, r.data);
r = await call("POST", "/api/students", { token: admin, body: { firstName: "", email: "bad" } });
check("invalid student -> 400", r.status === 400, r.data);
r = await call("PATCH", `/api/students/${studentId}`, { token: admin, body: { phone: "0771234567", status: "GRADUATED" } });
check("update student", r.status === 200 && r.data.data.phone === "0771234567", r.data);

// --- Enrollments ---
r = await call("POST", "/api/enrollments", { token: admin, body: { studentId, courseId } });
check("enroll student", r.status === 201, r.data);
const enrollmentId = r.data?.data?.id;

// --- Student self-service (logged in as the new student) ---
const me = await login(email, "Password1");
r = await call("GET", "/api/me/profile", { token: admin });
check("admin calling student API -> 403", r.status === 403, r.data);
r = await call("GET", "/api/me/profile", { token: me });
check("student sees own profile", r.status === 200 && r.data.data.id === studentId, r.data);
r = await call("PATCH", "/api/me/profile", {
  token: me,
  body: { address: "12 Galle Road, Colombo", studentNo: "HACKED", status: "ACTIVE" },
});
check(
  "student updates own profile (studentNo and status can't be changed)",
  r.status === 200 && r.data.data.address === "12 Galle Road, Colombo" && r.data.data.studentNo !== "HACKED" && r.data.data.status === "GRADUATED",
  r.data,
);
r = await call("GET", "/api/me/courses", { token: me });
check("student sees own courses", r.status === 200 && r.data.data.some((e) => e.course.id === courseId), r.data);
r = await call("POST", "/api/me/password", { token: me, body: { currentPassword: "wrong-password", newPassword: "NewPassword1" } });
check("wrong current password -> 400", r.status === 400, r.data);
r = await call("POST", "/api/me/password", { token: me, body: { currentPassword: "Password1", newPassword: "NewPassword1" } });
check("change own password", r.status === 200, r.data);
check("log in with the new password", Boolean(await login(email, "NewPassword1")));
r = await call("POST", "/api/enrollments", { token: admin, body: { studentId, courseId } });
check("enroll same student twice -> 409", r.status === 409, r.data);
r = await call("GET", "/api/students?search=STU0001", { token: admin });
const otherStudentId = r.data?.data?.[0]?.id;
r = await call("POST", "/api/enrollments", { token: admin, body: { studentId: otherStudentId, courseId } });
check("enroll into a full course -> 409", r.status === 409 && r.data?.error?.code === "COURSE_FULL", r.data);
r = await call("DELETE", `/api/courses/${courseId}`, { token: admin });
check("delete course with students -> 409", r.status === 409, r.data);
r = await call("DELETE", `/api/enrollments/${enrollmentId}`, { token: admin });
check("remove enrollment", r.status === 204, r.data);

// --- Clean up ---
r = await call("DELETE", `/api/students/${studentId}`, { token: admin });
check("delete student", r.status === 204, r.data);
r = await call("GET", `/api/students/${studentId}`, { token: admin });
check("deleted student -> 404", r.status === 404, r.data);
r = await call("DELETE", `/api/courses/${courseId}`, { token: admin });
check("delete course", r.status === 204, r.data);

// --- Dashboard ---
r = await call("GET", "/api/admin/stats", { token: admin });
check("dashboard stats", r.status === 200 && typeof r.data.data.totalStudents === "number", r.data);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);

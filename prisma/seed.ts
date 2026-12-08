import { PrismaClient, Role, StudentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1. Admin account
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin@123";

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: Role.ADMIN,
    },
  });

  // 2. Courses
  const courses = [
    { code: "CS101", title: "Introduction to Programming", credits: 3 },
    { code: "CS102", title: "Web Development Basics", credits: 3 },
    { code: "DB201", title: "Database Systems", credits: 4 },
    { code: "MA101", title: "Discrete Mathematics", credits: 3 },
    { code: "EN101", title: "Academic English", credits: 2 },
    { code: "SE301", title: "Software Engineering", credits: 4 },
  ];
  for (const course of courses) {
    await prisma.course.upsert({
      where: { code: course.code },
      update: {},
      create: course,
    });
  }

  // 3. Students (logins: student1@example.com ... student20@example.com)
  const studentPasswordHash = await bcrypt.hash("Student@123", 10);
  const names = [
    ["Nimal", "Perera"], ["Kasun", "Silva"], ["Dilini", "Fernando"], ["Tharushi", "Jayasinghe"],
    ["Ishara", "Wickramasinghe"], ["Ravindu", "Bandara"], ["Sachini", "Gunawardena"], ["Chamod", "Rathnayake"],
    ["Hiruni", "Dissanayake"], ["Pasindu", "Herath"], ["Nethmi", "Karunaratne"], ["Yasiru", "Senanayake"],
    ["Sanduni", "Abeysekara"], ["Dinuka", "Weerasinghe"], ["Malsha", "Rajapaksha"], ["Kavindu", "Samarasinghe"],
    ["Oshadi", "Liyanage"], ["Thisara", "Wijesinghe"], ["Anjali", "Mendis"], ["Lahiru", "Gamage"],
  ];

  for (let i = 0; i < names.length; i++) {
    const [firstName, lastName] = names[i];
    const n = i + 1;
    const email = `student${n}@example.com`;

    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        passwordHash: studentPasswordHash,
        role: Role.STUDENT,
        student: {
          create: {
            studentNo: `STU${String(n).padStart(4, "0")}`,
            firstName,
            lastName,
            status: n % 7 === 0 ? StudentStatus.INACTIVE : StudentStatus.ACTIVE,
          },
        },
      },
    });
  }

  // 4. Enroll every student in two courses
  const allStudents = await prisma.student.findMany({ orderBy: { studentNo: "asc" } });
  const allCourses = await prisma.course.findMany({ orderBy: { code: "asc" } });

  for (let i = 0; i < allStudents.length; i++) {
    const picks = [allCourses[i % allCourses.length], allCourses[(i + 1) % allCourses.length]];
    for (const course of picks) {
      await prisma.enrollment.upsert({
        where: { studentId_courseId: { studentId: allStudents[i].id, courseId: course.id } },
        update: {},
        create: { studentId: allStudents[i].id, courseId: course.id },
      });
    }
  }

  console.log("Seed complete");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
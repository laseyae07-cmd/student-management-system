import { prisma } from "@/lib/db";

// Student numbers look like STU0001, STU0002, ... Find the highest one and add 1.
export async function nextStudentNo() {
  const last = await prisma.student.findFirst({
    where: { studentNo: { startsWith: "STU" } },
    orderBy: { studentNo: "desc" },
    select: { studentNo: true },
  });
  const lastNumber = last ? Number.parseInt(last.studentNo.slice(3), 10) || 0 : 0;
  return `STU${String(lastNumber + 1).padStart(4, "0")}`;
}
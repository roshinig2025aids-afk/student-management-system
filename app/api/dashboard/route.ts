import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const students = await db.orm.public.User.all();
    const courses = await db.orm.public.Course.all();
    const enrollments = await db.orm.public.Enrollment.all();

    const courseList = courses.map((course) => ({
      id: course.id,
      name: course.title,
      students: enrollments.filter(
        (enrollment) => enrollment.courseId === course.id
      ).length,
    }));

    const recentStudents = students
      .map((student) => {
        const studentEnrollments = enrollments.filter(
          (enrollment) => enrollment.userId === student.id
        );

        const courseNames = studentEnrollments
          .map((enrollment) => {
            return courses.find(
              (course) => course.id === enrollment.courseId
            )?.title;
          })
          .filter(Boolean);

        return {
          id: student.id,
          name: student.name,
          email: student.email,
          course: courseNames.join(", ") || "Not enrolled",
          status: "Active",
        };
      })
      .sort((a, b) => b.id - a.id)
      .slice(0, 5);

    return NextResponse.json({
      totalStudents: students.length,
      totalCourses: courses.length,
      totalEnrollments: enrollments.length,
      courses: courseList,
      recentStudents,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      { error: "Unable to load dashboard data" },
      { status: 500 }
    );
  }
}
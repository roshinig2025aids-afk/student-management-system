import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET - Fetch all students
export async function GET() {
  try {
    const students = await db.orm.public.User.all();

    return NextResponse.json(students);
  } catch (error) {
    console.error("Error fetching students:", error);

    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 }
    );
  }
}

// POST - Add a new student
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = body.name?.trim();
    const email = body.email?.trim();
    const courseId = Number(body.courseId);

    if (!name || !email || !Number.isInteger(courseId) || courseId <= 0) {
      return NextResponse.json(
        { error: "Name, email and a valid course are required" },
        { status: 400 }
      );
    }

    const student = await db.orm.public.User.create({
      name,
      email,
    });

    const enrollment = await db.orm.public.Enrollment.create({
      userId: student.id,
      courseId,
    });

    return NextResponse.json(
      { student, enrollment },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error adding student:", error);

    return NextResponse.json(
      { error: "Could not add student or create enrollment." },
      { status: 400 }
    );
  }
}

// DELETE - Delete a student
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "A valid student ID is required" },
        { status: 400 }
      );
    }

    const deletedStudent = await db.transaction(async (tx) => {
      const student = await tx.orm.public.User
        .where({ id })
        .first();

      if (!student) {
        return null;
      }

      await tx.orm.public.Submission
        .where({ userId: id })
        .deleteAll();

      await tx.orm.public.Enrollment
        .where({ userId: id })
        .deleteAll();

      await tx.orm.public.User
        .where({ id })
        .deleteAll();

      return student;
    });

    if (!deletedStudent) {
      return NextResponse.json(
        { error: "Student not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Student deleted successfully",
      student: deletedStudent,
    });
  } catch (error) {
    console.error("Error deleting student:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unknown database error",
      },
      { status: 500 }
    );
  }
}
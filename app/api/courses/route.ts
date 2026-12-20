import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET - Fetch all courses
export async function GET() {
  try {
    const courses = await db.orm.public.Course.all();
    return NextResponse.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);

    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}

// POST - Add a new course
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const title = body.title?.trim();
    const description = body.description?.trim() || null;

    if (!title) {
      return NextResponse.json(
        { error: "Course title is required" },
        { status: 400 }
      );
    }

    const course = await db.orm.public.Course.create({
      title,
      description,
    });

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error("Error creating course:", error);

    return NextResponse.json(
      { error: "Could not create course" },
      { status: 500 }
    );
  }
}

// PATCH - Update a course
export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    const body = await request.json();
    const title = body.title?.trim();

    if (!Number.isInteger(id) || id <= 0 || !title) {
      return NextResponse.json(
        { error: "Valid course ID and title are required" },
        { status: 400 }
      );
    }

    const existingCourse = await db.orm.public.Course
      .where({ id })
      .first();

    if (!existingCourse) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    await db.orm.public.Course
      .where({ id })
      .updateAll({ title });

    const updatedCourse = await db.orm.public.Course
      .where({ id })
      .first();

    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.error("Error updating course:", error);

    return NextResponse.json(
      { error: "Could not update course" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a course
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "A valid course ID is required" },
        { status: 400 }
      );
    }

    const deletedCourse = await db.transaction(async (tx) => {
      const course = await tx.orm.public.Course
        .where({ id })
        .first();

      if (!course) {
        return null;
      }

      const enrollment = await tx.orm.public.Enrollment
        .where({ courseId: id })
        .first();

      if (enrollment) {
        throw new Error(
          "Cannot delete this course because students are enrolled in it."
        );
      }

      const assignment = await tx.orm.public.Assignment
        .where({ courseId: id })
        .first();

      if (assignment) {
        throw new Error(
          "Cannot delete this course because it has assignments."
        );
      }

      await tx.orm.public.Course
        .where({ id })
        .deleteAll();

      return course;
    });

    if (!deletedCourse) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Course deleted successfully",
      course: deletedCourse,
    });
  } catch (error) {
    console.error("Error deleting course:", error);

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

"use client";

import { useEffect, useState } from "react";
import AddStudentForm from "@/lib/components/AddStudentForm";
import AddCourseForm from "@/lib/components/AddCourseForm";

type Student = {
  id: number;
  name: string;
  email: string;
  course: string;
  status: string;
};

type Course = {
  id: number;
  name: string;
  students: number;
};

type DashboardData = {
  totalStudents: number;
  totalCourses: number;
  totalEnrollments: number;
  courses: Course[];
  recentStudents: Student[];
};

export default function Home() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseName, setCourseName] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadDashboard() {
    try {
      const response = await fetch("/api/dashboard", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load dashboard");
      }

      const data = await response.json();
      setDashboard(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not load dashboard data.");
    }
  }

  useEffect(() => {
    loadDashboard();

    window.addEventListener("students-updated", loadDashboard);
    window.addEventListener("courses-updated", loadDashboard);

    return () => {
      window.removeEventListener("students-updated", loadDashboard);
      window.removeEventListener("courses-updated", loadDashboard);
    };
  }, []);

  function getCourseIcon(name: string) {
    const lowerName = name.toLowerCase();

    if (lowerName.includes("web")) return "💻";
    if (lowerName.includes("database")) return "🗄️";
    if (lowerName.includes("java")) return "☕";

    return "📚";
  }

  async function deleteCourse(course: Course) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${course.name}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/courses?id=${course.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Unable to delete course");
        return;
      }

      await loadDashboard();
      alert("Course deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Something went wrong while deleting the course.");
    }
  }

  async function updateCourse() {
    if (!editingCourse || !courseName.trim()) {
      alert("Please enter a course name.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`/api/courses?id=${editingCourse.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: courseName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Unable to update course");
        return;
      }

      setEditingCourse(null);
      setCourseName("");
      await loadDashboard();
      alert("Course updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Something went wrong while updating the course.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-800">
      <nav className="bg-indigo-700 text-white px-8 py-5 flex justify-between">
        <h1 className="text-xl font-bold">Student Management</h1>
        <span>Admin Dashboard</span>
      </nav>

      <section className="max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold mb-2">Dashboard</h2>

        <p className="text-slate-500 mb-8">
          Welcome to your Student Management System.
        </p>

        <AddStudentForm />
        <AddCourseForm />

        {error && <p className="text-red-600 mb-4">{error}</p>}

        {!dashboard && !error && (
          <p className="mb-6">Loading dashboard...</p>
        )}

        {dashboard && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
              <div className="bg-white p-6 rounded-xl shadow">
                <p className="text-slate-500">Total Students</p>
                <h3 className="text-3xl font-bold mt-2">
                  {dashboard.totalStudents}
                </h3>
              </div>

              <div className="bg-white p-6 rounded-xl shadow">
                <p className="text-slate-500">Total Courses</p>
                <h3 className="text-3xl font-bold mt-2">
                  {dashboard.totalCourses}
                </h3>
              </div>

              <div className="bg-white p-6 rounded-xl shadow">
                <p className="text-slate-500">Total Enrollments</p>
                <h3 className="text-3xl font-bold mt-2">
                  {dashboard.totalEnrollments}
                </h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow mb-8">
              <h2 className="text-xl font-bold mb-5">
                Available Courses
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {dashboard.courses.map((course) => (
                  <div
                    key={course.id}
                    className="bg-indigo-50 p-5 rounded-lg"
                  >
                    <div className="text-3xl mb-3">
                      {getCourseIcon(course.name)}
                    </div>

                    <h3 className="font-bold">{course.name}</h3>

                    <p className="text-slate-500 mt-2 mb-4">
                      {course.students} students
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingCourse(course);
                          setCourseName(course.name);
                        }}
                        className="bg-blue-600 text-white px-3 py-2 rounded"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteCourse(course)}
                        className="bg-red-600 text-white px-3 py-2 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {editingCourse && (
                <div className="mt-6 bg-slate-50 p-5 rounded-lg">
                  <h3 className="font-bold mb-3">Edit Course</h3>

                  <input
                    type="text"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    className="border p-3 rounded w-full mb-3"
                    placeholder="Enter course name"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={updateCourse}
                      disabled={loading}
                      className="bg-indigo-600 text-white px-4 py-2 rounded"
                    >
                      {loading ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      onClick={() => {
                        setEditingCourse(null);
                        setCourseName("");
                      }}
                      className="bg-gray-500 text-white px-4 py-2 rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow overflow-x-auto">
              <h2 className="text-xl font-bold mb-5">
                Recent Students
              </h2>

              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Course</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard.recentStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-4 text-center">
                        No students found.
                      </td>
                    </tr>
                  ) : (
                    dashboard.recentStudents.map((student) => (
                      <tr key={student.id} className="border-b">
                        <td className="p-3 font-medium">
                          {student.name}
                        </td>

                        <td className="p-3">{student.email}</td>

                        <td className="p-3">{student.course}</td>

                        <td className="p-3">
                          <span className="text-green-700 font-medium">
                            {student.status}
                          </span>
                        </td>

                        <td className="p-3">
                          <button
                            onClick={async () => {
                              const confirmed = window.confirm(
                                `Are you sure you want to delete ${student.name}?`
                              );

                              if (!confirmed) return;

                              try {
                                const response = await fetch(
                                  `/api/students?id=${student.id}`,
                                  { method: "DELETE" }
                                );

                                const data = await response.json();

                                if (response.ok) {
                                  await loadDashboard();
                                  alert("Student deleted successfully!");
                                } else {
                                  alert(
                                    data.error || "Unable to delete student"
                                  );
                                }
                              } catch (err) {
                                console.error(err);
                                alert("Something went wrong.");
                              }
                            }}
                            className="bg-red-600 text-white px-3 py-2 rounded"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
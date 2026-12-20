"use client";

import { useEffect, useState } from "react";

type Course = {
  id: number;
  title: string;
};

export default function AddStudentForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [courseId, setCourseId] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  async function loadCourses() {
    try {
      const response = await fetch("/api/courses");

      if (!response.ok) {
        throw new Error("Unable to load courses");
      }

      const data = await response.json();
      setCourses(data);
    } catch (error) {
      console.error("Error loading courses:", error);
    }
  }

  loadCourses();

  window.addEventListener("courses-updated", loadCourses);

  return () => {
    window.removeEventListener("courses-updated", loadCourses);
  };
}, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          courseId: Number(courseId),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to add student");
      }

      setMessage("Student added successfully!");
      setName("");
      setEmail("");
      setCourseId("");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow mb-8">
      <h2 className="text-xl font-bold mb-5">Add New Student</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Student Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border p-3 rounded-lg"
        />

        <input
          type="email"
          placeholder="Student Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border p-3 rounded-lg"
        />

        <select
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          required
          className="w-full border p-3 rounded-lg"
        >
          <option value="">Select Course</option>

          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loading || courses.length === 0}
          className="bg-indigo-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
        >
          {loading ? "Adding..." : "Add Student"}
        </button>

        {message && <p>{message}</p>}
      </form>
    </div>
  );
}
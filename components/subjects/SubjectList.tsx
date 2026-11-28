"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Subject } from "@/types/subject";
import { loadSubjects, saveSubjects } from "@/utils/subjectStorage";
import SubjectRow from "@/components/subjects/SubjectRow";

export default function SubjectList() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Modal state: holds the subject to delete (null when closed)
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);

  // Load subjects when the page opens
  useEffect(() => {
    loadSubjects()
      .then((data) => setSubjects(data))
      .catch(() => setErrorMessage("Could not load subjects. Please try again."))
      .finally(() => setIsLoading(false));
  }, []);

  // Confirm and execute subject deletion
  const handleConfirmDelete = () => {
    if (!subjectToDelete) return;
    const updated = subjects.filter((s) => s.id !== subjectToDelete.id);
    setSubjects(updated);
    saveSubjects(updated);
    setSubjectToDelete(null); // Close modal
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header: Title, Subtitle, and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#0b114d]">Subjects</h1>
          <p className="text-slate-500 mt-1">
            Manage the subjects you are taking this semester.
          </p>
        </div>
        <Link
          href="/subjects/form"
          className="bg-[#5550be] hover:bg-[#4742a7] text-white px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          + Add Subject
        </Link>
      </div>

      {/* Content: Loading, Error, Empty, or Subject List */}
      {isLoading ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center text-slate-500">
          Loading subjects...
        </div>
      ) : errorMessage ? (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {errorMessage}
        </div>
      ) : subjects.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center">
          <h3 className="text-lg font-semibold text-[#0b114d] mb-1">No subjects yet</h3>
          <p className="text-sm text-slate-500 mb-4">
            Add your first subject to get started!
          </p>
          <Link
            href="/subjects/form"
            className="bg-[#5550be] hover:bg-[#4742a7] text-white px-4 py-2 rounded-lg text-sm font-semibold inline-block"
          >
            + Add Subject
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {/* Table Column Headers (visible on desktop) */}
          <div className="hidden md:grid grid-cols-[2.5fr_1.2fr_2fr_130px] items-center px-5 mb-1 text-xs font-semibold text-slate-500">
            <span>Subject name</span>
            <span>Code</span>
            <span>Instructor</span>
            <span className="text-right">Actions</span>
          </div>

          {/* Render each subject with SubjectRow */}
          {subjects.map((subject) => (
            <SubjectRow
              key={subject.id}
              subject={subject}
              onDelete={setSubjectToDelete}
            />
          ))}

          <p className="text-xs text-slate-500 mt-1">
            {subjects.length} {subjects.length === 1 ? "subject" : "subjects"}
          </p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {subjectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0b114d] mb-2">Delete Subject</h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                &ldquo;{subjectToDelete.name}&rdquo;
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSubjectToDelete(null)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-colors"
              >
                Delete Subject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

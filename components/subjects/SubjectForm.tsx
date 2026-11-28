"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Subject } from "@/types/subject";
import { loadSubjects, saveSubjects } from "@/utils/subjectStorage";

// One error message per field (a field with no error is undefined)
interface FormErrors {
  name?: string;
  code?: string;
  instructor?: string;
}

interface FormFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

// A single labelled text input with an optional error message
function FormField({ id, label, placeholder, value, error, onChange }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      <input
        id={id}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-3.5 py-2.5 text-sm border rounded-lg outline-none transition-colors ${
          error
            ? "border-red-500 focus:border-red-600"
            : "border-slate-300 focus:border-[#5550be]"
        }`}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function SubjectFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // If a ?id= query param is in the URL, we are in Edit Mode
  const idParam = searchParams.get("id");
  const isEditMode = idParam !== null;
  const subjectId = idParam !== null ? Number(idParam) : null;

  // All saved subjects (needed to save changes and to check duplicate codes)
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Controlled form inputs
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [instructor, setInstructor] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notFound, setNotFound] = useState(false);

  // Load subjects when the page opens (and fill the form when editing)
  useEffect(() => {
    loadSubjects()
      .then((data) => {
        setSubjects(data);

        if (isEditMode) {
          const existing = data.find((s) => s.id === subjectId);
          if (existing) {
            setName(existing.name);
            setCode(existing.code);
            setInstructor(existing.instructor);
          } else {
            setNotFound(true);
          }
        }
      })
      .catch(() => setLoadError("Could not load subjects. Please try again."))
      .finally(() => setIsLoading(false));
  }, [isEditMode, subjectId]);

  // Check the form and return an error message for each invalid field
  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedCode = code.trim();
    const trimmedInstructor = instructor.trim();

    if (!trimmedName) {
      newErrors.name = "Subject name is required.";
    }

    if (!trimmedCode) {
      newErrors.code = "Subject code is required.";
    } else {
      // Another subject (not this one) must not already use this code
      const isDuplicate = subjects.some(
        (s) => s.code.toLowerCase() === trimmedCode.toLowerCase() && s.id !== subjectId
      );
      if (isDuplicate) {
        newErrors.code = "This subject code already exists.";
      }
    }

    if (!trimmedInstructor) {
      newErrors.instructor = "Instructor is required.";
    }

    return newErrors;
  };

  // Handle saving the subject
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Validate required fields
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const cleaned = {
      name: name.trim(),
      code: code.trim(),
      instructor: instructor.trim(),
    };

    // 2. Either update the existing subject or create a new one
    let updatedSubjects: Subject[];
    if (isEditMode) {
      updatedSubjects = subjects.map((s) =>
        s.id === subjectId ? { ...s, ...cleaned } : s
      );
    } else {
      const newId = subjects.reduce((highest, s) => Math.max(highest, s.id), 0) + 1;
      updatedSubjects = [...subjects, { id: newId, ...cleaned }];
    }

    // 3. Save, then return to the Subject List Page
    saveSubjects(updatedSubjects);
    router.push("/subjects");
  };

  // Clear the error of a field as soon as the user edits it
  const clearError = (field: keyof FormErrors) => {
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  if (isLoading) {
    return <div className="p-10 text-center text-slate-500">Loading form...</div>;
  }

  if (notFound) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm text-center">
          <h1 className="text-2xl font-bold text-[#0b114d]">Subject not found</h1>
          <p className="text-sm text-slate-500 mt-2 mb-6">
            This subject may have been deleted.
          </p>
          <Link
            href="/subjects"
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#5550be] hover:bg-[#4742a7] text-white transition-colors"
          >
            Back to Subjects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm">
        {/* Form Title & Subtitle */}
        <h1 className="text-2xl font-bold text-[#0b114d]">
          {isEditMode ? "Edit Subject" : "Add Subject"}
        </h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          {isEditMode
            ? "Update the details below, then save your changes."
            : "Fill in the details below to add a new subject."}
        </p>

        {loadError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-lg text-sm mb-5">
            {loadError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <FormField
            id="subjectName"
            label="Subject Name"
            placeholder="e.g. Web Development"
            value={name}
            error={errors.name}
            onChange={(value) => {
              setName(value);
              clearError("name");
            }}
          />

          <FormField
            id="subjectCode"
            label="Subject Code"
            placeholder="e.g. CSIT340"
            value={code}
            error={errors.code}
            onChange={(value) => {
              setCode(value);
              clearError("code");
            }}
          />

          <FormField
            id="subjectInstructor"
            label="Instructor"
            placeholder="e.g. Mr. Smith"
            value={instructor}
            error={errors.instructor}
            onChange={(value) => {
              setInstructor(value);
              clearError("instructor");
            }}
          />

          {/* Action Buttons: Cancel and Save */}
          <div className="flex items-center justify-end gap-3 mt-4 pt-2">
            <Link
              href="/subjects"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={Boolean(loadError)}
              className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#5550be] hover:bg-[#4742a7] text-white transition-colors disabled:opacity-50"
            >
              {isEditMode ? "Save Changes" : "Save Subject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// useSearchParams needs a Suspense boundary in the Next.js App Router
export default function SubjectForm() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading form...</div>}>
      <SubjectFormContent />
    </Suspense>
  );
}

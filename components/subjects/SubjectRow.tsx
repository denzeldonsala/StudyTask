import Link from "next/link";
import { Subject } from "@/types/subject";

interface SubjectRowProps {
  subject: Subject;
  onDelete: (subject: Subject) => void;
}

export default function SubjectRow({ subject, onDelete }: SubjectRowProps) {
  return (
    <div className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 sm:px-5 sm:py-4 shadow-sm md:grid md:grid-cols-[2.5fr_1.2fr_2fr_130px] md:items-center flex flex-col gap-2.5 transition-all">
      {/* Subject name */}
      <div className="text-sm sm:text-base font-semibold text-[#0b114d] break-words pr-2">
        {subject.name}
      </div>

      {/* Subject code */}
      <div>
        <span className="inline-block px-3 py-0.5 rounded-md text-xs font-semibold bg-[#e6def3] text-[#0b114d]">
          {subject.code}
        </span>
      </div>

      {/* Instructor */}
      <div className="text-sm text-slate-500">{subject.instructor}</div>

      {/* Actions: Edit & Delete */}
      <div className="flex items-center md:justify-end gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
        <Link
          href={`/subjects/form?id=${subject.id}`}
          className="px-3 py-1 rounded-md text-xs font-medium bg-white border border-slate-300 text-[#0b114d] hover:bg-slate-50 transition-colors"
        >
          Edit
        </Link>
        <button
          type="button"
          onClick={() => onDelete(subject)}
          className="px-3 py-1 rounded-md text-xs font-medium bg-white border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

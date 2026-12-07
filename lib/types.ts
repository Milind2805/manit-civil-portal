export type ResourceType = "notes" | "pyq" | "assignment" | "lab" | "book" | "other";
export type ResourceStatus = "pending" | "approved" | "rejected";

export const RESOURCE_TYPES: { value: ResourceType; label: string }[] = [
  { value: "pyq", label: "PYQs" },
  { value: "notes", label: "Notes" },
  { value: "assignment", label: "Assignments" },
  { value: "lab", label: "Lab" },
  { value: "book", label: "Books" },
  { value: "other", label: "Other" },
];

export type Subject = {
  id: number;
  code: string | null;
  name: string;
  semester: number;
  branch: string;
  category: string;
};

export type Resource = {
  id: string;
  subject_id: number;
  title: string;
  type: ResourceType;
  exam_year: number | null;
  file_path: string;
  uploader_id: string;
  status: ResourceStatus;
  download_count: number;
  created_at: string;
};

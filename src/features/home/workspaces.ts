export type WorkspaceStatus = "MILESTONE 01" | "SCOPE REVIEW" | "PLANNED";

export type WorkspaceDefinition = {
  id: string;
  index: string;
  title: string;
  description: string;
  status: WorkspaceStatus;
};

export const workspaces: readonly WorkspaceDefinition[] = [
  {
    id: "image-operations",
    index: "01",
    title: "Image Operations",
    description: "Prepare, transform and export creative assets.",
    status: "MILESTONE 01"
  },
  {
    id: "photo-lab",
    index: "02",
    title: "Photo Lab",
    description: "A deeper, non-destructive photo editing workspace.",
    status: "SCOPE REVIEW"
  },
  {
    id: "creator-utilities",
    index: "03",
    title: "Creator Utilities",
    description: "Small, focused tools for everyday creative work.",
    status: "PLANNED"
  },
  {
    id: "batch-workflows",
    index: "04",
    title: "Batch Workflows",
    description: "Repeat reliable operations across multiple assets.",
    status: "PLANNED"
  }
];

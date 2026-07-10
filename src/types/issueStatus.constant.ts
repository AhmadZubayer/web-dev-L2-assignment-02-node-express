export const ISSUE_STATUS = {
    open: "open",
    in_progress: "in_progress",
    resolved: "resolved",
} as const;

export type TIssueStatus = (typeof ISSUE_STATUS)[keyof typeof ISSUE_STATUS];
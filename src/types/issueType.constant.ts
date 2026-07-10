export const ISSUE_TYPE = {
    bug: "bug",
    feature_request: "feature_request",
} as const;

export type TIssueType = (typeof ISSUE_TYPE)[keyof typeof ISSUE_TYPE];
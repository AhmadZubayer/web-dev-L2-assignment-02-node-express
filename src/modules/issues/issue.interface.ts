// modules/issue/issue.interface.ts

import type { TIssueStatus } from "../../types/issueStatus.constant";
import type { TIssueType } from "../../types/issueType.constant";
import type { ROLES } from "../../types/roles.constant";

export interface TIssue {
    id: number;
    title: string;
    description: string;
    type: TIssueType;
    status: TIssueStatus;
    reporter_id: number;
    created_at: Date;
    updated_at: Date;
}

export interface TIssueWithReporter extends Omit<TIssue, "reporter_id"> {
    reporter: {
        id: number;
        name: string;
        role: ROLES;
    };
}

export interface TCreateIssuePayload {
    title: string;
    description: string;
    type: TIssueType;
}

export interface TUpdateIssuePayload {
    title?: string;
    description?: string;
    type?: TIssueType;
    status?: TIssueStatus; 
}

export interface TIssueFilters {
    sort: "newest" | "oldest";
    type?: TIssueType;
    status?: TIssueStatus;
}

export interface TRequester {
    id: number;
    role: ROLES;
}
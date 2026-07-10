import { StatusCodes } from "http-status-codes";
import DatabaseConn from "../../db/db";
import { ISSUE_STATUS } from "../../types/issueStatus.constant";
import type { ROLES } from "../../types/roles.constant";
import { USER_ROLE } from "../../types/roles.constant";
import AppError from "../../utils/AppError";
import type { TCreateIssuePayload, TIssue, TIssueWithReporter, TRequester, TUpdateIssuePayload } from "./issue.interface";

const pool = DatabaseConn.getConnectionInstance().getPool();

const createIssue = async (payload: TCreateIssuePayload, reporterId: number): Promise<TIssue> => {
    const { title, description, type } = payload;

    const result = await pool.query(
        `INSERT INTO issues (title, description, type, reporter_id)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [title, description, type, reporterId]
    );

    return result.rows[0];
};

const addReporterToIssue = async (issue: TIssue): Promise<TIssueWithReporter> => {
    const userResult = await pool.query(
        `SELECT id, name, role FROM users WHERE id = $1`,
        [issue.reporter_id]
    );

    const reporter = userResult.rows[0];

    const { id, title, description, type, status, created_at, updated_at } = issue;

    return {
        id,
        title,
        description,
        type,
        status,
        reporter,
        created_at,
        updated_at,
    };
};


const getAllIssues = async (
    sort: "newest" | "oldest",
    type?: string,
    status?: string
): Promise<TIssueWithReporter[]> => {
    let query = `SELECT * FROM issues WHERE 1=1`;
    const values: string[] = [];

    if (type) {
        values.push(type);
        query += ` AND type = $${values.length}`;
    }

    if (status) {
        values.push(status);
        query += ` AND status = $${values.length}`;
    }

    query += sort === "oldest" ? ` ORDER BY created_at ASC` : ` ORDER BY created_at DESC`;

    const result = await pool.query(query, values);
    const issues: TIssue[] = result.rows;

    const issuesWithReporter: TIssueWithReporter[] = [];
    for (const issue of issues) {
        const issueWithReporter = await addReporterToIssue(issue);
        issuesWithReporter.push(issueWithReporter);
    }

    return issuesWithReporter;
};


const getIssueById = async (id: number): Promise<TIssueWithReporter> => {
    const result = await pool.query(`SELECT * FROM issues WHERE id = $1`, [id]);

    if (result.rows.length === 0) {
        throw new AppError(StatusCodes.NOT_FOUND, "Issue not found");
    }

    const issue: TIssue = result.rows[0];
    return await addReporterToIssue(issue);
};


const updateIssue = async (
    id: number,
    payload: TUpdateIssuePayload,
    requester: TRequester
): Promise<TIssue> => {
    const existingResult = await pool.query(`SELECT * FROM issues WHERE id = $1`, [id]);

    if (existingResult.rows.length === 0) {
        throw new AppError(StatusCodes.NOT_FOUND, "Issue not found");
    }

    const issue: TIssue = existingResult.rows[0];

    const isMaintainer = requester.role === USER_ROLE.maintainer;
    const isOwner = issue.reporter_id === requester.id;

    if (!isMaintainer && !isOwner) {
        throw new AppError(StatusCodes.FORBIDDEN, "You can only update your own issues");
    }

    if (!isMaintainer && issue.status !== ISSUE_STATUS.open) {
        throw new AppError(StatusCodes.CONFLICT, "Cannot update an issue that is not open");
    }

    if (!isMaintainer && payload.status) {
        throw new AppError(StatusCodes.FORBIDDEN, "Only maintainers can change issue status");
    }

    const title = payload.title !== undefined ? payload.title : issue.title;
    const description = payload.description !== undefined ? payload.description : issue.description;
    const type = payload.type !== undefined ? payload.type : issue.type;
    const status = payload.status !== undefined ? payload.status : issue.status;

    const result = await pool.query(
        `UPDATE issues
         SET title = $1, description = $2, type = $3, status = $4, updated_at = NOW()
         WHERE id = $5
         RETURNING *`,
        [title, description, type, status, id]
    );

    return result.rows[0];
};


const deleteIssue = async (id: number): Promise<void> => {
    const result = await pool.query(`DELETE FROM issues WHERE id = $1 RETURNING id`, [id]);

    if (result.rows.length === 0) {
        throw new AppError(StatusCodes.NOT_FOUND, "Issue not found");
    }
};

export const issueService = {
    createIssue,
    getAllIssues,
    getIssueById,
    updateIssue,
    deleteIssue,
};

import { createRequire } from 'module';
const require = createRequire(import.meta.url);


// src/config/config.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env")
});
var config = {
  connectionString: process.env.CONNECTION_STRING,
  port: process.env.PORT,
  secret: process.env.JWT_SECRET,
  refreshSecret: process.env.REFRESH_SECRET
};
var config_default = config;

// src/app.ts
import CookieParser from "cookie-parser";
import cors from "cors";
import express from "express";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/middlewares/InputValidationMiddleware.ts
import { StatusCodes } from "http-status-codes";

// src/types/issueStatus.constant.ts
var ISSUE_STATUS = {
  open: "open",
  in_progress: "in_progress",
  resolved: "resolved"
};

// src/types/issueType.constant.ts
var ISSUE_TYPE = {
  bug: "bug",
  feature_request: "feature_request"
};

// src/types/roles.constant.ts
var USER_ROLE = {
  contributor: "contributor",
  maintainer: "maintainer"
};

// src/utils/sendResponse.ts
var sendResponse = (res, response) => {
  if (response.data) {
    return res.status(response.statusCode).json({
      success: response.success,
      message: response.message,
      data: response.data
    });
  }
  return res.status(response.statusCode).json({
    success: response.success,
    message: response.message,
    errors: response.errors
  });
};
var sendResponse_default = sendResponse;

// src/middlewares/InputValidationMiddleware.ts
var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var validateSignup = (req, res, next) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "All fields are required",
      errors: "Missing required fields"
    });
  }
  if (!emailRegex.test(email)) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Invalid email format",
      errors: "Please provide a valid email address"
    });
  }
  if (!Object.values(USER_ROLE).includes(role)) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Role must be contributor or maintainer",
      errors: "Invalid role"
    });
  }
  next();
};
var validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Email and password are required",
      errors: "Missing required fields"
    });
  }
  if (!emailRegex.test(email)) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Invalid email format",
      errors: "Please provide a valid email address"
    });
  }
  next();
};
var validateCreateIssue = (req, res, next) => {
  const { title, description, type } = req.body;
  if (!title || !description || !type) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "All fields are required",
      errors: "Missing fields"
    });
  }
  if (title.length > 150) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Title must not exceed 150 characters",
      errors: "Invalid title"
    });
  }
  if (description.length < 20) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Description must be at least 20 characters",
      errors: "Invalid description"
    });
  }
  if (!Object.values(ISSUE_TYPE).includes(type)) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Type must be bug or feature_request",
      errors: "Invalid issue type"
    });
  }
  next();
};
var validateUpdateIssue = (req, res, next) => {
  const { title, description, type, status } = req.body;
  if (title && title.length > 150) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Title must not exceed 150 characters",
      errors: "Invalid title"
    });
  }
  if (description && description.length < 20) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Description must be at least 20 characters",
      errors: "Invalid description"
    });
  }
  if (type && !Object.values(ISSUE_TYPE).includes(type)) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Type must be bug or feature_request",
      errors: "Invalid issue type"
    });
  }
  if (status && !Object.values(ISSUE_STATUS).includes(status)) {
    return sendResponse_default(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: "Status must be open, in_progress, or resolved",
      errors: "Invalid issue status"
    });
  }
  next();
};

// src/modules/auth/auth.controller.ts
import { StatusCodes as StatusCodes2 } from "http-status-codes";

// src/modules/auth/auth.service.ts
import bcrypt from "bcrypt";

// src/modules/auth/auth.utils.ts
import jwt from "jsonwebtoken";
var createJwtPayload = (user) => ({
  id: user.id,
  name: user.name,
  role: user.role,
  email: user.email
});
var generateAccessToken = (payload) => {
  return jwt.sign(payload, config_default.secret, { expiresIn: "1d" });
};
var generateRefreshToken = (payload) => {
  return jwt.sign(payload, config_default.refreshSecret, { expiresIn: "10d" });
};
var verifyAccessToken = (token) => {
  return jwt.verify(token, config_default.secret);
};
var verifyRefreshToken = (token) => {
  return jwt.verify(token, config_default.refreshSecret);
};
var setAuthCookie = (res, refreshToken2) => {
  res.cookie("refreshToken", refreshToken2, {
    secure: false,
    httpOnly: true,
    sameSite: "lax"
  });
};

// src/db/db.ts
import { Pool } from "pg";
var DatabaseConn = class _DatabaseConn {
  static instance;
  pool;
  constructor() {
    this.pool = new Pool({
      connectionString: config_default.connectionString
    });
  }
  static getConnectionInstance() {
    if (!_DatabaseConn.instance) {
      _DatabaseConn.instance = new _DatabaseConn();
    }
    return _DatabaseConn.instance;
  }
  getPool() {
    return this.pool;
  }
  async initDB() {
    try {
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'contributor'
          CHECK (role IN ('contributor', 'maintainer')),

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        )
      `);
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS issues(
        id SERIAL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL CHECK (char_length(description) >= 20),
        type VARCHAR(20) NOT NULL CHECK (type IN ('bug', 'feature_request')),
        status VARCHAR(20) NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'in_progress', 'resolved')),
        reporter_id INT,

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
      `);
      console.log("Database [NeonDB] connected successfully :)");
    } catch (error) {
      console.log(error);
    }
  }
};
var db_default = DatabaseConn;

// src/modules/auth/auth.service.ts
var pool = db_default.getConnectionInstance().getPool();
var getUserByEmail = async (email) => {
  return await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);
};
var loginUserDB = async (payload) => {
  const { email, password } = payload;
  const userData = await getUserByEmail(email);
  if (userData.rows.length === 0) {
    throw new Error("INVALID CREDENTIALS OR USER DOES NOT EXIST :(");
  }
  const user = userData.rows[0];
  const matchPass = await bcrypt.compare(password, user.password);
  if (!matchPass) {
    throw new Error("INVALID CREDENTIALS :(");
  }
  const jwtpayload = createJwtPayload(user);
  const accessToken = generateAccessToken(jwtpayload);
  const refreshToken2 = generateRefreshToken(jwtpayload);
  return {
    token: accessToken,
    refreshToken: refreshToken2,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at
    }
  };
};
var signupUserDB = async (payload) => {
  const { name, email, password, role } = payload;
  const existingUser = await getUserByEmail(email);
  if (existingUser.rows.length > 0) {
    throw new Error("Email already exists");
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hashedPassword, role]
  );
  return result.rows[0];
};
var generateNewToken = async (token) => {
  if (!token) {
    throw new Error("Unauthorized Access Blocked :(");
  }
  const decoded = verifyRefreshToken(token);
  const email = decoded.email;
  const userData = await getUserByEmail(email);
  if (userData.rows.length === 0) {
    throw new Error("User not found!!");
  }
  const user = userData.rows[0];
  const jwtpayload = createJwtPayload(user);
  const accessToken = generateAccessToken(jwtpayload);
  return { accessToken };
};
var authService = {
  getUserByEmail,
  loginUserDB,
  signupUserDB,
  generateNewToken
};

// src/modules/auth/auth.controller.ts
var loginUser = async (req, res) => {
  try {
    const result = await authService.loginUserDB(req.body);
    const { refreshToken: refreshToken2, ...responseData } = result;
    setAuthCookie(res, refreshToken2);
    sendResponse_default(res, {
      statusCode: StatusCodes2.OK,
      success: true,
      message: "Login successful",
      data: responseData
    });
  } catch (error) {
    const err = error;
    sendResponse_default(res, {
      statusCode: StatusCodes2.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err
    });
  }
};
var signupUser = async (req, res) => {
  try {
    const result = await authService.signupUserDB(req.body);
    const { refreshToken: refreshToken2, ...responseData } = result;
    setAuthCookie(res, refreshToken2);
    sendResponse_default(res, {
      statusCode: StatusCodes2.CREATED,
      success: true,
      message: "User registered successfully",
      data: responseData
    });
  } catch (error) {
    const err = error;
    sendResponse_default(res, {
      statusCode: StatusCodes2.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err
    });
  }
};
var refreshToken = async (req, res) => {
  try {
    const result = await authService.generateNewToken(
      req.cookies.refreshToken
    );
    sendResponse_default(res, {
      statusCode: StatusCodes2.OK,
      success: true,
      message: "Access token generated successfully",
      data: result
    });
  } catch (error) {
    const err = error;
    sendResponse_default(res, {
      statusCode: StatusCodes2.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err
    });
  }
};
var authController = {
  loginUser,
  signupUser,
  refreshToken
};

// src/modules/auth/auth.route.ts
var router = Router();
router.post("/signup", validateSignup, authController.signupUser);
router.post("/login", validateLogin, authController.loginUser);
var authRoutes = router;

// src/modules/issues/issue.route.ts
import { Router as Router2 } from "express";

// src/middlewares/auth.ts
import { StatusCodes as StatusCodes3 } from "http-status-codes";
var auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization;
    if (!token) {
      throw new Error("Unauthorized Access");
    }
    const decoded = verifyAccessToken(token);
    const userData = await authService.getUserByEmail(decoded.email);
    if (userData.rows.length === 0) {
      throw new Error("User not found");
    }
    const user = userData.rows[0];
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    next();
  } catch (error) {
    sendResponse_default(res, {
      statusCode: StatusCodes3.UNAUTHORIZED,
      success: false,
      message: "Unauthorized Access",
      data: null,
      errors: error.message
    });
  }
};

// src/middlewares/verifyRole.ts
import { StatusCodes as StatusCodes4 } from "http-status-codes";
var verifyRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      sendResponse_default(res, {
        statusCode: StatusCodes4.FORBIDDEN,
        success: false,
        message: "Forbidden: you dont have access for this action",
        data: null,
        errors: `Unauthorized Access`
      });
      return;
    }
    next();
  };
};

// src/modules/issues/issue.controller.ts
import { StatusCodes as StatusCodes6 } from "http-status-codes";

// src/utils/AppError.ts
var AppError = class extends Error {
  statusCode;
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
};
var AppError_default = AppError;

// src/modules/issues/issue.service.ts
import { StatusCodes as StatusCodes5 } from "http-status-codes";
var pool2 = db_default.getConnectionInstance().getPool();
var createIssue = async (payload, reporterId) => {
  const { title, description, type } = payload;
  const result = await pool2.query(
    `INSERT INTO issues (title, description, type, reporter_id)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
    [title, description, type, reporterId]
  );
  return result.rows[0];
};
var addReporterToIssue = async (issue) => {
  const userResult = await pool2.query(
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
    updated_at
  };
};
var getAllIssues = async (sort, type, status) => {
  let query = `SELECT * FROM issues WHERE 1=1`;
  const values = [];
  if (type) {
    values.push(type);
    query += ` AND type = $${values.length}`;
  }
  if (status) {
    values.push(status);
    query += ` AND status = $${values.length}`;
  }
  query += sort === "oldest" ? ` ORDER BY created_at ASC` : ` ORDER BY created_at DESC`;
  const result = await pool2.query(query, values);
  const issues = result.rows;
  const issuesWithReporter = [];
  for (const issue of issues) {
    const issueWithReporter = await addReporterToIssue(issue);
    issuesWithReporter.push(issueWithReporter);
  }
  return issuesWithReporter;
};
var getIssueById = async (id) => {
  const result = await pool2.query(`SELECT * FROM issues WHERE id = $1`, [id]);
  if (result.rows.length === 0) {
    throw new AppError_default(StatusCodes5.NOT_FOUND, "Issue not found");
  }
  const issue = result.rows[0];
  return await addReporterToIssue(issue);
};
var updateIssue = async (id, payload, requester) => {
  const existingResult = await pool2.query(`SELECT * FROM issues WHERE id = $1`, [id]);
  if (existingResult.rows.length === 0) {
    throw new AppError_default(StatusCodes5.NOT_FOUND, "Issue not found");
  }
  const issue = existingResult.rows[0];
  const isMaintainer = requester.role === USER_ROLE.maintainer;
  const isOwner = issue.reporter_id === requester.id;
  if (!isMaintainer && !isOwner) {
    throw new AppError_default(StatusCodes5.FORBIDDEN, "You can only update your own issues");
  }
  if (!isMaintainer && issue.status !== ISSUE_STATUS.open) {
    throw new AppError_default(StatusCodes5.CONFLICT, "Cannot update an issue that is not open");
  }
  if (!isMaintainer && payload.status) {
    throw new AppError_default(StatusCodes5.FORBIDDEN, "Only maintainers can change issue status");
  }
  const title = payload.title !== void 0 ? payload.title : issue.title;
  const description = payload.description !== void 0 ? payload.description : issue.description;
  const type = payload.type !== void 0 ? payload.type : issue.type;
  const status = payload.status !== void 0 ? payload.status : issue.status;
  const result = await pool2.query(
    `UPDATE issues
         SET title = $1, description = $2, type = $3, status = $4, updated_at = NOW()
         WHERE id = $5
         RETURNING *`,
    [title, description, type, status, id]
  );
  return result.rows[0];
};
var deleteIssue = async (id) => {
  const result = await pool2.query(`DELETE FROM issues WHERE id = $1 RETURNING id`, [id]);
  if (result.rows.length === 0) {
    throw new AppError_default(StatusCodes5.NOT_FOUND, "Issue not found");
  }
};
var issueService = {
  createIssue,
  getAllIssues,
  getIssueById,
  updateIssue,
  deleteIssue
};

// src/modules/issues/issue.controller.ts
var createIssue2 = async (req, res) => {
  try {
    const result = await issueService.createIssue(req.body, req.user?.id);
    sendResponse_default(res, {
      statusCode: StatusCodes6.CREATED,
      success: true,
      message: "Issue created successfully",
      data: result
    });
  } catch (error) {
    const err = error;
    sendResponse_default(res, {
      statusCode: err.statusCode || StatusCodes6.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err
    });
  }
};
var getAllIssues2 = async (req, res) => {
  try {
    const sort = req.query.sort || "newest";
    const type = req.query.type;
    const status = req.query.status;
    const result = await issueService.getAllIssues(sort, type, status);
    sendResponse_default(res, {
      statusCode: StatusCodes6.OK,
      success: true,
      message: "Issues retrived successfully",
      data: result
    });
  } catch (error) {
    const err = error;
    sendResponse_default(res, {
      statusCode: err.statusCode || StatusCodes6.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err
    });
  }
};
var getIssueById2 = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await issueService.getIssueById(id);
    sendResponse_default(res, {
      statusCode: StatusCodes6.OK,
      success: true,
      message: "Issue retrived successfully",
      data: result
    });
  } catch (error) {
    const err = error;
    sendResponse_default(res, {
      statusCode: err.statusCode || StatusCodes6.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err
    });
  }
};
var updateIssue2 = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const requester = {
      id: req.user?.id,
      role: req.user?.role
    };
    const result = await issueService.updateIssue(id, req.body, requester);
    sendResponse_default(res, {
      statusCode: StatusCodes6.OK,
      success: true,
      message: "Issue updated successfully",
      data: result
    });
  } catch (error) {
    const err = error;
    sendResponse_default(res, {
      statusCode: err.statusCode || StatusCodes6.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err
    });
  }
};
var deleteIssue2 = async (req, res) => {
  try {
    const id = Number(req.params.id);
    await issueService.deleteIssue(id);
    sendResponse_default(res, {
      statusCode: StatusCodes6.OK,
      success: true,
      message: "Issue deleted successfully"
    });
  } catch (error) {
    const err = error;
    sendResponse_default(res, {
      statusCode: err.statusCode || StatusCodes6.INTERNAL_SERVER_ERROR,
      success: false,
      message: err.message,
      errors: err
    });
  }
};
var issueController = {
  createIssue: createIssue2,
  getAllIssues: getAllIssues2,
  getIssueById: getIssueById2,
  updateIssue: updateIssue2,
  deleteIssue: deleteIssue2
};

// src/modules/issues/issue.route.ts
var router2 = Router2();
router2.post("/", auth, validateCreateIssue, issueController.createIssue);
router2.get("/", issueController.getAllIssues);
router2.get("/:id", issueController.getIssueById);
router2.patch("/:id", auth, validateUpdateIssue, issueController.updateIssue);
router2.delete("/:id", auth, verifyRole(USER_ROLE.maintainer), issueController.deleteIssue);
var issueRoutes = router2;

// src/middlewares/globalErrorHandler.ts
import { StatusCodes as StatusCodes7 } from "http-status-codes";
var globalErrorHandler = (err, req, res, next) => {
  const statusCode = err instanceof AppError_default ? err.statusCode : StatusCodes7.INTERNAL_SERVER_ERROR;
  sendResponse_default(res, {
    statusCode,
    success: false,
    message: err.message,
    errors: err
  });
};
var globalErrorHandler_default = globalErrorHandler;

// src/middlewares/notFound.ts
import { StatusCodes as StatusCodes8 } from "http-status-codes";
var notFound = (req, res) => {
  sendResponse_default(res, {
    statusCode: StatusCodes8.NOT_FOUND,
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errors: "Not Found"
  });
};
var notFound_default = notFound;

// src/app.ts
var app = express();
app.use(CookieParser());
app.use(cors());
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.get("/", (req, res) => {
  res.status(200).json({
    message: "DevPulse Express Server",
    author: "AhmadZubayer"
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/issues", issueRoutes);
app.use(notFound_default);
app.use(globalErrorHandler_default);
var app_default = app;

// src/server.ts
var main = async () => {
  await db_default.getConnectionInstance().initDB();
  app_default.listen(config_default.port, () => {
    console.log(`DevPulse Express app listening on port ${config_default.port}`);
  });
};
main();
//# sourceMappingURL=server.js.map
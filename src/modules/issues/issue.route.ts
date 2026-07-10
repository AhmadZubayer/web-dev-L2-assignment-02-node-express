import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { verifyRole } from "../../middlewares/verifyRole";
import { USER_ROLE } from "../../types/roles.constant";
import { issueController } from "./issue.controller";

const router = Router();

router.post("/", auth, issueController.createIssue);
router.get("/", issueController.getAllIssues);
router.get("/:id", issueController.getIssueById);
router.patch("/:id", auth, issueController.updateIssue);
router.delete("/:id", auth, verifyRole(USER_ROLE.maintainer), issueController.deleteIssue);

export const issueRoutes = router;
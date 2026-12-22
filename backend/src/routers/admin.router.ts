import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import {
  adminUserIdParamSchema,
  listAdminUsersQuerySchema,
  updateAdminUserStatusSchema,
} from "../schemas/admin.schema.js";
import { adminService } from "../services/admin.service.js";
import { asyncHandler } from "../utils/async-handler.js";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole(["admin"]));

adminRouter.get(
  "/users",
  asyncHandler(async (req, res) => {
    const query = listAdminUsersQuerySchema.parse(req.query);
    const result = await adminService.listUsers(query);
    res.status(200).json(result);
  })
);

adminRouter.patch(
  "/users/:id/status",
  asyncHandler(async (req, res) => {
    const { id } = adminUserIdParamSchema.parse(req.params);
    const { status } = updateAdminUserStatusSchema.parse(req.body);
    const user = await adminService.updateUserStatus(req.user!.id, id, status);
    res.status(200).json({ user });
  })
);

adminRouter.delete(
  "/users/:id",
  asyncHandler(async (req, res) => {
    const { id } = adminUserIdParamSchema.parse(req.params);
    await adminService.deleteUser(req.user!.id, id);
    res.status(200).json({ ok: true });
  })
);

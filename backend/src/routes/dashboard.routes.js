import { Router } from "express";
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { resolveTenantContext } from "../middlewares/tenantContext.middleware.js";
import { requirePermission } from "../middlewares/authorization.middleware.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { getTenantDashboard } from "../controllers/dashboard.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Product } from "../models/poduct.model.js";

const router = Router();

router.get(
  "/tenant",
  verifyJwt,
  resolveTenantContext,
  requirePermission(PERMISSIONS.TENANT_VIEW),
  getTenantDashboard
);

router.get(
  "/benchmark",
  verifyJwt,
  resolveTenantContext,
  requirePermission(PERMISSIONS.TENANT_VIEW),
  asyncHandler(async (req, res) => {
    const start = performance.now();

    const result = await Product.countDocuments({
      tenantId: req.membership.tenantId,
    });

    console.log(
      `[BENCH] Product.countDocuments total: ${(performance.now() - start).toFixed(2)} ms`
    );

    return res.status(200).json({
      count: result,
    });
  })
);

export default router;

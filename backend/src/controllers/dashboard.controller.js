// import { Tenant } from "../models/tenant.model.js";
// import { Product } from "../models/poduct.model.js";
// import { Branch } from "../models/branches.model.js";
// import { Membership } from "../models/membership.model.js";
// import { Inventory } from "../models/inventory.model.js";
// import { InventoryTransaction } from "../models/inventoryTransaction.model.js";
// import { asyncHandler } from "../utils/asyncHandler.js";
// import { ApiResponse } from "../utils/ApiResponse.js";

// const LOW_STOCK_THRESHOLD = 5;

// export const getTenantDashboard = asyncHandler(async (req, res) => {
//   const tenantId = req.membership.tenantId;

//   const [
//     tenant,
//     totalProducts,
//     totalBranches,
//     totalMembers,
//     lowStockCount,
//     recentActivities,
//   ] = await Promise.all([
//     Tenant.findById(tenantId).select("tenantName"),
//     Product.countDocuments({ tenantId }),
//     Branch.countDocuments({ tenantId }),
//     Membership.countDocuments({ tenantId, status: "active" }),
//     Inventory.countDocuments({
//       tenantId,
//       quantity: { $lte: LOW_STOCK_THRESHOLD },
//     }),
//     InventoryTransaction.find({ tenantId })
//       .sort({ createdAt: -1 })
//       .limit(5)
//       .populate("productId", "productName")
//       .populate("branchId", "branchName")
//       .populate("userId", "email"),
//   ]);

//   return res.status(200).json(
//     new ApiResponse(200, {
//       tenantName: tenant?.tenantName,
//       KPIs: {
//         totalProducts,
//         totalBranches,
//         totalMembers,
//         lowStockCount,
//       },
//       recentActivities: recentActivities.map((tx) => ({
//         id: tx._id,
//         type: tx.type,
//         product: tx.productId?.productName,
//         branch: tx.branchId?.branchName,
//         user: tx.userId?.email,
//         quantity: tx.quantity,
//         createdAt: tx.createdAt,
//       })),
//     })
//   );
// });

import { Tenant } from "../models/tenant.model.js";
import { Product } from "../models/poduct.model.js";
import { Branch } from "../models/branches.model.js";
import { Membership } from "../models/membership.model.js";
import { Inventory } from "../models/inventory.model.js";
import { InventoryTransaction } from "../models/inventoryTransaction.model.js";
import { User } from "../models/user.model.js";

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const LOW_STOCK_THRESHOLD = 5;

export const getTenantDashboard = asyncHandler(async (req, res) => {
  const tenantId = req.membership.tenantId;

  // --------------------------------------------------
  // 1. Fetch dashboard data
  // --------------------------------------------------

  const [
    tenant,
    totalProducts,
    totalBranches,
    totalMembers,
    lowStockCount,
    recentActivities,
  ] = await Promise.all([
    Tenant.findById(tenantId).select("tenantName").lean(),

    Product.countDocuments({
      tenantId,
    }),

    Branch.countDocuments({
      tenantId,
    }),

    Membership.countDocuments({
      tenantId,
      status: "active",
    }),

    Inventory.countDocuments({
      tenantId,
      quantity: {
        $lte: LOW_STOCK_THRESHOLD,
      },
    }),

    InventoryTransaction.find({
      tenantId,
    })
      .select("type productId branchId userId quantity createdAt")
      .sort({
        createdAt: -1,
      })
      .limit(5)
      .lean(),
  ]);

  // --------------------------------------------------
  // 2. Collect referenced IDs
  // --------------------------------------------------

  const productIds = [
    ...new Set(
      recentActivities.map((tx) => tx.productId?.toString()).filter(Boolean)
    ),
  ];

  const branchIds = [
    ...new Set(
      recentActivities.map((tx) => tx.branchId?.toString()).filter(Boolean)
    ),
  ];

  const userIds = [
    ...new Set(
      recentActivities.map((tx) => tx.userId?.toString()).filter(Boolean)
    ),
  ];

  // --------------------------------------------------
  // 3. Fetch referenced data in parallel
  // --------------------------------------------------

  const [products, branches, users] = await Promise.all([
    Product.find({
      _id: {
        $in: productIds,
      },
    })
      .select("productName")
      .lean(),

    Branch.find({
      _id: {
        $in: branchIds,
      },
    })
      .select("branchName")
      .lean(),

    User.find({
      _id: {
        $in: userIds,
      },
    })
      .select("email")
      .lean(),
  ]);

  // --------------------------------------------------
  // 4. Create lookup maps
  // --------------------------------------------------

  const productMap = new Map(
    products.map((product) => [product._id.toString(), product.productName])
  );

  const branchMap = new Map(
    branches.map((branch) => [branch._id.toString(), branch.branchName])
  );

  const userMap = new Map(
    users.map((user) => [user._id.toString(), user.email])
  );

  // --------------------------------------------------
  // 5. Format recent activities
  // --------------------------------------------------

  const formattedActivities = recentActivities.map((tx) => ({
    id: tx._id,

    type: tx.type,

    product: tx.productId ? productMap.get(tx.productId.toString()) : undefined,

    branch: tx.branchId ? branchMap.get(tx.branchId.toString()) : undefined,

    user: tx.userId ? userMap.get(tx.userId.toString()) : undefined,

    quantity: tx.quantity,

    createdAt: tx.createdAt,
  }));

  // --------------------------------------------------
  // 6. Response
  // --------------------------------------------------

  return res.status(200).json(
    new ApiResponse(200, {
      tenantName: tenant?.tenantName,

      KPIs: {
        totalProducts,
        totalBranches,
        totalMembers,
        lowStockCount,
      },

      recentActivities: formattedActivities,
    })
  );
});

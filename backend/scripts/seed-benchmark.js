import "dotenv/config";
import mongoose from "mongoose";

import { User } from "../src/models/user.model.js";
import { Tenant } from "../src/models/tenant.model.js";
import { Membership } from "../src/models/membership.model.js";
import { Branch } from "../src/models/branches.model.js";
import { Product } from "../src/models/poduct.model.js";
import { Inventory } from "../src/models/inventory.model.js";
import { InventoryTransaction } from "../src/models/inventoryTransaction.model.js";

const DB_NAME = "TenantManagementDB";

const OWNER_EMAIL = process.env.BENCHMARK_OWNER_EMAIL || "five@five.com";

/*
|--------------------------------------------------------------------------
| BENCHMARK CONFIGURATION
|--------------------------------------------------------------------------
| Start with these numbers. We can increase them later if necessary.
*/

const CONFIG = {
  branches: 10,
  products: 2000,
  transactions: 50000,

  // We create inventory for every product in every branch.
  // 2,000 products × 10 branches = 20,000 inventory documents.

  initialStockMin: 50,
  initialStockMax: 500,

  transactionBatchSize: 1000,
};

const BENCHMARK_TENANT_NAME = "Benchmark Tenant";

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const randomItem = (array) => array[Math.floor(Math.random() * array.length)];

const categories = [
  "Smartphone",
  "Tablet",
  "Accessories",
  "Charger",
  "Cable",
  "Earphones",
  "Power Bank",
  "Case",
  "Screen Protector",
];

const units = ["piece", "box", "unit"];

const productNames = [
  "Apple",
  "Samsung",
  "OnePlus",
  "Xiaomi",
  "Realme",
  "Oppo",
  "Vivo",
  "Motorola",
  "Nokia",
  "Nothing",
];

/*
|--------------------------------------------------------------------------
| Main
|--------------------------------------------------------------------------
*/

async function seedBenchmark() {
  try {
    if (!process.env.MONGO_DB_URI) {
      throw new Error(
        "MONGO_DB_URI is missing from your environment variables."
      );
    }

    console.log("Connecting to MongoDB...");

    await mongoose.connect(`${process.env.MONGO_DB_URI}/${DB_NAME}`);

    console.log("MongoDB connected.");

    /*
    |--------------------------------------------------------------------------
    | 1. FIND EXISTING USER
    |--------------------------------------------------------------------------
    |
    | We DO NOT create another user.
    |
    | The existing user becomes the owner of the benchmark tenant.
    |
    */

    const owner = await User.findOne({
      email: OWNER_EMAIL.toLowerCase(),
    });

    if (!owner) {
      throw new Error(`User with email ${OWNER_EMAIL} was not found.`);
    }

    console.log(`Using existing user: ${owner.email}`);
    console.log(`Owner ID: ${owner._id}`);

    /*
    |--------------------------------------------------------------------------
    | 2. CHECK FOR EXISTING BENCHMARK TENANT
    |--------------------------------------------------------------------------
    |
    | This prevents accidentally creating another benchmark environment
    | every time the script is executed.
    |
    */

    let tenant = await Tenant.findOne({
      tenantName: BENCHMARK_TENANT_NAME,
      ownerId: owner._id,
    });

    if (tenant) {
      throw new Error(
        `Benchmark tenant already exists: ${tenant._id}\n` +
          `Delete it manually or add a reset function before running again.`
      );
    }

    /*
    |--------------------------------------------------------------------------
    | 3. CREATE TENANT
    |--------------------------------------------------------------------------
    */

    tenant = await Tenant.create({
      tenantName: BENCHMARK_TENANT_NAME,
      ownerId: owner._id,
      plan: "pro",
      status: "active",
    });

    console.log(`Created benchmark tenant: ${tenant._id}`);

    /*
    |--------------------------------------------------------------------------
    | 4. CREATE BRANCHES
    |--------------------------------------------------------------------------
    |
    | DEPENDENCY:
    |
    | Tenant
    |   ↓
    | Branch
    |
    */

    const branchDocuments = [];

    for (let i = 1; i <= CONFIG.branches; i++) {
      branchDocuments.push({
        tenantId: tenant._id,
        branchName: `Benchmark Branch ${i}`,
        location: `Benchmark Location ${i}`,
        branchStatus: "active",
      });
    }

    const branches = await Branch.insertMany(branchDocuments);

    console.log(`Created ${branches.length} branches.`);

    /*
    |--------------------------------------------------------------------------
    | 5. CREATE MEMBERSHIP
    |--------------------------------------------------------------------------
    |
    | DEPENDENCY:
    |
    | User + Tenant + Branches
    |             ↓
    |        Membership
    |
    */

    await Membership.create({
      tenantId: tenant._id,
      userId: owner._id,
      branchIds: branches.map((branch) => branch._id),
      role: "tenantAdmin",
      status: "active",
    });

    console.log("Created tenant-admin membership.");

    /*
    |--------------------------------------------------------------------------
    | 6. CREATE PRODUCTS
    |--------------------------------------------------------------------------
    |
    | DEPENDENCY:
    |
    | Tenant
    |   ↓
    | Product
    |
    */

    const productDocuments = [];

    for (let i = 1; i <= CONFIG.products; i++) {
      const baseName = randomItem(productNames);

      productDocuments.push({
        tenantId: tenant._id,

        // Must be unique within this tenant because of:
        //
        // { tenantId: 1, productName: 1 } UNIQUE INDEX

        productName: `${baseName} Benchmark Product ${i}`,

        sellingPrice: randomInt(500, 100000),

        costPrice: randomInt(300, 80000),

        unit: randomItem(units),

        category: randomItem(categories),

        status: "active",
      });
    }

    const products = await Product.insertMany(productDocuments);

    console.log(`Created ${products.length} products.`);

    /*
    |--------------------------------------------------------------------------
    | 7. CREATE INVENTORY
    |--------------------------------------------------------------------------
    |
    | DEPENDENCY:
    |
    | Tenant
    |   ↓
    | Branch
    |
    | Product
    |   ↓
    |
    | Inventory
    |
    | Every product gets inventory in every branch.
    |
    | 2,000 products × 10 branches
    | = 20,000 inventory documents
    |
    */

    const inventoryDocuments = [];

    for (const branch of branches) {
      for (const product of products) {
        inventoryDocuments.push({
          tenantId: tenant._id,
          branchId: branch._id,
          productId: product._id,

          quantity: randomInt(CONFIG.initialStockMin, CONFIG.initialStockMax),

          sellingPrice: product.sellingPrice,
          costPrice: product.costPrice,
        });
      }
    }

    console.log(
      `Preparing ${inventoryDocuments.length} inventory documents...`
    );

    await Inventory.insertMany(inventoryDocuments);

    console.log(`Created ${inventoryDocuments.length} inventory records.`);

    /*
    |--------------------------------------------------------------------------
    | 8. CREATE TRANSACTIONS
    |--------------------------------------------------------------------------
    |
    | DEPENDENCY:
    |
    | User
    | Tenant
    | Branch
    | Product
    |   ↓
    | InventoryTransaction
    |
    | IMPORTANT:
    |
    | We are creating historical transaction records directly.
    |
    | We are NOT calling the application's ADD/SALE API here because
    | that would perform real inventory mutations and create 50,000
    | unnecessary MongoDB transactions.
    |
    */

    console.log(`Creating ${CONFIG.transactions} transaction records...`);

    let remaining = CONFIG.transactions;

    while (remaining > 0) {
      const currentBatch = Math.min(CONFIG.transactionBatchSize, remaining);

      const transactionDocuments = [];

      for (let i = 0; i < currentBatch; i++) {
        const branch = randomItem(branches);
        const product = randomItem(products);

        transactionDocuments.push({
          tenantId: tenant._id,
          branchId: branch._id,
          productId: product._id,
          type: randomItem(["ADD", "REMOVE", "ADJUST", "SALE", "RETURN"]),
          quantity: randomInt(1, 20),
          userId: owner._id,
          note: "Benchmark historical transaction",
        });
      }

      await InventoryTransaction.insertMany(transactionDocuments);

      remaining -= currentBatch;

      console.log(`Transactions remaining: ${remaining}`);
    }

    /*
    |--------------------------------------------------------------------------
    | 9. FINAL SUMMARY
    |--------------------------------------------------------------------------
    */

    console.log("\n==========================================");
    console.log("BENCHMARK DATASET CREATED");
    console.log("==========================================");

    console.log(`Owner:       ${owner.email}`);
    console.log(`Owner ID:    ${owner._id}`);

    console.log(`Tenant ID:   ${tenant._id}`);

    console.log(`Branches:    ${branches.length}`);

    console.log(`Products:    ${products.length}`);

    console.log(`Inventory:   ${inventoryDocuments.length}`);

    console.log(`Transactions:${CONFIG.transactions}`);

    console.log("\nBranch IDs:");

    for (const branch of branches) {
      console.log(`  ${branch.branchName}: ${branch._id}`);
    }

    console.log("\n==========================================");
    console.log("IMPORTANT");
    console.log("==========================================");

    console.log("Use this tenant ONLY for benchmarking.");

    console.log(
      "Do not use your normal production tenant for heavy load testing."
    );

    console.log("Keep the Tenant ID and Branch IDs for the Autocannon tests.");
  } catch (error) {
    console.error("\nBenchmark seed failed:");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("\nMongoDB connection closed.");
  }
}

seedBenchmark();

import "dotenv/config";
import autocannon from "autocannon";

// const BASE_URL = "https://multi-tenant-inventory-platform.onrender.com";
const BASE_URL = "http://localhost:8000";

const TENANT_ID = "6ac0f9850756f627018d5cea";
const BRANCH_ID = "6ac0f9850756f627018d5ced";

const TOKEN = process.env.BENCHMARK_TOKEN;

if (!TOKEN) {
  throw new Error("BENCHMARK_TOKEN is missing from your .env file.");
}

const headers = {
  Authorization: `Bearer ${TOKEN}`,
  "X-Tenant-Id": TENANT_ID,
};

const endpoints = [
  {
    name: "Product Count Benchmark",
    path: "/api/v1/dashboard/benchmark",
  },
  // {
  //   name: "Dashboard",
  //   path: "/api/v1/dashboard/tenant",
  // },
  // {
  //   name: "Products",
  //   path: "/api/v1/products",
  // },
  // {
  //   name: "Inventory",
  //   path: `/api/v1/inventory/branches/${BRANCH_ID}`,
  // },
];

/*
|--------------------------------------------------------------------------
| 1. DIAGNOSTIC REQUEST
|--------------------------------------------------------------------------
*/

async function diagnosticRequest() {
  console.log("\n========================================");
  console.log("DIAGNOSTIC REQUEST");
  console.log("========================================");

  const url = `${BASE_URL}/api/v1/dashboard/benchmark`;

  console.log(`URL: ${url}`);
  console.log(`Tenant: ${TENANT_ID}`);
  console.log(`Token present: ${Boolean(TOKEN)}`);

  try {
    const start = performance.now();

    const response = await fetch(url, {
      method: "GET",
      headers,
    });

    const elapsed = performance.now() - start;

    const body = await response.text();

    console.log("\nHTTP STATUS:", response.status);
    console.log("STATUS TEXT:", response.statusText);
    console.log("TIME:", `${elapsed.toFixed(2)} ms`);

    console.log("\nRESPONSE BODY:");
    console.log(body);

    console.log("\nRESPONSE HEADERS:");

    for (const [key, value] of response.headers.entries()) {
      console.log(`${key}: ${value}`);
    }

    if (!response.ok) {
      console.log("\n❌ Diagnostic request failed.");

      console.log("Fix the above HTTP error before running the load test.");

      return false;
    }

    console.log("\n✅ Diagnostic request returned 2xx.");

    return true;
  } catch (error) {
    console.error("\n❌ Diagnostic request failed:");

    console.error(error);

    return false;
  }
}

/*
|--------------------------------------------------------------------------
| 2. AUTOCANNON BENCHMARK
|--------------------------------------------------------------------------
*/

function runBenchmark(endpoint, connections) {
  return new Promise((resolve, reject) => {
    console.log(`\nTesting ${endpoint.name} | concurrency=${connections}`);

    autocannon(
      {
        url: `${BASE_URL}${endpoint.path}`,

        connections,

        duration: 30,

        timeout: 20,

        headers,

        pipelining: 1,

        reconnectRate: 0,
      },

      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        const latency = result.latency || {};

        const summary = {
          endpoint: endpoint.name,
          path: endpoint.path,

          concurrency: connections,

          requestsPerSecond: result.requests?.average ?? 0,

          totalRequests: result.requests?.total ?? 0,

          averageLatency: latency.average ?? 0,

          p50: latency.p50 ?? 0,

          p95: latency.p95 ?? latency.p97_5 ?? latency.p99 ?? 0,

          p99: latency.p99 ?? 0,

          errors: result.errors ?? 0,

          timeouts: result.timeouts ?? 0,

          non2xx: result.non2xx ?? 0,
        };

        console.table(summary);

        resolve(summary);
      }
    );
  });
}

/*
|--------------------------------------------------------------------------
| 3. WARMUP
|--------------------------------------------------------------------------
*/

async function warmup() {
  console.log("\n========================================");
  console.log("WARMUP");
  console.log("========================================");

  try {
    const response = await fetch(`${BASE_URL}/api/v1/dashboard/benchmark`, {
      headers,
    });

    console.log(`Warmup status: ${response.status}`);

    // Consume response body.
    await response.text();

    if (!response.ok) {
      console.log("⚠️ Warmup returned non-2xx.");
    }
  } catch (error) {
    console.error("Warmup failed:", error.message);
  }
}

/*
|--------------------------------------------------------------------------
| 4. MAIN
|--------------------------------------------------------------------------
*/

async function main() {
  console.log("========================================");
  console.log("BACKEND BASELINE BENCHMARK");
  console.log("========================================");

  console.log(`Tenant: ${TENANT_ID}`);
  console.log(`Branch: ${BRANCH_ID}`);
  console.log(`Server: ${BASE_URL}`);

  /*
  |--------------------------------------------------------------------------
  | FIRST: Diagnostic request
  |--------------------------------------------------------------------------
  */

  const diagnosticPassed = await diagnosticRequest();

  if (!diagnosticPassed) {
    console.log("\nStopping benchmark.");

    console.log("Fix the authentication/tenant/API issue shown above.");

    process.exit(1);
  }

  /*
  |--------------------------------------------------------------------------
  | SECOND: Warmup
  |--------------------------------------------------------------------------
  */

  await warmup();

  /*
  |--------------------------------------------------------------------------
  | THIRD: Actual benchmark
  |--------------------------------------------------------------------------
  */

  const results = [];

  const concurrencyLevels = [10, 25, 50, 100];

  for (const endpoint of endpoints) {
    for (const connections of concurrencyLevels) {
      const result = await runBenchmark(endpoint, connections);

      results.push(result);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | FINAL RESULTS
  |--------------------------------------------------------------------------
  */

  console.log("\n========================================");
  console.log("FINAL RESULTS");
  console.log("========================================");

  console.table(
    results.map((r) => ({
      endpoint: r.endpoint,

      concurrency: r.concurrency,

      reqPerSec: Number(r.requestsPerSecond.toFixed(2)),

      avgMs: Number(r.averageLatency.toFixed(2)),

      p50Ms: Number(r.p50.toFixed(2)),

      p95Ms: Number(r.p95.toFixed(2)),

      p99Ms: Number(r.p99.toFixed(2)),

      total: r.totalRequests,

      errors: r.errors,

      timeouts: r.timeouts,

      non2xx: r.non2xx,
    }))
  );

  console.log("\nBenchmark complete.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

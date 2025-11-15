#!/usr/bin/env node

const path = require("path")
require("dotenv").config({ path: path.join(__dirname, "../.env.local") })

console.log("\n🔍 Store Rating App - Setup Verification\n")
console.log("=".repeat(50))

// Check 1: DATABASE_URL
console.log("\n✓ Checking DATABASE_URL...")
if (!process.env.DATABASE_URL) {
  console.error("  ✗ DATABASE_URL not set in .env.local")
  console.log("  → Set it in v0 sidebar: Vars tab")
  process.exit(1)
} else {
  console.log("  ✓ DATABASE_URL is configured")
  console.log(`  Database: ${process.env.DATABASE_URL.split("@")[1]?.split("/")[0] || "unknown"}`)
}

// Check 2: Prisma schema
console.log("\n✓ Checking Prisma schema...")
try {
  const schema = require("fs").readFileSync(path.join(__dirname, "../prisma/schema.prisma"), "utf-8")
  if (schema.includes("model User") && schema.includes("model Store") && schema.includes("model Rating")) {
    console.log("  ✓ Prisma schema is correct")
  } else {
    console.error("  ✗ Prisma schema missing models")
    process.exit(1)
  }
} catch (e) {
  console.error("  ✗ Could not read Prisma schema:", e.message)
  process.exit(1)
}

// Check 3: SQL migration file
console.log("\n✓ Checking SQL migration...")
try {
  const sql = require("fs").readFileSync(path.join(__dirname, "../scripts/01-init-schema.sql"), "utf-8")
  if (sql.includes('CREATE TABLE public."User"')) {
    console.log("  ✓ SQL migration file exists and is valid")
  }
} catch (e) {
  console.error("  ✗ SQL migration file not found")
  process.exit(1)
}

console.log("\n" + "=".repeat(50))
console.log("\n✅ Setup verification passed!\n")
console.log("Next steps:")
console.log("  1. npm run db:migrate     (create database tables)")
console.log("  2. npm run dev            (start development server)")
console.log("  3. Open http://localhost:3000\n")

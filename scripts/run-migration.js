const { spawn } = require("child_process")
const fs = require("fs")
const path = require("path")

// Read the SQL migration file
const sqlFile = path.join(__dirname, "01-init-schema.sql")
const sql = fs.readFileSync(sqlFile, "utf-8")

console.log("[v0] Starting database migration...")
console.log("[v0] SQL script path:", sqlFile)
console.log("[v0] DATABASE_URL:", process.env.DATABASE_URL ? "Set" : "NOT SET")

if (!process.env.DATABASE_URL) {
  console.error("[v0] ERROR: DATABASE_URL environment variable is not set!")
  process.exit(1)
}

// Use psql to run the migration
const psql = spawn("psql", [process.env.DATABASE_URL, "-f", sqlFile], {
  stdio: "inherit",
  shell: true,
})

psql.on("close", (code) => {
  if (code === 0) {
    console.log("[v0] ✓ Database migration completed successfully!")
    console.log("[v0] Now run: npm run prisma:generate")
    process.exit(0)
  } else {
    console.error(`[v0] Migration failed with exit code ${code}`)
    process.exit(1)
  }
})

psql.on("error", (err) => {
  console.error("[v0] Error running migration:", err.message)
  console.error("[v0] Make sure you have psql installed and DATABASE_URL is set correctly")
  process.exit(1)
})

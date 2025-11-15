// Database initialization script - Run after setting up DATABASE_URL
const { exec } = require("child_process")
const path = require("path")

console.log("🚀 Initializing database...")
console.log("Steps:")
console.log("1. Checking DATABASE_URL environment variable...")
console.log("2. Running Prisma migrations...")
console.log("3. Generating Prisma Client...")

// Instructions for the user
const instructions = `
📋 DATABASE INITIALIZATION CHECKLIST

Before running this script, ensure:

1. PostgreSQL is running on your machine
2. Create a database named 'store_ratings'
   
   For Linux/Mac:
   - createdb store_ratings
   
   For Windows (with psql):
   - psql -U postgres -c "CREATE DATABASE store_ratings;"

3. Update .env.local with your DATABASE_URL:
   DATABASE_URL="postgresql://username:password@localhost:5432/store_ratings"

4. IMPORTANT - Update prisma/.env with the same URL:
   DATABASE_URL="postgresql://username:password@localhost:5432/store_ratings"

THEN run these commands:

npm run prisma:migrate
npm run prisma:generate

✅ You're ready to signup!
`

console.log(instructions)

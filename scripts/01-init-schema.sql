-- Create enum type for user roles
CREATE TYPE public."UserRole" AS ENUM ('ADMIN', 'NORMAL_USER', 'STORE_OWNER');

-- Create User table
CREATE TABLE public."User" (
  id TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  address TEXT NOT NULL,
  role public."UserRole" NOT NULL DEFAULT 'NORMAL_USER',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create index on User email
CREATE INDEX "User_email_idx" ON public."User"(email);
CREATE INDEX "User_role_idx" ON public."User"(role);

-- Create Store table
CREATE TABLE public."Store" (
  id TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  address TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create index on Store fields
CREATE INDEX "Store_name_idx" ON public."Store"(name);
CREATE INDEX "Store_email_idx" ON public."Store"(email);

-- Create Rating table
CREATE TABLE public."Rating" (
  id TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  score SMALLINT NOT NULL,
  "userId" TEXT NOT NULL,
  "storeId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Rating_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON DELETE CASCADE,
  CONSTRAINT "Rating_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES public."Store"(id) ON DELETE CASCADE,
  CONSTRAINT "Rating_userId_storeId_unique" UNIQUE ("userId", "storeId")
);

-- Create indexes on Rating fields
CREATE INDEX "Rating_userId_idx" ON public."Rating"("userId");
CREATE INDEX "Rating_storeId_idx" ON public."Rating"("storeId");

-- Create _prisma_migrations table (for Prisma tracking)
CREATE TABLE IF NOT EXISTS public."_prisma_migrations" (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  checksum VARCHAR(64) NOT NULL,
  finished_at TIMESTAMP WITH TIME ZONE,
  execution_time BIGINT NOT NULL,
  migration_name VARCHAR(255) NOT NULL,
  logs TEXT,
  rolled_back_at TIMESTAMP WITH TIME ZONE,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  applied_steps_count INTEGER NOT NULL DEFAULT 0
);

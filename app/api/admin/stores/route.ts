import { verifyToken } from "@/lib/auth"
import { createStoreSchema } from "@/lib/validations"
import prisma from "@/lib/prisma"
import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth_token")?.value

    const decoded = await verifyToken(token || "")
    if (!decoded || decoded.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const sortBy = searchParams.get("sortBy") || "name"
    const sortOrder = searchParams.get("sortOrder") || "asc"
    const search = searchParams.get("search") || ""

    const skip = (page - 1) * limit

    const where: any = {}
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { address: { contains: search, mode: "insensitive" } },
      ]
    }

    const stores = await prisma.store.findMany({
      where,
      include: {
        ratings: true,
      },
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder === "desc" ? "desc" : "asc" },
    })

    const storesWithRating = stores.map((store) => {
      const avgRating =
        store.ratings.length > 0 ? store.ratings.reduce((sum, r) => sum + r.score, 0) / store.ratings.length : 0

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        rating: Number.parseFloat(avgRating.toFixed(2)),
      }
    })

    const total = await prisma.store.count({ where })

    return NextResponse.json({
      stores: storesWithRating,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth_token")?.value

    const decoded = await verifyToken(token || "")
    if (!decoded || decoded.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const validated = createStoreSchema.parse(body)

    const existingStore = await prisma.store.findUnique({
      where: { email: validated.email },
    })

    if (existingStore) {
      return NextResponse.json({ error: "Store email already exists" }, { status: 400 })
    }

    const store = await prisma.store.create({
      data: {
        name: validated.name,
        email: validated.email,
        address: validated.address || "",
      },
    })

    return NextResponse.json(store, { status: 201 })
  } catch (error: any) {
    if (error.issues) {
      return NextResponse.json({ error: "Validation failed", issues: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

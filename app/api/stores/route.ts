import { verifyToken } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth_token")?.value

    const decoded = token ? await verifyToken(token) : null
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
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
        { address: { contains: search, mode: "insensitive" } },
      ]
    }

    const stores = await prisma.store.findMany({
      where,
      include: {
        ratings: {
          where: { userId: decoded.id },
          select: { score: true },
        },
      },
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder === "desc" ? "desc" : "asc" },
    })

    const allRatingsForStores = await prisma.rating.groupBy({
      by: ["storeId"],
      where: { storeId: { in: stores.map((s) => s.id) } },
      _avg: { score: true },
    })

    const ratingMap = new Map(allRatingsForStores.map((r) => [r.storeId, r._avg.score || 0]))

    const storesWithRating = stores.map((store) => ({
      id: store.id,
      name: store.name,
      address: store.address,
      email: store.email,
      overallRating: Number.parseFloat((ratingMap.get(store.id) || 0).toFixed(2)),
      userRating: store.ratings[0]?.score || null,
    }))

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

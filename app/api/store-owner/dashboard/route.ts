import { verifyToken } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth_token")?.value

    const decoded = await verifyToken(token || "")
    if (!decoded || decoded.role !== "STORE_OWNER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const store = await prisma.user.findUnique({
      where: { id: decoded.id },
    })

    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 })
    }

    const ratings = await prisma.rating.findMany({
      where: {
        store: {
          email: store.email,
        },
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    })

    const avgRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length : 0

    return NextResponse.json({
      store: {
        name: store.name,
        email: store.email,
        address: store.address,
      },
      ratings,
      averageRating: Number.parseFloat(avgRating.toFixed(2)),
      totalRatings: ratings.length,
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

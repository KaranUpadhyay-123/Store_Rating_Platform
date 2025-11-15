import { verifyToken } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth_token")?.value

    if (!token) {
      const authHeader = request.headers.get("authorization")
      const headerToken = authHeader?.replace("Bearer ", "")
      if (!headerToken) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      }
      const decoded = await verifyToken(headerToken)
      if (!decoded || decoded.role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      }
    } else {
      const decoded = await verifyToken(token)
      if (!decoded || decoded.role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      }
    }

    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ])

    return NextResponse.json({
      totalUsers,
      totalStores,
      totalRatings,
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { verifyToken } from "@/lib/auth"
import { ratingSchema } from "@/lib/validations"
import prisma from "@/lib/prisma"
import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth_token")?.value

    const decoded = await verifyToken(token || "")
    if (!decoded || decoded.role === "STORE_OWNER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const validated = ratingSchema.parse(body)

    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId: decoded.id,
          storeId: validated.storeId,
        },
      },
    })

    let rating
    if (existingRating) {
      rating = await prisma.rating.update({
        where: { id: existingRating.id },
        data: { score: validated.score },
      })
    } else {
      rating = await prisma.rating.create({
        data: {
          score: validated.score,
          userId: decoded.id,
          storeId: validated.storeId,
        },
      })
    }

    return NextResponse.json(rating, { status: 201 })
  } catch (error: any) {
    if (error.issues) {
      return NextResponse.json({ error: "Validation failed", issues: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

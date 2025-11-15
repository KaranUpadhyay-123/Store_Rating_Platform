import { compare, hash } from "bcryptjs"
import { updatePasswordSchema } from "@/lib/validations"
import prisma from "@/lib/prisma"
import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth_token")?.value

    const decoded = await verifyToken(token || "")
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validated = updatePasswordSchema.parse(body)

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const passwordValid = await compare(validated.currentPassword, user.password)
    if (!passwordValid) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 401 })
    }

    const hashedPassword = await hash(validated.newPassword, 10)

    await prisma.user.update({
      where: { id: decoded.id },
      data: { password: hashedPassword },
    })

    return NextResponse.json({ message: "Password updated successfully" })
  } catch (error: any) {
    if (error.issues) {
      return NextResponse.json({ error: "Validation failed", issues: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

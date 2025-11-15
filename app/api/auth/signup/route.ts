import { hash } from "bcryptjs"
import { signupSchema } from "@/lib/validations"
import { signToken } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("[v0] Signup request body:", body)

    const validated = signupSchema.parse(body)

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    if (existingUser) {
      console.log("[v0] Email already exists:", validated.email)
      return NextResponse.json(
        {
          error: "Email already registered",
          issues: [{ path: ["email"], message: "This email is already registered" }],
        },
        { status: 400 },
      )
    }

    console.log("[v0] Creating user:", validated.email)
    const hashedPassword = await hash(validated.password, 10)

    const user = await prisma.user.create({
      data: {
        name: validated.name,
        email: validated.email,
        address: validated.address || "",
        password: hashedPassword,
        role: "NORMAL_USER",
      },
      select: { id: true, email: true, name: true, role: true, address: true },
    })

    console.log("[v0] User created successfully:", user.id)
    const token = await signToken(user)

    const response = NextResponse.json({ user, token }, { status: 201 })
    response.cookies.set({
      name: "auth_token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 86400,
    })

    return response
  } catch (error: any) {
    console.log("[v0] Signup error:", error)

    if (error instanceof z.ZodError) {
      console.log("[v0] Validation error:", error.errors)
      return NextResponse.json(
        {
          error: "Validation failed",
          issues: error.errors.map((err) => ({
            path: err.path.join("."),
            message: err.message,
          })),
        },
        { status: 400 },
      )
    }

    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Email already exists", issues: [{ path: "email", message: "This email is already registered" }] },
        { status: 400 },
      )
    }

    console.error("[v0] Unexpected error:", error.message)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}

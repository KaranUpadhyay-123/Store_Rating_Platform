"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AlertCircle, ChevronDown, ChevronUp } from "lucide-react"

interface UserDetail {
  id: string
  name: string
  email: string
  address: string
  role: string
  rating?: number
}

export default function UserDetailsView() {
  const [search, setSearch] = useState("")
  const [user, setUser] = useState<UserDetail | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [error, setError] = useState("")

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!search.trim()) return

    setIsLoading(true)
    setError("")
    try {
      const params = new URLSearchParams({
        page: "1",
        limit: "1",
        search: search.trim(),
      })
      const res = await fetch(`/api/admin/users?${params}`)
      if (res.ok) {
        const data = await res.json()
        if (data.users.length > 0) {
          setUser(data.users[0])
          setExpanded(true)
        } else {
          setError("User not found")
          setUser(null)
        }
      }
    } catch (err) {
      setError("Failed to search user")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>View User Details</CardTitle>
        <CardDescription>Search for a user to view their details</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            placeholder="Search by name, email, or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </form>

        {error && (
          <div className="flex gap-2 bg-red-50 border border-red-200 rounded-md p-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {user && (
          <div className="border rounded-lg">
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50"
            >
              <div className="text-left">
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
              {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>

            {expanded && (
              <div className="px-4 py-4 bg-gray-50 border-t space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium">{user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Address</p>
                  <p className="font-medium">{user.address}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Role</p>
                  <p className="font-medium">{user.role}</p>
                </div>
                {user.role === "STORE_OWNER" && user.rating !== undefined && (
                  <div>
                    <p className="text-sm text-gray-600">Store Rating</p>
                    <p className="font-medium">{user.rating.toFixed(2)}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, ArrowUpDown } from "lucide-react"
import StoreCard from "./store-card"
import PasswordChangeDialog from "./password-change-dialog"

interface Store {
  id: string
  name: string
  address: string
  email: string
  overallRating: number
  userRating: number | null
}

interface PaginationData {
  total: number
  page: number
  limit: number
  pages: number
}

export default function NormalUserDashboard() {
  const [stores, setStores] = useState<Store[]>([])
  const [pagination, setPagination] = useState<PaginationData | null>(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState("name")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")
  const [isLoading, setIsLoading] = useState(false)
  const [openPasswordDialog, setOpenPasswordDialog] = useState(false)

  useEffect(() => {
    fetchStores()
  }, [page, search, sortBy, sortOrder])

  const fetchStores = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "6",
        search,
        sortBy,
        sortOrder,
      })
      const res = await fetch(`/api/stores?${params}`)
      if (res.ok) {
        const data = await res.json()
        setStores(data.stores)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error("Failed to fetch stores:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(field)
      setSortOrder("asc")
    }
    setPage(1)
  }

  const handleRatingSubmitted = () => {
    fetchStores()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Store Ratings</h1>
          <p className="text-gray-500">Browse and rate stores</p>
        </div>
        <Button onClick={() => setOpenPasswordDialog(true)} variant="outline">
          Change Password
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search & Filter Stores</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search by store name or address..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="flex-1"
            />
            <Button variant="outline" size="icon">
              <Search className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex gap-2">
            <Button
              variant={sortBy === "name" ? "default" : "outline"}
              size="sm"
              onClick={() => handleSort("name")}
              className="gap-2"
            >
              Name {sortBy === "name" && <ArrowUpDown className="w-4 h-4" />}
            </Button>
            <Button
              variant={sortBy === "address" ? "default" : "outline"}
              size="sm"
              onClick={() => handleSort("address")}
              className="gap-2"
            >
              Address {sortBy === "address" && <ArrowUpDown className="w-4 h-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p>Loading stores...</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stores.map((store) => (
              <StoreCard key={store.id} store={store} onRatingSubmitted={handleRatingSubmitted} />
            ))}
          </div>

          {pagination && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing {(page - 1) * 6 + 1} to {Math.min(page * 6, pagination.total)} of {pagination.total}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                  Previous
                </Button>
                <span className="flex items-center px-3">Page {page}</span>
                <Button variant="outline" onClick={() => setPage((p) => p + 1)} disabled={page === pagination.pages}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <PasswordChangeDialog open={openPasswordDialog} onOpenChange={setOpenPasswordDialog} />
    </div>
  )
}

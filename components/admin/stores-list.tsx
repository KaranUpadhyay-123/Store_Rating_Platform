"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowUpDown, Plus, Star } from "lucide-react"
import AddStoreDialog from "./add-store-dialog"

interface Store {
  id: string
  name: string
  email: string
  address: string
  rating: number
}

interface PaginationData {
  total: number
  page: number
  limit: number
  pages: number
}

export default function StoresList() {
  const [stores, setStores] = useState<Store[]>([])
  const [pagination, setPagination] = useState<PaginationData | null>(null)
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState("name")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")
  const [search, setSearch] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [openDialog, setOpenDialog] = useState(false)

  useEffect(() => {
    fetchStores()
  }, [page, sortBy, sortOrder, search])

  const fetchStores = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        sortBy,
        sortOrder,
        search,
      })
      const res = await fetch(`/api/admin/stores?${params}`)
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

  const handleAddStore = () => {
    setOpenDialog(false)
    fetchStores()
  }

  const SortHeader = ({ label, field }: { label: string; field: string }) => (
    <button onClick={() => handleSort(field)} className="flex items-center gap-2 hover:text-blue-600 transition">
      {label}
      {sortBy === field && <ArrowUpDown className="w-4 h-4" />}
    </button>
  )

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        <div className="flex">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${i < Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
            />
          ))}
        </div>
        <span className="text-sm ml-2">{rating.toFixed(1)}</span>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Stores</CardTitle>
            <CardDescription>Manage all registered stores</CardDescription>
          </div>
          <Button onClick={() => setOpenDialog(true)} size="sm" className="gap-2">
            <Plus className="w-4 h-4" /> Add Store
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Input
          placeholder="Search by name, email, or address..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b">
              <tr>
                <th className="text-left py-3 px-4">
                  <SortHeader label="Name" field="name" />
                </th>
                <th className="text-left py-3 px-4">
                  <SortHeader label="Email" field="email" />
                </th>
                <th className="text-left py-3 px-4">
                  <SortHeader label="Address" field="address" />
                </th>
                <th className="text-left py-3 px-4">Rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr key={store.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{store.name}</td>
                  <td className="py-3 px-4">{store.email}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{store.address}</td>
                  <td className="py-3 px-4">{renderStars(store.rating)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && (
          <div className="flex items-center justify-between text-sm">
            <p className="text-gray-600">
              Showing {(page - 1) * 10 + 1} to {Math.min(page * 10, pagination.total)} of {pagination.total}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-3 text-sm">Page {page}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={page === pagination.pages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      <AddStoreDialog open={openDialog} onOpenChange={setOpenDialog} onSuccess={handleAddStore} />
    </Card>
  )
}

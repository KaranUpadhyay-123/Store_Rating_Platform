"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Star } from "lucide-react"
import PasswordChangeDialog from "./password-change-dialog"

interface Rating {
  id: string
  score: number
  user: {
    name: string
    email: string
  }
}

interface DashboardData {
  store: {
    name: string
    email: string
    address: string
  }
  ratings: Rating[]
  averageRating: number
  totalRatings: number
}

export default function StoreOwnerDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [openPasswordDialog, setOpenPasswordDialog] = useState(false)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const res = await fetch("/api/store-owner/dashboard")
      if (res.ok) {
        const dashboardData = await res.json()
        setData(dashboardData)
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-5 h-5 ${i < Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
            />
          ))}
        </div>
        <span className="font-medium">{rating.toFixed(2)}</span>
      </div>
    )
  }

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!data) {
    return <div className="text-center py-12">Failed to load dashboard data</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{data.store.name}</h1>
          <p className="text-gray-500">{data.store.email}</p>
        </div>
        <Button onClick={() => setOpenPasswordDialog(true)} variant="outline">
          Change Password
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Average Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">{data.averageRating.toFixed(2)}</div>
            {renderStars(data.averageRating)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Ratings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.totalRatings}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Ratings</CardTitle>
          <CardDescription>Ratings submitted by users for your store</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.ratings.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No ratings yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr>
                      <th className="text-left py-3 px-4">User</th>
                      <th className="text-left py-3 px-4">Email</th>
                      <th className="text-left py-3 px-4">Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.ratings.map((rating) => (
                      <tr key={rating.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{rating.user.name}</td>
                        <td className="py-3 px-4">{rating.user.email}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${i < rating.score ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                                />
                              ))}
                            </div>
                            <span className="text-sm">{rating.score}/5</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <PasswordChangeDialog open={openPasswordDialog} onOpenChange={setOpenPasswordDialog} />
    </div>
  )
}

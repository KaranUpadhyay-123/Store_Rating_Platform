"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Star } from "lucide-react"
import RatingDialog from "./rating-dialog"

interface Store {
  id: string
  name: string
  address: string
  email: string
  overallRating: number
  userRating: number | null
}

interface StoreCardProps {
  store: Store
  onRatingSubmitted: () => void
}

export default function StoreCard({ store, onRatingSubmitted }: StoreCardProps) {
  const [openDialog, setOpenDialog] = useState(false)

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-5 h-5 ${i < Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
          />
        ))}
      </div>
    )
  }

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow">
        <CardContent className="pt-6 space-y-4">
          <div>
            <h3 className="font-bold text-lg mb-1">{store.name}</h3>
            <p className="text-sm text-gray-600">{store.address}</p>
          </div>

          <div className="space-y-2">
            <div>
              <p className="text-xs text-gray-500 mb-1">Overall Rating</p>
              <div className="flex items-center gap-2">
                {renderStars(store.overallRating)}
                <span className="text-sm font-medium">{store.overallRating.toFixed(1)}</span>
              </div>
            </div>

            {store.userRating !== null && (
              <div>
                <p className="text-xs text-gray-500 mb-1">Your Rating</p>
                <div className="flex items-center gap-2">
                  {renderStars(store.userRating)}
                  <span className="text-sm font-medium">{store.userRating}</span>
                </div>
              </div>
            )}
          </div>

          <Button
            onClick={() => setOpenDialog(true)}
            className="w-full"
            variant={store.userRating ? "outline" : "default"}
          >
            {store.userRating ? "Modify Rating" : "Submit Rating"}
          </Button>
        </CardContent>
      </Card>

      <RatingDialog
        open={openDialog}
        onOpenChange={setOpenDialog}
        store={store}
        onSuccess={() => {
          setOpenDialog(false)
          onRatingSubmitted()
        }}
      />
    </>
  )
}

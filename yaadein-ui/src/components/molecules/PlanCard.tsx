"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { Card, CardContent } from "@/components/atoms/Card"
import { Button } from "@/components/atoms/Button"
import { Badge } from "@/components/atoms/Badge"
import * as SeparatorPrimitive from "@radix-ui/react-separator"
import { cn } from "@/lib/utils"

export interface AddOn {
  description: string
  price: number
}

export interface PlanData {
  name: string
  price: string | number
  priceUnit: string
  photos: string
  videos: string
  retentionDays: string
  features: string[]
  infraCost: string | number
  isRecommended?: boolean
  color: string
  storageGB?: number
  tag?: string | null
  qrActiveDays?: string
  uploadWindow?: string
  addOns?: AddOn[]
}

export interface PlanCardProps {
  plan: PlanData
  isSelected?: boolean
  onSelect?: () => void
  showInfraCost?: boolean
  className?: string
}

export function PlanCard({ plan, isSelected, onSelect, showInfraCost, className }: PlanCardProps) {
  return (
    <Card
      variant={isSelected ? "interactive" : "elevated"}
      className={cn(
        "relative overflow-hidden cursor-pointer flex flex-col",
        isSelected && "ring-2 ring-brand-primary shadow-elevated",
        className
      )}
      onClick={onSelect}
      style={{ borderTop: plan.isRecommended ? "2px solid var(--color-brand-primary)" : undefined }}
    >
      <CardContent className="p-6 flex flex-col gap-6 flex-1">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <span
              className="font-body font-bold text-base"
              style={{ color: plan.color }}
            >
              {plan.name}
            </span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-heading text-4xl font-semibold text-text-primary">
                {typeof plan.price === 'number'
                  ? (plan.price === 0 ? "Free" : `₹${plan.price.toLocaleString('en-IN')}`)
                  : plan.price}
              </span>
              <span className="font-body text-sm text-text-muted">
                {plan.priceUnit}
              </span>
            </div>
          </div>
          {plan.isRecommended && (
            <Badge variant="elite">Most Popular</Badge>
          )}
        </div>

        <SeparatorPrimitive.Root className="h-[1px] w-full bg-border" />

        <div className="grid grid-cols-2 gap-3 text-sm">
          {plan.storageGB && (
            <div className="flex flex-col">
              <span className="text-text-muted text-xs">Storage</span>
              <span className="text-text-primary font-bold">{plan.storageGB}GB</span>
            </div>
          )}
          <div className="flex flex-col">
            <span className="text-text-muted text-xs">Images</span>
            <span className="text-text-primary font-bold">{plan.photos}</span>
          </div>
          {plan.qrActiveDays && (
            <div className="flex flex-col">
              <span className="text-text-muted text-xs">QR Active</span>
              <span className="text-text-primary font-bold">{plan.qrActiveDays}</span>
            </div>
          )}
          {plan.uploadWindow && (
            <div className="flex flex-col">
              <span className="text-text-muted text-xs">Upload Window</span>
              <span className="text-text-primary font-bold">{plan.uploadWindow}</span>
            </div>
          )}
        </div>

        <ul className="flex flex-col gap-3 flex-1">
          {plan.features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
              <Check className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        {plan.addOns && plan.addOns.length > 0 && (
          <>
            <SeparatorPrimitive.Root className="h-[1px] w-full bg-border" />
            <div className="space-y-2">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Add-ons Available</p>
              {plan.addOns.map((addOn, i) => (
                <div key={i} className="flex items-start justify-between gap-2 text-sm">
                  <span className="text-text-secondary">{addOn.description}</span>
                  <span className="text-text-primary font-semibold whitespace-nowrap">+₹{addOn.price}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {showInfraCost && (
          <p className="text-xs text-text-muted text-center mt-auto">
            Infra cost ~₹{typeof plan.infraCost === 'number' ? plan.infraCost.toLocaleString('en-IN') : plan.infraCost}
          </p>
        )}

        <Button
          variant={isSelected ? "primary" : "secondary"}
          fullWidth
          className="mt-4"
        >
          {isSelected ? "Selected" : "Select Plan"}
        </Button>
      </CardContent>
    </Card>
  )
}

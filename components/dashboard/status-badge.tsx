import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { AccountStatus } from "@/types/api"

interface StatusBadgeProps {
  status: AccountStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants = {
    CONNECTED: {
      variant: "default" as const,
      className: "bg-green-500 hover:bg-green-600 text-white",
      label: "Connected",
    },
    DISCONNECTED: {
      variant: "secondary" as const,
      className: "bg-gray-500 hover:bg-gray-600 text-white",
      label: "Disconnected",
    },
    TOKEN_EXPIRED: {
      variant: "destructive" as const,
      className: "bg-orange-500 hover:bg-orange-600 text-white",
      label: "Token Expired",
    },
  }

  const config = variants[status] || variants.DISCONNECTED

  return (
    <Badge
      variant={config.variant}
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  )
}

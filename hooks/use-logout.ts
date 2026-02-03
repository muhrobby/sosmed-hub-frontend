import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { api } from "@/lib/api"
import { useAuthStore } from "@/stores/auth-store"

export function useLogout() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const logout = useAuthStore((state) => state.logout)

  const handleLogout = async () => {
    try {
      await api.auth.logout()
      
      queryClient.clear()
      
      logout()
      
      toast.success("Logged out successfully", {
        description: "You have been logged out of your account",
      })
      
      router.push("/login")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Logout failed"
      
      toast.error("Logout failed", {
        description: message,
      })
      
      queryClient.clear()
      logout()
      router.push("/login")
    }
  }

  return { handleLogout }
}

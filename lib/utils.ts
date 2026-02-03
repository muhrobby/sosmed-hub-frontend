import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { VideoStats, VideoDelta } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M"
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K"
  }
  return num.toString()
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffInMs = now.getTime() - date.getTime()
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

  if (diffInDays === 0) {
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
    if (diffInHours === 0) {
      const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
      return diffInMinutes <= 1 ? "Just now" : `${diffInMinutes} minutes ago`
    }
    return diffInHours === 1 ? "1 hour ago" : `${diffInHours} hours ago`
  }

  if (diffInDays === 1) return "Yesterday"
  if (diffInDays < 7) return `${diffInDays} days ago`
  if (diffInDays < 30) {
    const weeks = Math.floor(diffInDays / 7)
    return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`
  }
  if (diffInDays < 365) {
    const months = Math.floor(diffInDays / 30)
    return months === 1 ? "1 month ago" : `${months} months ago`
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatRelativeTime(dateString: string): string {
  return formatDate(dateString)
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

/**
 * Calculate delta (change) between two video snapshots
 * Returns the difference in views, likes, comments, and shares
 */
export function calculateVideoDelta(current: VideoStats, previous?: VideoStats): VideoDelta {
  if (!previous) {
    return {
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
    }
  }

  return {
    views: current.viewCount - previous.viewCount,
    likes: current.likeCount - previous.likeCount,
    comments: current.commentCount - previous.commentCount,
    shares: current.shareCount - previous.shareCount,
  }
}

/**
 * Group video stats by videoId and get latest + previous for each
 * Returns array of videos with their latest stats and calculated deltas
 */
export function processVideoStatsWithDeltas(stats: VideoStats[]): Array<VideoStats & { delta: VideoDelta }> {
  // Group by videoId
  const grouped = new Map<string, VideoStats[]>()
  
  stats.forEach((stat) => {
    const existing = grouped.get(stat.videoId) || []
    existing.push(stat)
    grouped.set(stat.videoId, existing)
  })

  // For each video, get latest and calculate delta
  const result: Array<VideoStats & { delta: VideoDelta }> = []
  
  grouped.forEach((videoStats) => {
    // Sort by snapshotDate descending (newest first)
    const sorted = videoStats.sort((a, b) => 
      new Date(b.snapshotDate).getTime() - new Date(a.snapshotDate).getTime()
    )
    
    const latest = sorted[0]
    const previous = sorted[1]
    
    result.push({
      ...latest,
      delta: calculateVideoDelta(latest, previous),
    })
  })

  return result
}

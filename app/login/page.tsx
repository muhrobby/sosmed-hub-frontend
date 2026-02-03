"use client"

import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Database, Shield, Lock, Info, Clock } from "lucide-react"

import { LoginForm } from "@/components/login-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function LoginPage() {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "SOSMED HUB"
  const searchParams = useSearchParams()
  const reason = searchParams.get("reason")
  
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Left Side - Login Form */}
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-medium">
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <Database className="size-4" />
            </div>
            {appName}
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs space-y-4">
            {/* Session Expired Notice */}
            {reason === "session_expired" && (
              <Alert className="border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950">
                <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <AlertTitle className="text-orange-800 dark:text-orange-200">Session Expired</AlertTitle>
                <AlertDescription className="text-orange-700 dark:text-orange-300 text-sm">
                  Your session has expired due to inactivity. Please log in again to continue.
                </AlertDescription>
              </Alert>
            )}
            <LoginForm />
          </div>
        </div>
      </div>
      
      {/* Right Side - Information & Disclaimer */}
      <div className="bg-muted relative hidden lg:flex lg:flex-col">
        {/* Background */}
        <div className="absolute inset-0">
          <Image
            src="/placeholder.svg"
            alt="Analytics Dashboard Illustration"
            fill
            className="object-cover opacity-10 dark:opacity-5"
            priority
          />
        </div>
        
        {/* Content */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center p-8">
          <div className="max-w-md space-y-6">
            {/* Hero Section */}
            <div className="text-center">
              <h2 className="mb-4 text-3xl font-bold text-foreground">
                Social Media Content Hub
              </h2>
              <p className="text-lg text-muted-foreground">
                Internal platform for managing and analyzing social media content performance
              </p>
            </div>
            
            {/* Security Disclaimer */}
            <Alert className="border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
              <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <AlertTitle className="text-blue-800 dark:text-blue-200">Security Notice</AlertTitle>
              <AlertDescription className="text-blue-700 dark:text-blue-300 text-sm space-y-2">
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>This is an <strong>internal company system</strong></li>
                  <li>Only authorized personnel should access this platform</li>
                  <li>We do <strong>not</strong> store your password in plain text</li>
                  <li>All data is encrypted in transit and at rest</li>
                </ul>
              </AlertDescription>
            </Alert>
            
            {/* Privacy Notice */}
            <Alert className="border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950">
              <Lock className="h-4 w-4 text-green-600 dark:text-green-400" />
              <AlertTitle className="text-green-800 dark:text-green-200">Privacy Policy</AlertTitle>
              <AlertDescription className="text-green-700 dark:text-green-300 text-sm space-y-2">
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>We collect only necessary operational data</li>
                  <li>Your activity may be logged for security purposes</li>
                  <li>Data is never shared with third parties</li>
                  <li>Session expires after period of inactivity</li>
                </ul>
              </AlertDescription>
            </Alert>
            
            {/* Anti-Phishing Notice */}
            <Alert className="border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950">
              <Info className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              <AlertTitle className="text-yellow-800 dark:text-yellow-200">Anti-Phishing Reminder</AlertTitle>
              <AlertDescription className="text-yellow-700 dark:text-yellow-300 text-sm space-y-2">
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Always verify the URL before entering credentials</li>
                  <li>This platform will <strong>never</strong> ask for your personal social media passwords</li>
                  <li>Report suspicious activity to your IT administrator</li>
                  <li>When in doubt, contact support before proceeding</li>
                </ul>
              </AlertDescription>
            </Alert>
            
            {/* Footer */}
            <div className="text-center text-xs text-muted-foreground pt-4 border-t">
              <p>© {new Date().getFullYear()} {appName}. Internal Use Only.</p>
              <p className="mt-1">
                Unauthorized access is prohibited and may be subject to legal action.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

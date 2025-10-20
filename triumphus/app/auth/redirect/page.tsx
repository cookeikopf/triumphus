'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Loader2, AlertCircle } from 'lucide-react'

export default function AuthRedirectPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [debugInfo, setDebugInfo] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const addDebug = (message: string) => {
    console.log('[Redirect Debug]:', message)
    setDebugInfo(prev => [...prev, `${new Date().toISOString()}: ${message}`])
  }

  useEffect(() => {
    async function redirect() {
      addDebug(`Status: ${status}`)

      if (status === 'loading') {
        addDebug('Session still loading, waiting...')
        return
      }

      if (status === 'unauthenticated') {
        addDebug('User not authenticated, redirecting to signin')
        router.push('/auth/signin')
        return
      }

      if (status === 'authenticated') {
        addDebug(`User authenticated: ${session?.user?.email}`)

        try {
          addDebug('Fetching user projects...')
          const res = await fetch('/api/user/projects')
          addDebug(`Response status: ${res.status}`)

          if (!res.ok) {
            const errorText = await res.text()
            addDebug(`API error: ${errorText}`)
            throw new Error(`API returned ${res.status}: ${errorText}`)
          }

          const data = await res.json()
          addDebug(`Projects data: ${JSON.stringify(data)}`)

          if (data.success && data.projects && data.projects.length > 0) {
            const latestProject = data.projects[0]
            addDebug(`Found ${data.projects.length} projects, redirecting to: /building/${latestProject.id}`)
            router.push(`/building/${latestProject.id}`)
          } else {
            addDebug('No projects found, redirecting to /start')
            router.push('/start')
          }
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Unknown error'
          addDebug(`Error occurred: ${errorMsg}`)
          setError(errorMsg)

          // Wait 5 seconds to show error, then redirect
          setTimeout(() => {
            addDebug('Redirecting to /start after error')
            router.push('/start')
          }, 5000)
        }
      }
    }

    redirect()
  }, [status, router, session])

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center space-y-4 max-w-2xl">
        {error ? (
          <>
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
            <p className="text-red-500 font-semibold">Redirect Error</p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <p className="text-xs text-muted-foreground">Redirecting to /start in a moment...</p>
          </>
        ) : (
          <>
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Redirecting...</p>
          </>
        )}

        {/* Debug Info */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-8 p-4 bg-secondary/50 rounded-lg text-left">
            <p className="text-xs font-mono font-semibold mb-2">Debug Log:</p>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {debugInfo.map((info, idx) => (
                <p key={idx} className="text-xs font-mono text-muted-foreground">
                  {info}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

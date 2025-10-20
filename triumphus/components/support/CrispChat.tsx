'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'

export function CrispChat() {
  const { data: session } = useSession()

  useEffect(() => {
    // Only load Crisp if the website ID is configured
    if (!process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID) {
      console.warn('Crisp website ID not configured')
      return
    }

    // Load Crisp chat widget
    window.$crisp = []
    window.CRISP_WEBSITE_ID = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID

    const script = document.createElement('script')
    script.src = 'https://client.crisp.chat/l.js'
    script.async = true
    document.getElementsByTagName('head')[0].appendChild(script)

    // Set user data from session
    if (session?.user) {
      if (session.user.email) {
        window.$crisp.push(['set', 'user:email', session.user.email])
      }
      if (session.user.name) {
        window.$crisp.push(['set', 'user:nickname', session.user.name])
      }
    }

    return () => {
      // Cleanup on unmount
      if (window.$crisp) {
        window.$crisp.push(['do', 'chat:hide'])
      }
    }
  }, [session])

  return null // This component doesn't render anything
}

// TypeScript declarations
declare global {
  interface Window {
    $crisp: any[]
    CRISP_WEBSITE_ID: string
  }
}

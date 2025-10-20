'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/layout/Header'
import {
  Key,
  Check,
  X,
  Loader2,
  AlertCircle,
  TrendingUp,
  Zap,
  Eye,
  EyeOff,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { csrfFetch } from '@/lib/utils/csrf-fetch'

interface ApiKeyStatus {
  hasOwnKey: boolean
  useOwnKey: boolean
  platformTokensUsed: number
  platformTokensLimit: number
  platformTokensRemaining: number
}

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [apiKey, setApiKey] = useState('')
  const [showApiKey, setShowApiKey] = useState(false)
  const [useOwnKey, setUseOwnKey] = useState(false)
  const [keyStatus, setKeyStatus] = useState<ApiKeyStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ valid: boolean; error?: string } | null>(null)
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  )

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin?callbackUrl=/settings')
    }
  }, [status, router])

  // Fetch current settings
  useEffect(() => {
    if (status === 'authenticated') {
      fetchSettings()
    }
  }, [status])

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/user/settings')
      const data = await res.json()
      if (data.success) {
        setKeyStatus(data.data)
        setUseOwnKey(data.data.useOwnKey)
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    }
  }

  const handleTestKey = async () => {
    if (!apiKey.trim()) {
      setTestResult({ valid: false, error: 'Please enter an API key' })
      return
    }

    setTesting(true)
    setTestResult(null)

    try {
      const res = await csrfFetch('/api/user/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          action: 'test',
        }),
      })

      const data = await res.json()
      setTestResult(data)
    } catch (error) {
      setTestResult({ valid: false, error: 'Failed to test API key' })
    } finally {
      setTesting(false)
    }
  }

  const handleSaveKey = async () => {
    if (!apiKey.trim()) {
      setSaveMessage({ type: 'error', text: 'Please enter an API key' })
      return
    }

    setLoading(true)
    setSaveMessage(null)

    try {
      const res = await csrfFetch('/api/user/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          useOwnApiKey: true,
          action: 'save',
        }),
      })

      const data = await res.json()

      if (data.success) {
        setSaveMessage({ type: 'success', text: 'API key saved successfully!' })
        setApiKey('')
        setShowApiKey(false)
        fetchSettings()
      } else {
        setSaveMessage({ type: 'error', text: data.error || 'Failed to save API key' })
      }
    } catch (error) {
      setSaveMessage({ type: 'error', text: 'Failed to save API key' })
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveKey = async () => {
    if (!confirm('Are you sure you want to remove your API key?')) {
      return
    }

    setLoading(true)
    setSaveMessage(null)

    try {
      const res = await csrfFetch('/api/user/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove' }),
      })

      const data = await res.json()

      if (data.success) {
        setSaveMessage({ type: 'success', text: 'API key removed successfully!' })
        setUseOwnKey(false)
        fetchSettings()
      } else {
        setSaveMessage({ type: 'error', text: 'Failed to remove API key' })
      }
    } catch (error) {
      setSaveMessage({ type: 'error', text: 'Failed to remove API key' })
    } finally {
      setLoading(false)
    }
  }

  const handleToggleApiMode = async (enabled: boolean) => {
    setLoading(true)
    setSaveMessage(null)

    try {
      const res = await csrfFetch('/api/user/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ useOwnApiKey: enabled }),
      })

      const data = await res.json()

      if (data.success) {
        setUseOwnKey(enabled)
        setSaveMessage({ type: 'success', text: 'Settings updated!' })
        fetchSettings()
      } else {
        setSaveMessage({ type: 'error', text: 'Failed to update settings' })
      }
    } catch (error) {
      setSaveMessage({ type: 'error', text: 'Failed to update settings' })
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || !keyStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const usagePercent = Math.min(
    (keyStatus.platformTokensUsed / keyStatus.platformTokensLimit) * 100,
    100
  )

  return (
    <div className="min-h-screen bg-background">
      <Header showBack backHref="/" backLabel="Home" />

      <div className="container mx-auto max-w-4xl px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Settings</h1>
          <p className="text-muted-foreground">
            Manage your API keys and usage limits
          </p>
        </motion.div>

        {/* Save Message */}
        {saveMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              'mb-6 p-4 rounded-lg flex items-center gap-2',
              saveMessage.type === 'success'
                ? 'bg-green-500/10 text-green-500'
                : 'bg-red-500/10 text-red-500'
            )}
          >
            {saveMessage.type === 'success' ? (
              <Check className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span>{saveMessage.text}</span>
          </motion.div>
        )}

        {/* Usage Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="glass p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Platform API Usage</h2>
              <Badge variant={useOwnKey ? 'secondary' : 'default'}>
                {useOwnKey ? 'Using Your API' : 'Platform API'}
              </Badge>
            </div>

            {!useOwnKey ? (
              <>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tokens Used</span>
                    <span className="font-mono font-semibold">
                      {keyStatus.platformTokensUsed.toLocaleString()} /{' '}
                      {keyStatus.platformTokensLimit.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      className={cn(
                        'h-full rounded-full',
                        usagePercent < 70
                          ? 'bg-green-500'
                          : usagePercent < 90
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      )}
                      initial={{ width: 0 }}
                      animate={{ width: `${usagePercent}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{usagePercent.toFixed(1)}% used</span>
                    <span>{keyStatus.platformTokensRemaining.toLocaleString()} remaining</span>
                  </div>
                </div>

                {usagePercent > 80 && (
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg flex items-start gap-2 text-sm">
                    <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-yellow-500">Running low on tokens</p>
                      <p className="text-muted-foreground">
                        Consider using your own API key for unlimited usage
                      </p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg flex items-center gap-3">
                <Zap className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-semibold">Unlimited Usage</p>
                  <p className="text-sm text-muted-foreground">
                    You're using your custom API key
                  </p>
                </div>
              </div>
            )}
          </Card>
        </motion.div>

        {/* API Key Management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="glass p-6">
            <div className="flex items-center gap-3 mb-4">
              <Key className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">Custom API Key</h2>
            </div>

            {keyStatus.hasOwnKey ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-green-500">API Key Configured</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Your API key is encrypted and securely stored
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                  <div>
                    <p className="font-semibold">Use my custom API key</p>
                    <p className="text-sm text-muted-foreground">
                      Unlimited usage, billed to your provider account
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleApiMode(!useOwnKey)}
                    disabled={loading}
                    className={cn(
                      'relative w-12 h-6 rounded-full transition-colors',
                      useOwnKey ? 'bg-primary' : 'bg-secondary'
                    )}
                  >
                    <motion.div
                      className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full"
                      animate={{ x: useOwnKey ? 24 : 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>

                <button
                  onClick={handleRemoveKey}
                  disabled={loading}
                  className="text-sm text-red-500 hover:text-red-600 transition-colors"
                >
                  Remove API key
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Add your own API key (OpenAI, Anthropic, etc.) for unlimited usage. Your key is encrypted and
                  securely stored.
                </p>

                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="sk-proj-..."
                      disabled={loading}
                      className="w-full px-4 py-3 pr-12 bg-secondary/50 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {testResult && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        'p-3 rounded-lg flex items-center gap-2 text-sm',
                        testResult.valid
                          ? 'bg-green-500/10 text-green-500'
                          : 'bg-red-500/10 text-red-500'
                      )}
                    >
                      {testResult.valid ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>API key is valid!</span>
                        </>
                      ) : (
                        <>
                          <X className="w-4 h-4" />
                          <span>{testResult.error || 'Invalid API key'}</span>
                        </>
                      )}
                    </motion.div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={handleTestKey}
                      disabled={loading || testing || !apiKey.trim()}
                      className="flex-1 px-4 py-2 bg-secondary hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      {testing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        'Test Connection'
                      )}
                    </button>
                    <button
                      onClick={handleSaveKey}
                      disabled={loading || !apiKey.trim()}
                      className="flex-1 px-4 py-2 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium text-primary-foreground transition-colors flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        'Save API Key'
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg text-sm space-y-2">
                  <p className="font-semibold text-blue-500">ℹ️ Supported API Providers:</p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                    <li>
                      <a
                        href="https://platform.openai.com/api-keys"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        OpenAI
                      </a>{' '}
                      (GPT-4, GPT-3.5)
                    </li>
                    <li>
                      <a
                        href="https://console.anthropic.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        Anthropic
                      </a>{' '}
                      (Claude)
                    </li>
                    <li>Any OpenAI-compatible endpoint</li>
                  </ul>
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

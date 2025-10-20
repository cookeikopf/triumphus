/**
 * Judge0 Code Execution Service
 * Provides secure code execution via Judge0 API (free tier)
 * Supports 60+ programming languages with resource limits
 */

import { judge0Config } from '@/lib/env'

// Language IDs for Judge0 API
export const JUDGE0_LANGUAGES = {
  // Popular languages
  javascript: 93,    // Node.js 18.15.0
  typescript: 94,    // TypeScript 5.0.3
  python: 92,        // Python 3.11.2
  python2: 70,       // Python 2.7.18
  java: 91,          // JDK 17.0.6
  cpp: 54,           // C++ (GCC 9.2.0)
  c: 50,             // C (GCC 9.2.0)
  csharp: 86,        // C# (Mono 6.6.0.161)
  go: 95,            // Go 1.20.2
  rust: 73,          // Rust 1.40.0
  ruby: 72,          // Ruby 2.7.0
  php: 68,           // PHP 7.4.1
  swift: 83,         // Swift 5.2.3
  kotlin: 78,        // Kotlin 1.3.70
  scala: 81,         // Scala 2.13.2
  r: 80,             // R 4.0.0
  lua: 64,           // Lua 5.3.5
  perl: 85,          // Perl 5.28.1
  bash: 46,          // Bash 5.0.0
  sql: 82,           // SQL (SQLite 3.27.2)

  // Web technologies
  html: 84,          // HTML (Browser)
  css: 45,           // CSS (Browser simulation)

  // Additional languages
  clojure: 86,       // Clojure 1.10.1
  elixir: 57,        // Elixir 1.9.4
  erlang: 58,        // Erlang OTP 22.2
  fsharp: 87,        // F# 4.5
  groovy: 88,        // Groovy 3.0.3
  haskell: 61,       // Haskell 8.8.1
  julia: 89,         // Julia 1.4.0
  ocaml: 65,         // OCaml 4.09.0
  pascal: 67,        // Pascal (FPC 3.0.4)
  prolog: 69,        // Prolog (GNU Prolog 1.4.5)
  racket: 79,        // Racket 7.5
  scheme: 75,        // Scheme (Chicken 5.1.0)
} as const

export type Language = keyof typeof JUDGE0_LANGUAGES

// Submission status codes
export enum SubmissionStatus {
  IN_QUEUE = 1,
  PROCESSING = 2,
  ACCEPTED = 3,
  WRONG_ANSWER = 4,
  TIME_LIMIT_EXCEEDED = 5,
  COMPILATION_ERROR = 6,
  RUNTIME_ERROR_SIGSEGV = 7,
  RUNTIME_ERROR_SIGXFSZ = 8,
  RUNTIME_ERROR_SIGFPE = 9,
  RUNTIME_ERROR_SIGABRT = 10,
  RUNTIME_ERROR_NZEC = 11,
  RUNTIME_ERROR_OTHER = 12,
  INTERNAL_ERROR = 13,
  EXEC_FORMAT_ERROR = 14,
}

export interface CodeExecutionRequest {
  sourceCode: string
  language: Language
  stdin?: string
  expectedOutput?: string
  cpuTimeLimit?: number      // seconds (default: 2)
  cpuExtraTime?: number      // seconds (default: 0.5)
  memoryLimit?: number       // KB (default: 128000)
  stackLimit?: number        // KB (default: 64000)
  maxProcessesAndThreads?: number  // (default: 60)
  enablePerProcessAndThreadTimeLimit?: boolean
  enablePerProcessAndThreadMemoryLimit?: boolean
  maxFileSize?: number       // KB (default: 1024)
}

export interface CodeExecutionResult {
  stdout: string | null
  stderr: string | null
  compile_output: string | null
  message: string | null
  status: {
    id: number
    description: string
  }
  exit_code: number | null
  exit_signal: number | null
  time: string | null         // seconds
  memory: number | null        // KB
  token?: string
  success: boolean
}

export interface BatchExecutionResult {
  submissions: CodeExecutionResult[]
}

/**
 * Judge0 API Service
 */
export class Judge0Service {
  private apiUrl: string
  private apiKey?: string
  private authToken?: string
  private authHeader: string

  constructor() {
    this.apiUrl = judge0Config.apiUrl || 'https://ce.judge0.com'
    this.apiKey = judge0Config.apiKey
    this.authToken = judge0Config.authToken
    this.authHeader = judge0Config.authHeader || 'X-Auth-Token'
  }

  /**
   * Execute code and wait for result (synchronous)
   */
  async executeCode(request: CodeExecutionRequest): Promise<CodeExecutionResult> {
    const submission = await this.createSubmission(request, true)
    return this.processSubmissionResult(submission)
  }

  /**
   * Create submission (async by default)
   */
  async createSubmission(
    request: CodeExecutionRequest,
    wait: boolean = false
  ): Promise<any> {
    const languageId = JUDGE0_LANGUAGES[request.language]
    if (!languageId) {
      throw new Error(`Unsupported language: ${request.language}`)
    }

    const payload = {
      source_code: request.sourceCode,
      language_id: languageId,
      stdin: request.stdin || '',
      expected_output: request.expectedOutput,
      cpu_time_limit: request.cpuTimeLimit || 2,
      cpu_extra_time: request.cpuExtraTime || 0.5,
      memory_limit: request.memoryLimit || 128000,
      stack_limit: request.stackLimit || 64000,
      max_processes_and_or_threads: request.maxProcessesAndThreads || 60,
      enable_per_process_and_thread_time_limit: request.enablePerProcessAndThreadTimeLimit || false,
      enable_per_process_and_thread_memory_limit: request.enablePerProcessAndThreadMemoryLimit || false,
      max_file_size: request.maxFileSize || 1024,
    }

    const url = new URL(`${this.apiUrl}/submissions`)
    if (wait) {
      url.searchParams.append('wait', 'true')
    }
    url.searchParams.append('base64_encoded', 'false')
    url.searchParams.append('fields', '*')

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Judge0 API error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  /**
   * Get submission result by token
   */
  async getSubmission(token: string): Promise<any> {
    const url = new URL(`${this.apiUrl}/submissions/${token}`)
    url.searchParams.append('base64_encoded', 'false')
    url.searchParams.append('fields', '*')

    const response = await fetch(url.toString(), {
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Judge0 API error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  /**
   * Execute multiple code submissions in batch
   */
  async executeBatch(requests: CodeExecutionRequest[]): Promise<BatchExecutionResult> {
    const submissions = await Promise.all(
      requests.map(req => this.createSubmission(req, false))
    )

    // Wait for all submissions to complete
    await this.sleep(2000) // Initial wait

    const results = await Promise.all(
      submissions.map(sub => this.waitForSubmission(sub.token))
    )

    return {
      submissions: results.map(r => this.processSubmissionResult(r))
    }
  }

  /**
   * Wait for submission to complete
   */
  private async waitForSubmission(token: string, maxWait: number = 10000): Promise<any> {
    const startTime = Date.now()

    while (Date.now() - startTime < maxWait) {
      const submission = await this.getSubmission(token)

      if (submission.status.id > SubmissionStatus.PROCESSING) {
        return submission
      }

      await this.sleep(500)
    }

    throw new Error('Submission timeout')
  }

  /**
   * Process submission result into a standardized format
   */
  private processSubmissionResult(submission: any): CodeExecutionResult {
    const success = submission.status.id === SubmissionStatus.ACCEPTED ||
                   (submission.status.id === SubmissionStatus.WRONG_ANSWER && !submission.expected_output)

    return {
      stdout: submission.stdout,
      stderr: submission.stderr,
      compile_output: submission.compile_output,
      message: submission.message,
      status: {
        id: submission.status.id,
        description: submission.status.description,
      },
      exit_code: submission.exit_code,
      exit_signal: submission.exit_signal,
      time: submission.time,
      memory: submission.memory,
      token: submission.token,
      success,
    }
  }

  /**
   * Get available languages
   */
  async getLanguages(): Promise<any[]> {
    const response = await fetch(`${this.apiUrl}/languages`, {
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error(`Judge0 API error: ${response.status}`)
    }

    return response.json()
  }

  /**
   * Get system info and statistics
   */
  async getSystemInfo(): Promise<any> {
    const response = await fetch(`${this.apiUrl}/system_info`, {
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error(`Judge0 API error: ${response.status}`)
    }

    return response.json()
  }

  /**
   * Get request headers
   */
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }

    // Add authentication if configured
    if (this.apiKey) {
      headers['X-RapidAPI-Key'] = this.apiKey
      headers['X-RapidAPI-Host'] = new URL(this.apiUrl).hostname
    } else if (this.authToken) {
      headers[this.authHeader] = this.authToken
    }

    return headers
  }

  /**
   * Sleep helper
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * Test connection to Judge0 API
   */
  async testConnection(): Promise<boolean> {
    try {
      const info = await this.getSystemInfo()
      console.log('✅ Judge0 API connected:', info)
      return true
    } catch (error) {
      console.error('❌ Judge0 API connection failed:', error)
      return false
    }
  }
}

// Export singleton instance
export const judge0Service = new Judge0Service()

// Helper function to detect language from file extension
export function detectLanguage(filename: string): Language | null {
  const ext = filename.split('.').pop()?.toLowerCase()

  const extMap: Record<string, Language> = {
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'py': 'python',
    'java': 'java',
    'cpp': 'cpp',
    'cc': 'cpp',
    'c': 'c',
    'cs': 'csharp',
    'go': 'go',
    'rs': 'rust',
    'rb': 'ruby',
    'php': 'php',
    'swift': 'swift',
    'kt': 'kotlin',
    'scala': 'scala',
    'r': 'r',
    'lua': 'lua',
    'pl': 'perl',
    'sh': 'bash',
    'sql': 'sql',
    'html': 'html',
    'css': 'css',
  }

  return ext && extMap[ext] ? extMap[ext] : null
}
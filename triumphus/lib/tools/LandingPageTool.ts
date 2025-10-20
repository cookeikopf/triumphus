/**
 * LandingPageTool - Generates complete, deployable landing pages
 * Creates real HTML/CSS/JS assets that can be immediately deployed
 */

import { Tool, ToolCategory, ToolContext, ToolResult, ValidationResult } from './ToolExecutor'
import { BusinessInsights } from '@/types/agents'

export interface LandingPageParams {
  businessInsights: BusinessInsights
  style?: LandingPageStyle
  colorScheme?: ColorScheme
  includeWaitlist?: boolean
  customDomain?: string
}

export interface LandingPageStyle {
  template: 'modern' | 'minimal' | 'bold' | 'playful' | 'professional'
  heroLayout: 'center' | 'left' | 'right' | 'split'
  ctaStyle: 'button' | 'form' | 'both'
}

export interface ColorScheme {
  primary: string
  secondary: string
  accent: string
  background: string
  text: string
}

export interface LandingPageOutput {
  html: string
  css: string
  js: string
  files: Array<{
    name: string
    content: string
    type: string
  }>
  preview: {
    url?: string
    screenshot?: string
  }
  seo: {
    title: string
    description: string
    keywords: string[]
  }
}

export class LandingPageTool implements Tool {
  id = 'landing-page-generator'
  name = 'Landing Page Generator'
  description = 'Generates complete, responsive landing pages with waitlist functionality'
  category = ToolCategory.DEVELOPMENT
  requiresApproval = false
  costEstimate = 0 // Free for MVP

  parameters = [
    {
      name: 'businessInsights',
      type: 'object' as const,
      description: 'Business information extracted from onboarding',
      required: true,
    },
    {
      name: 'style',
      type: 'object' as const,
      description: 'Visual style preferences',
      required: false,
    },
    {
      name: 'colorScheme',
      type: 'object' as const,
      description: 'Color scheme for the page',
      required: false,
    },
    {
      name: 'includeWaitlist',
      type: 'boolean' as const,
      description: 'Include email waitlist form',
      required: false,
      default: true,
    },
  ]

  /**
   * Validate parameters
   */
  validate(params: LandingPageParams): ValidationResult {
    const errors: string[] = []

    if (!params.businessInsights) {
      errors.push('Business insights are required')
    }

    if (!params.businessInsights?.businessName) {
      errors.push('Business name is required')
    }

    if (!params.businessInsights?.description) {
      errors.push('Business description is required')
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * Execute tool - generate landing page
   */
  async execute(
    params: LandingPageParams,
    context: ToolContext
  ): Promise<ToolResult> {
    try {
      console.log(`[LandingPageTool] Generating landing page for ${params.businessInsights.businessName}`)

      // Generate color scheme if not provided
      const colors = params.colorScheme || this.generateColorScheme(params.businessInsights)

      // Generate page content
      const html = this.generateHTML(params.businessInsights, params.style, colors, params.includeWaitlist)
      const css = this.generateCSS(colors, params.style)
      const js = this.generateJS(params.includeWaitlist)

      // Create file structure for deployment
      const files = [
        { name: 'index.html', content: html, type: 'text/html' },
        { name: 'styles.css', content: css, type: 'text/css' },
        { name: 'script.js', content: js, type: 'text/javascript' },
        { name: 'package.json', content: this.generatePackageJson(params.businessInsights), type: 'application/json' },
      ]

      // Generate SEO metadata
      const seo = {
        title: `${params.businessInsights.businessName} - ${params.businessInsights.tagline || 'Welcome'}`,
        description: params.businessInsights.description || '',
        keywords: this.extractKeywords(params.businessInsights),
      }

      const output: LandingPageOutput = {
        html,
        css,
        js,
        files,
        preview: {
          url: undefined, // Will be filled after deployment
        },
        seo,
      }

      return {
        success: true,
        output,
        metadata: {
          pageCount: 1,
          hasWaitlist: params.includeWaitlist,
          template: params.style?.template || 'modern',
        },
      }
    } catch (error) {
      console.error('[LandingPageTool] Error:', error)
      return {
        success: false,
        output: null,
        error: error instanceof Error ? error.message : 'Failed to generate landing page',
      }
    }
  }

  /**
   * Generate HTML structure
   */
  private generateHTML(
    insights: BusinessInsights,
    style?: LandingPageStyle,
    colors?: ColorScheme,
    includeWaitlist: boolean = true
  ): string {
    const heroLayout = style?.heroLayout || 'center'

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${insights.businessName} - ${insights.tagline || 'Welcome'}</title>
    <meta name="description" content="${insights.description}">
    <link rel="stylesheet" href="styles.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body>
    <!-- Navigation -->
    <nav class="navbar">
        <div class="container">
            <div class="nav-wrapper">
                <div class="nav-brand">
                    <h2>${insights.businessName}</h2>
                </div>
                <div class="nav-menu">
                    <a href="#features" class="nav-link">Features</a>
                    <a href="#about" class="nav-link">About</a>
                    <a href="#waitlist" class="nav-link cta-button">Join Waitlist</a>
                </div>
            </div>
        </div>
    </nav>

    <!-- Hero Section -->
    <section class="hero hero-${heroLayout}">
        <div class="container">
            <div class="hero-content">
                <h1 class="hero-title">${insights.tagline || insights.description}</h1>
                <p class="hero-subtitle">${insights.uniqueValue || insights.solution || 'Transform your business today'}</p>
                ${includeWaitlist ? `
                <div class="hero-cta">
                    <form class="waitlist-form" id="heroWaitlistForm">
                        <input type="email" placeholder="Enter your email" required>
                        <button type="submit" class="btn btn-primary">Join Waitlist</button>
                    </form>
                    <p class="form-hint">Be the first to know when we launch!</p>
                </div>
                ` : `
                <div class="hero-cta">
                    <button class="btn btn-primary btn-large">Get Started</button>
                    <button class="btn btn-secondary btn-large">Learn More</button>
                </div>
                `}
            </div>
        </div>
    </section>

    <!-- Features Section -->
    <section id="features" class="features">
        <div class="container">
            <div class="section-header">
                <h2>Why ${insights.businessName}?</h2>
                <p>${insights.competitiveAdvantage || 'Discover what makes us different'}</p>
            </div>
            <div class="features-grid">
                ${this.generateFeatures(insights)}
            </div>
        </div>
    </section>

    <!-- Problem/Solution Section -->
    <section class="problem-solution">
        <div class="container">
            <div class="two-column">
                <div class="column">
                    <h3>The Problem</h3>
                    <p>${insights.problemStatement || 'Businesses struggle with efficiency and growth'}</p>
                </div>
                <div class="column">
                    <h3>Our Solution</h3>
                    <p>${insights.solution || 'We provide the tools and insights you need to succeed'}</p>
                </div>
            </div>
        </div>
    </section>

    <!-- Target Market Section -->
    <section id="about" class="target-market">
        <div class="container">
            <div class="section-header">
                <h2>Built for ${insights.targetMarket || 'Forward-Thinking Businesses'}</h2>
                <p>Join ${insights.marketSize || 'thousands of'} businesses transforming their operations</p>
            </div>
        </div>
    </section>

    ${includeWaitlist ? `
    <!-- Waitlist Section -->
    <section id="waitlist" class="waitlist-section">
        <div class="container">
            <div class="waitlist-content">
                <h2>Be Part of the Future</h2>
                <p>Join our exclusive waitlist and get early access when we launch</p>
                <form class="waitlist-form-large" id="mainWaitlistForm">
                    <input type="email" placeholder="your@email.com" required>
                    <button type="submit" class="btn btn-primary btn-large">Join Waitlist</button>
                </form>
                <div class="waitlist-benefits">
                    <div class="benefit">✓ Early access</div>
                    <div class="benefit">✓ Founding member pricing</div>
                    <div class="benefit">✓ Exclusive updates</div>
                </div>
            </div>
        </div>
    </section>
    ` : ''}

    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-brand">
                    <h3>${insights.businessName}</h3>
                    <p>${insights.tagline || insights.description}</p>
                </div>
                <div class="footer-links">
                    <a href="#">Privacy Policy</a>
                    <a href="#">Terms of Service</a>
                    <a href="#">Contact</a>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2024 ${insights.businessName}. All rights reserved.</p>
            </div>
        </div>
    </footer>

    <script src="script.js"></script>
</body>
</html>`
  }

  /**
   * Generate CSS styles
   */
  private generateCSS(colors?: ColorScheme, style?: LandingPageStyle): string {
    const scheme = colors || {
      primary: '#4F46E5',
      secondary: '#7C3AED',
      accent: '#EC4899',
      background: '#FFFFFF',
      text: '#1F2937',
    }

    return `/* Global Styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

:root {
    --primary: ${scheme.primary};
    --secondary: ${scheme.secondary};
    --accent: ${scheme.accent};
    --background: ${scheme.background};
    --text: ${scheme.text};
    --text-light: #6B7280;
    --border: #E5E7EB;
    --shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
    --shadow-lg: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
}

body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    color: var(--text);
    background: var(--background);
    line-height: 1.6;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

/* Navigation */
.navbar {
    padding: 1.5rem 0;
    background: white;
    box-shadow: var(--shadow);
    position: sticky;
    top: 0;
    z-index: 100;
}

.nav-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.nav-brand h2 {
    color: var(--primary);
    font-size: 1.5rem;
    font-weight: 700;
}

.nav-menu {
    display: flex;
    gap: 2rem;
    align-items: center;
}

.nav-link {
    color: var(--text);
    text-decoration: none;
    font-weight: 500;
    transition: color 0.3s;
}

.nav-link:hover {
    color: var(--primary);
}

.cta-button {
    background: var(--primary);
    color: white !important;
    padding: 0.5rem 1.5rem;
    border-radius: 0.5rem;
}

/* Hero Section */
.hero {
    padding: 6rem 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.hero-content {
    text-align: center;
    max-width: 800px;
    margin: 0 auto;
}

.hero-title {
    font-size: 3.5rem;
    font-weight: 800;
    line-height: 1.2;
    margin-bottom: 1.5rem;
}

.hero-subtitle {
    font-size: 1.25rem;
    opacity: 0.9;
    margin-bottom: 3rem;
}

/* Waitlist Form */
.waitlist-form {
    display: flex;
    gap: 1rem;
    justify-content: center;
    max-width: 500px;
    margin: 0 auto;
}

.waitlist-form input {
    flex: 1;
    padding: 1rem;
    font-size: 1rem;
    border: none;
    border-radius: 0.5rem;
    background: rgba(255, 255, 255, 0.9);
}

.waitlist-form button {
    padding: 1rem 2rem;
    font-size: 1rem;
    font-weight: 600;
    border: none;
    border-radius: 0.5rem;
    background: var(--text);
    color: white;
    cursor: pointer;
    transition: transform 0.2s;
}

.waitlist-form button:hover {
    transform: translateY(-2px);
}

.form-hint {
    margin-top: 1rem;
    opacity: 0.8;
    font-size: 0.875rem;
}

/* Buttons */
.btn {
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
    font-weight: 600;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.3s;
    text-decoration: none;
    display: inline-block;
}

.btn-primary {
    background: var(--primary);
    color: white;
}

.btn-primary:hover {
    background: var(--secondary);
}

.btn-secondary {
    background: transparent;
    color: white;
    border: 2px solid white;
}

.btn-large {
    padding: 1rem 2rem;
    font-size: 1.1rem;
}

/* Features Section */
.features {
    padding: 5rem 0;
    background: #F9FAFB;
}

.section-header {
    text-align: center;
    margin-bottom: 3rem;
}

.section-header h2 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 1rem;
}

.section-header p {
    color: var(--text-light);
    font-size: 1.1rem;
}

.features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
}

.feature-card {
    background: white;
    padding: 2rem;
    border-radius: 1rem;
    box-shadow: var(--shadow);
    transition: transform 0.3s;
}

.feature-card:hover {
    transform: translateY(-5px);
    box-shadow: var(--shadow-lg);
}

.feature-icon {
    width: 50px;
    height: 50px;
    background: var(--primary);
    border-radius: 0.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.5rem;
    margin-bottom: 1rem;
}

.feature-card h3 {
    margin-bottom: 0.75rem;
}

.feature-card p {
    color: var(--text-light);
    line-height: 1.6;
}

/* Problem/Solution */
.problem-solution {
    padding: 5rem 0;
}

.two-column {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3rem;
}

.column h3 {
    font-size: 1.5rem;
    margin-bottom: 1rem;
    color: var(--primary);
}

.column p {
    color: var(--text-light);
    line-height: 1.8;
}

/* Target Market */
.target-market {
    padding: 5rem 0;
    background: #F9FAFB;
}

/* Waitlist Section */
.waitlist-section {
    padding: 5rem 0;
    background: var(--primary);
    color: white;
    text-align: center;
}

.waitlist-content h2 {
    font-size: 2.5rem;
    margin-bottom: 1rem;
}

.waitlist-form-large {
    display: flex;
    gap: 1rem;
    max-width: 500px;
    margin: 2rem auto;
}

.waitlist-form-large input {
    flex: 1;
    padding: 1rem;
    font-size: 1.1rem;
    border: none;
    border-radius: 0.5rem;
}

.waitlist-benefits {
    display: flex;
    gap: 2rem;
    justify-content: center;
    margin-top: 2rem;
}

.benefit {
    font-weight: 500;
}

/* Footer */
.footer {
    padding: 3rem 0 2rem;
    background: #111827;
    color: #D1D5DB;
}

.footer-content {
    display: flex;
    justify-content: space-between;
    margin-bottom: 2rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid #374151;
}

.footer-brand h3 {
    color: white;
    margin-bottom: 0.5rem;
}

.footer-links {
    display: flex;
    gap: 2rem;
}

.footer-links a {
    color: #D1D5DB;
    text-decoration: none;
}

.footer-links a:hover {
    color: white;
}

.footer-bottom {
    text-align: center;
    font-size: 0.875rem;
    color: #9CA3AF;
}

/* Responsive Design */
@media (max-width: 768px) {
    .hero-title {
        font-size: 2.5rem;
    }

    .waitlist-form {
        flex-direction: column;
    }

    .two-column {
        grid-template-columns: 1fr;
    }

    .nav-menu {
        display: none;
    }

    .features-grid {
        grid-template-columns: 1fr;
    }

    .waitlist-benefits {
        flex-direction: column;
        align-items: center;
    }
}
`
  }

  /**
   * Generate JavaScript functionality
   */
  private generateJS(includeWaitlist: boolean = true): string {
    if (!includeWaitlist) {
      return '// No interactive functionality required'
    }

    return `// Waitlist form handling
document.addEventListener('DOMContentLoaded', function() {
    const forms = document.querySelectorAll('.waitlist-form, .waitlist-form-large');

    forms.forEach(form => {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();

            const emailInput = form.querySelector('input[type="email"]');
            const submitButton = form.querySelector('button[type="submit"]');
            const email = emailInput.value;

            // Disable form during submission
            emailInput.disabled = true;
            submitButton.disabled = true;
            submitButton.textContent = 'Joining...';

            try {
                // Send to API endpoint
                const response = await fetch('/api/waitlist', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email }),
                });

                if (response.ok) {
                    // Success
                    submitButton.textContent = 'Success! 🎉';
                    submitButton.style.background = '#10B981';
                    emailInput.value = '';

                    // Show success message
                    setTimeout(() => {
                        submitButton.textContent = 'Join Waitlist';
                        submitButton.style.background = '';
                    }, 3000);
                } else {
                    throw new Error('Failed to join waitlist');
                }
            } catch (error) {
                // Error
                submitButton.textContent = 'Error - Try Again';
                submitButton.style.background = '#EF4444';

                setTimeout(() => {
                    submitButton.textContent = 'Join Waitlist';
                    submitButton.style.background = '';
                }, 3000);
            } finally {
                // Re-enable form
                emailInput.disabled = false;
                submitButton.disabled = false;
            }
        });
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add animation on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.feature-card, .column').forEach(el => {
        observer.observe(el);
    });
});

// Analytics tracking (placeholder)
function trackEvent(category, action, label) {
    // Implement your analytics tracking here
    console.log('Event:', { category, action, label });
}
`
  }

  /**
   * Generate package.json for deployment
   */
  private generatePackageJson(insights: BusinessInsights): string {
    return JSON.stringify({
      name: insights.businessName?.toLowerCase().replace(/\s+/g, '-') || 'landing-page',
      version: '1.0.0',
      description: insights.description || 'Landing page',
      scripts: {
        start: 'npx http-server -p 3000',
        build: 'echo "No build required"',
      },
      keywords: this.extractKeywords(insights),
      author: insights.businessName,
      license: 'MIT',
    }, null, 2)
  }

  /**
   * Generate features HTML
   */
  private generateFeatures(insights: BusinessInsights): string {
    const features = insights.mvpFeatures || [
      'Fast and Reliable',
      'Easy to Use',
      'Secure by Default',
      'Scalable Solution',
    ]

    return features.slice(0, 6).map((feature, index) => `
        <div class="feature-card">
            <div class="feature-icon">${this.getFeatureIcon(index)}</div>
            <h3>${feature}</h3>
            <p>Deliver exceptional value with our ${feature.toLowerCase()} approach to business transformation.</p>
        </div>
    `).join('')
  }

  /**
   * Get feature icon
   */
  private getFeatureIcon(index: number): string {
    const icons = ['🚀', '⚡', '🔒', '📈', '🎯', '💡']
    return icons[index % icons.length]
  }

  /**
   * Generate color scheme based on business type
   */
  private generateColorScheme(insights: BusinessInsights): ColorScheme {
    // Simple color generation based on industry
    const industry = insights.industry?.toLowerCase() || ''

    if (industry.includes('tech') || industry.includes('software')) {
      return {
        primary: '#4F46E5',
        secondary: '#7C3AED',
        accent: '#EC4899',
        background: '#FFFFFF',
        text: '#1F2937',
      }
    } else if (industry.includes('health') || industry.includes('medical')) {
      return {
        primary: '#10B981',
        secondary: '#3B82F6',
        accent: '#06B6D4',
        background: '#FFFFFF',
        text: '#1F2937',
      }
    } else if (industry.includes('finance') || industry.includes('banking')) {
      return {
        primary: '#1E40AF',
        secondary: '#312E81',
        accent: '#059669',
        background: '#FFFFFF',
        text: '#1F2937',
      }
    } else {
      // Default modern scheme
      return {
        primary: '#6366F1',
        secondary: '#8B5CF6',
        accent: '#F59E0B',
        background: '#FFFFFF',
        text: '#1F2937',
      }
    }
  }

  /**
   * Extract SEO keywords from business insights
   */
  private extractKeywords(insights: BusinessInsights): string[] {
    const keywords: string[] = []

    if (insights.businessName) keywords.push(insights.businessName)
    if (insights.industry) keywords.push(insights.industry)
    if (insights.targetMarket) keywords.push(insights.targetMarket)
    if (insights.uniqueValue) keywords.push(...insights.uniqueValue.split(' ').slice(0, 3))

    return keywords
  }
}

// Export singleton instance
export const landingPageTool = new LandingPageTool()
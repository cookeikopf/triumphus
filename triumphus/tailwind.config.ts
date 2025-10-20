import type { Config } from 'tailwindcss'

const config: Config = {
    darkMode: ['class'],
    content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['var(--font-rajdhani)', 'system-ui', 'sans-serif'],
  			heading: ['var(--font-orbitron)', 'system-ui', 'sans-serif'],
  			mono: ['var(--font-space-mono)', 'monospace'],
  		},
  		colors: {
  			app: '#0a0118',
  			surface: '#130828',
  			elev1: '#1a0f2e',
  			stroke: '#2d1b4e',
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			dim: '#A7AAB5',
  			holo1: '#FF006E',
  			holo2: '#8338EC',
  			holo3: '#3A86FF',
  			holo4: '#06FFA5',
  			holo5: '#FFBE0B',
  			'status-approved': 'hsl(var(--status-approved))',
  			'status-needs-changes': 'hsl(var(--status-needs-changes))',
  			'status-pending': 'hsl(var(--status-pending))',
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		backgroundImage: {
  			'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
  			holographic: 'linear-gradient(135deg, #FF006E 0%, #8338EC 25%, #3A86FF 50%, #06FFA5 75%, #FFBE0B 100%)',
  			aurora: 'linear-gradient(to right, #FF006E, #8338EC, #3A86FF, #06FFA5)'
  		},
  		borderRadius: {
  			xl: '16px',
  			'2xl': '24px',
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		boxShadow: {
  			soft: '0 8px 32px rgba(131, 56, 236, 0.15)',
  			glow: '0 0 20px rgba(131, 56, 236, 0.4)',
  			'glow-pink': '0 0 30px rgba(255, 0, 110, 0.5)',
  			'glow-cyan': '0 0 30px rgba(6, 255, 165, 0.5)'
  		},
  		animation: {
  			'gradient-x': 'gradient-x 15s ease infinite',
  			'gradient-y': 'gradient-y 15s ease infinite',
  			'gradient-xy': 'gradient-xy 15s ease infinite',
  			float: 'float 6s ease-in-out infinite',
  			blob: 'blob 7s infinite',
  			shimmer: 'shimmer 2s linear infinite'
  		},
  		keyframes: {
  			'gradient-y': {
  				'0%, 100%': {
  					'background-size': '400% 400%',
  					'background-position': 'center top'
  				},
  				'50%': {
  					'background-size': '200% 200%',
  					'background-position': 'center center'
  				}
  			},
  			'gradient-x': {
  				'0%, 100%': {
  					'background-size': '200% 200%',
  					'background-position': 'left center'
  				},
  				'50%': {
  					'background-size': '200% 200%',
  					'background-position': 'right center'
  				}
  			},
  			'gradient-xy': {
  				'0%, 100%': {
  					'background-size': '400% 400%',
  					'background-position': 'left center'
  				},
  				'50%': {
  					'background-size': '200% 200%',
  					'background-position': 'right center'
  				}
  			},
  			float: {
  				'0%, 100%': {
  					transform: 'translateY(0px)'
  				},
  				'50%': {
  					transform: 'translateY(-20px)'
  				}
  			},
  			blob: {
  				'0%': {
  					transform: 'translate(0px, 0px) scale(1)'
  				},
  				'33%': {
  					transform: 'translate(30px, -50px) scale(1.1)'
  				},
  				'66%': {
  					transform: 'translate(-20px, 20px) scale(0.9)'
  				},
  				'100%': {
  					transform: 'translate(0px, 0px) scale(1)'
  				}
  			},
  			shimmer: {
  				'0%': {
  					backgroundPosition: '-1000px 0'
  				},
  				'100%': {
  					backgroundPosition: '1000px 0'
  				}
  			}
  		},
  		transitionTimingFunction: {
  			smart: 'cubic-bezier(.2,.8,.2,1)'
  		},
  		transitionDuration: {
  			fast: '220ms',
  			slow: '380ms'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}
export default config

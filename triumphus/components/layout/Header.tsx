'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles, ChevronRight, ArrowLeft, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  showBack?: boolean;
  backHref?: string;
  backLabel?: string;
  showSettings?: boolean;
  className?: string;
}

export function Header({ showBack = false, backHref = '/', backLabel = 'Home', showSettings = false, className }: HeaderProps) {
  const pathname = usePathname();

  // Generate breadcrumbs from pathname
  const generateBreadcrumbs = () => {
    const paths = pathname.split('/').filter(Boolean);
    const breadcrumbs: { label: string; href: string }[] = [
      { label: 'Home', href: '/' },
    ];

    let currentPath = '';
    paths.forEach((path, index) => {
      currentPath += `/${path}`;

      // Beautify path names
      let label = path.charAt(0).toUpperCase() + path.slice(1);
      if (path === 'start') label = 'Get Started';
      if (path === 'building') label = 'Building';
      if (path.startsWith('biz_')) label = 'Project';

      // Don't add the last breadcrumb if it's a dynamic ID
      if (index < paths.length - 1 || !path.match(/^[a-z0-9_-]+$/i)) {
        breadcrumbs.push({ label, href: currentPath });
      }
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'sticky top-0 z-50 border-b border-border/40 backdrop-blur-xl bg-background/80',
        className
      )}
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left: Logo & Breadcrumbs */}
          <div className="flex items-center gap-6">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <motion.div
                className="p-1.5 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors"
                whileHover={{ rotate: 5, scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Sparkles className="w-5 h-5 text-primary" />
              </motion.div>
              <span className="font-heading font-bold text-lg tracking-tight">
                TRIUMPHUS
              </span>
            </Link>

            {/* Breadcrumbs */}
            {breadcrumbs.length > 1 && (
              <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-2">
                {breadcrumbs.map((crumb, index) => (
                  <div key={crumb.href} className="flex items-center gap-2">
                    {index > 0 && (
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    )}
                    {index === breadcrumbs.length - 1 ? (
                      <span className="text-sm font-mono text-foreground">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="text-sm font-mono text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </div>
                ))}
              </nav>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            {/* Settings Button */}
            {showSettings && (
              <Link href="/settings">
                <motion.button
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-border/60 text-sm hover:bg-secondary/50 transition-colors"
                  whileHover={{ rotate: 90, scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="Settings"
                >
                  <Settings className="w-4 h-4" />
                </motion.button>
              </Link>
            )}

            {/* Back Button */}
            {showBack && (
              <Link href={backHref}>
                <motion.button
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border/60 text-sm font-mono hover:bg-secondary/50 transition-colors"
                  whileHover={{ x: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">{backLabel}</span>
                </motion.button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}

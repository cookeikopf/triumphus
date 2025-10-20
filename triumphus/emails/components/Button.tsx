import { Link } from '@react-email/components';
import * as React from 'react';

interface ButtonProps {
  href: string;
  children: React.ReactNode;
}

export const Button = ({ href, children }: ButtonProps) => {
  return (
    <Link href={href} style={button}>
      {children}
    </Link>
  );
};

export default Button;

const button = {
  display: 'inline-block',
  backgroundColor: '#667eea',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  padding: '12px 30px',
  borderRadius: '5px',
  margin: '10px 0',
};

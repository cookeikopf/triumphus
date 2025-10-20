import { Heading, Link, Section, Text } from '@react-email/components';
import * as React from 'react';
import BaseLayout from './components/BaseLayout';
import Button from './components/Button';

interface PasswordResetEmailProps {
  firstName: string;
  resetLink: string;
}

export const PasswordResetEmail = ({
  firstName = 'there',
  resetLink = 'https://triumphus.app/reset-password?token=EXAMPLE',
}: PasswordResetEmailProps) => {
  return (
    <BaseLayout preview="Reset your Triumphus password">
      <Text style={greeting}>Hey {firstName}!</Text>

      <Text style={paragraph}>
        We received a request to reset your password for your Triumphus account.
      </Text>

      <Text style={paragraph}>
        Click the button below to create a new password. This link will expire in 1 hour for
        security reasons.
      </Text>

      <Section style={buttonContainer}>
        <Button href={resetLink}>Reset Password</Button>
      </Section>

      <Section style={warningBox}>
        <Text style={warningText}>
          <strong>Security tip:</strong> If you didn't request this password reset, please ignore
          this email. Your password will remain unchanged.
        </Text>
      </Section>

      <Text style={paragraph}>Or copy and paste this link into your browser:</Text>

      <Text style={linkText}>
        <Link href={resetLink} style={link}>
          {resetLink}
        </Link>
      </Text>

      <Text style={paragraph}>
        <strong>Need help?</strong> Reply to this email and we'll assist you.
      </Text>

      <Text style={signature}>
        Best regards,
        <br />
        The Triumphus Security Team
      </Text>
    </BaseLayout>
  );
};

export default PasswordResetEmail;

// Styles
const greeting = {
  fontSize: '20px',
  fontWeight: '600',
  marginBottom: '20px',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '16px 0',
  color: '#333333',
};

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const warningBox = {
  backgroundColor: '#fff3cd',
  border: '1px solid #ffc107',
  borderRadius: '8px',
  padding: '16px',
  margin: '24px 0',
};

const warningText = {
  fontSize: '14px',
  lineHeight: '22px',
  margin: '0',
  color: '#856404',
};

const linkText = {
  fontSize: '14px',
  lineHeight: '22px',
  margin: '8px 0',
  wordBreak: 'break-all' as const,
  color: '#666666',
};

const link = {
  color: '#667eea',
  textDecoration: 'underline',
};

const signature = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '24px 0',
  color: '#333333',
};

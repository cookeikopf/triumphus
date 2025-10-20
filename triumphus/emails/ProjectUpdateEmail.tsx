import { Heading, Link, Section, Text } from '@react-email/components';
import * as React from 'react';
import BaseLayout from './components/BaseLayout';
import Button from './components/Button';

interface ProjectUpdateEmailProps {
  firstName: string;
  projectName: string;
  updateType: 'completed' | 'progress' | 'error';
  message: string;
  projectLink: string;
}

export const ProjectUpdateEmail = ({
  firstName = 'there',
  projectName = 'Your Project',
  updateType = 'progress',
  message = 'Your project is being built...',
  projectLink = 'https://triumphus.app/building/123',
}: ProjectUpdateEmailProps) => {
  const getStatusEmoji = () => {
    switch (updateType) {
      case 'completed':
        return '✅';
      case 'error':
        return '⚠️';
      default:
        return '🔨';
    }
  };

  const getStatusTitle = () => {
    switch (updateType) {
      case 'completed':
        return 'Your project is ready!';
      case 'error':
        return 'Action needed on your project';
      default:
        return 'Progress update on your project';
    }
  };

  return (
    <BaseLayout preview={`${getStatusEmoji()} ${getStatusTitle()}`}>
      <Text style={greeting}>Hey {firstName}!</Text>

      <Section style={statusBox}>
        <Text style={statusEmoji}>{getStatusEmoji()}</Text>
        <Heading as="h2" style={statusHeading}>
          {getStatusTitle()}
        </Heading>
        <Text style={projectNameText}>Project: {projectName}</Text>
      </Section>

      <Text style={paragraph}>{message}</Text>

      {updateType === 'completed' && (
        <>
          <Text style={paragraph}>
            <strong>What's next:</strong>
          </Text>
          <ul style={list}>
            <li style={listItem}>Review your generated assets</li>
            <li style={listItem}>Download your code and documents</li>
            <li style={listItem}>Start implementing your business</li>
          </ul>
        </>
      )}

      {updateType === 'error' && (
        <Section style={warningBox}>
          <Text style={warningText}>
            <strong>What you can do:</strong>
            <br />
            1. Review the error details in your dashboard
            <br />
            2. Contact support if you need help
            <br />
            3. Retry the operation
          </Text>
        </Section>
      )}

      <Section style={buttonContainer}>
        <Button href={projectLink}>View Project</Button>
      </Section>

      <Text style={paragraph}>
        <strong>Need help?</strong> Reply to this email or use the chat widget on our site.
      </Text>

      <Text style={signature}>
        Keep building! 💪
        <br />
        The Triumphus Team
      </Text>
    </BaseLayout>
  );
};

export default ProjectUpdateEmail;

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

const statusBox = {
  backgroundColor: '#f7f9fc',
  border: '2px solid #667eea',
  borderRadius: '12px',
  padding: '32px 20px',
  textAlign: 'center' as const,
  margin: '24px 0',
};

const statusEmoji = {
  fontSize: '48px',
  margin: '0 0 16px',
};

const statusHeading = {
  fontSize: '24px',
  fontWeight: '600',
  margin: '0 0 12px',
  color: '#333333',
};

const projectNameText = {
  fontSize: '16px',
  fontWeight: '600',
  margin: '0',
  color: '#667eea',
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

const list = {
  paddingLeft: '20px',
  margin: '16px 0',
};

const listItem = {
  fontSize: '16px',
  lineHeight: '28px',
  color: '#333333',
};

const signature = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '24px 0',
  color: '#333333',
};

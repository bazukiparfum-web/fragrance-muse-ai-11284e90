import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props { code?: string }

const main = { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', color: '#1a1a1a' }
const container = { maxWidth: 560, margin: '0 auto', padding: '28px 24px' }
const h1 = { fontSize: 22, lineHeight: '30px', margin: '8px 0 6px', color: '#0D0C0A' }
const muted = { fontSize: 13, color: '#6b6258', margin: '4px 0' }
const codeStyle = { fontSize: 32, letterSpacing: '8px', fontWeight: 700, color: '#0D0C0A', margin: '18px 0' }

// Carries nothing but the code: no visitor-written text can appear in it.
const Email = ({ code = '' }: Props) => (
  <Html lang="en">
    <Head />
    <Preview>Your Bazuki confirmation code</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Confirm your email</Heading>
        <Text style={muted}>Enter this code on the Bazuki quiz results page to receive your fragrance formula.</Text>
        <Text style={codeStyle}>{code}</Text>
        <Text style={muted}>The code expires in 15 minutes. If you did not ask for it, ignore this email and nothing more will be sent.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Your Bazuki confirmation code',
  displayName: 'Quiz email confirmation code',
  previewData: { code: '482913' },
} satisfies TemplateEntry

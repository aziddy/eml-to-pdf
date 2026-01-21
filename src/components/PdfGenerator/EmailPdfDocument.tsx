import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import Html from 'react-pdf-html';
import DOMPurify from 'dompurify';
import type { ParsedEmail } from '../../types/email';

// Stylesheet for react-pdf-html to use Helvetica for all elements
const htmlStylesheet = {
  '*': {
    fontFamily: 'Helvetica',
  },
  p: {
    margin: 0,
    marginBottom: 8,
    fontFamily: 'Helvetica',
  },
  div: {
    fontFamily: 'Helvetica',
  },
  span: {
    fontFamily: 'Helvetica',
  },
  b: {
    fontFamily: 'Helvetica-Bold',
  },
  strong: {
    fontFamily: 'Helvetica-Bold',
  },
  i: {
    fontFamily: 'Helvetica-Oblique',
  },
  em: {
    fontFamily: 'Helvetica-Oblique',
  },
  h1: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 18,
    marginBottom: 10,
  },
  h2: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 16,
    marginBottom: 8,
  },
  h3: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 14,
    marginBottom: 6,
  },
  a: {
    color: '#0066cc',
    textDecoration: 'underline',
  },
  table: {
    width: '100%',
  },
  td: {
    padding: 4,
    fontFamily: 'Helvetica',
  },
  th: {
    padding: 4,
    fontFamily: 'Helvetica-Bold',
  },
  img: {
    maxWidth: '100%',
    height: 'auto',
    objectFit: 'contain',
  },
};

// Function to strip font-family from inline styles
function stripFontFamily(html: string): string {
  return html.replace(/font-family\s*:\s*[^;"}]+[;"]?/gi, '');
}

// Function to strip fixed widths from HTML to prevent overflow
function stripFixedWidths(html: string): string {
  return html
    .replace(/\s+width=["']\d+["']/gi, '')  // Remove width="600" attributes
    .replace(/width\s*:\s*\d+px/gi, 'width: 100%');  // Convert width: 600px to 100%
}

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 10,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#cccccc',
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  headerLabel: {
    fontFamily: 'Helvetica-Bold',
    width: 50,
    color: '#666666',
  },
  headerValue: {
    flex: 1,
    color: '#333333',
  },
  subject: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    marginTop: 10,
    color: '#111111',
  },
  body: {
    marginTop: 15,
    maxWidth: '100%',
  },
  plainText: {
    fontSize: 10,
    lineHeight: 1.4,
    color: '#333333',
  },
  attachmentsSection: {
    marginTop: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#cccccc',
  },
  attachmentsTitle: {
    fontFamily: 'Helvetica-Bold',
    marginBottom: 8,
    color: '#666666',
  },
  attachmentItem: {
    fontSize: 9,
    color: '#666666',
    marginBottom: 2,
  },
});

function formatEmailAddress(addr: { name: string; address: string } | null): string {
  if (!addr) return 'Unknown';
  return addr.name ? `${addr.name} <${addr.address}>` : addr.address;
}

function formatEmailAddresses(addrs: Array<{ name: string; address: string }>): string {
  return addrs.map(formatEmailAddress).join(', ');
}

function formatDate(dateString: string): string {
  if (!dateString) return 'Unknown';
  try {
    return new Date(dateString).toLocaleString();
  } catch {
    return dateString;
  }
}

function getContentSize(content: ArrayBuffer | string): number {
  if (typeof content === 'string') {
    return content.length;
  }
  return content.byteLength;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface EmailPdfDocumentProps {
  email: ParsedEmail;
  processedHtml: string | null;
}

export function EmailPdfDocument({ email, processedHtml }: EmailPdfDocumentProps) {
  const nonInlineAttachments = email.attachments.filter(
    (att) => att.disposition === 'attachment' || (!att.contentId && !att.related)
  );

  const sanitizedHtml = processedHtml
    ? stripFixedWidths(
        stripFontFamily(
          DOMPurify.sanitize(processedHtml, {
            ALLOWED_TAGS: [
              'p', 'br', 'b', 'i', 'u', 'strong', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
              'ul', 'ol', 'li', 'a', 'img', 'table', 'tr', 'td', 'th', 'thead', 'tbody',
              'div', 'span', 'pre', 'hr',
            ],
            ALLOWED_ATTR: ['href', 'src', 'alt', 'style', 'width', 'height'],
          })
        )
      )
    : null;

  return (
    <Document>
      <Page size={[600, 10000]} style={styles.page}>
        {/* Email Header Section */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Text style={styles.headerLabel}>From:</Text>
            <Text style={styles.headerValue}>{formatEmailAddress(email.from)}</Text>
          </View>
          <View style={styles.headerRow}>
            <Text style={styles.headerLabel}>To:</Text>
            <Text style={styles.headerValue}>{formatEmailAddresses(email.to)}</Text>
          </View>
          {email.cc.length > 0 && (
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>CC:</Text>
              <Text style={styles.headerValue}>{formatEmailAddresses(email.cc)}</Text>
            </View>
          )}
          <View style={styles.headerRow}>
            <Text style={styles.headerLabel}>Date:</Text>
            <Text style={styles.headerValue}>{formatDate(email.date)}</Text>
          </View>
          <Text style={styles.subject}>{email.subject}</Text>
        </View>

        {/* Email Body Section */}
        <View style={styles.body}>
          {sanitizedHtml ? (
            <Html stylesheet={htmlStylesheet} style={{ fontSize: 10 }}>{sanitizedHtml}</Html>
          ) : email.text ? (
            <Text style={styles.plainText}>{email.text}</Text>
          ) : (
            <Text style={styles.plainText}>(No content)</Text>
          )}
        </View>

        {/* Attachments Section */}
        {nonInlineAttachments.length > 0 && (
          <View style={styles.attachmentsSection}>
            <Text style={styles.attachmentsTitle}>
              Attachments ({nonInlineAttachments.length})
            </Text>
            {nonInlineAttachments.map((att, index) => (
              <Text key={index} style={styles.attachmentItem}>
                • {att.filename} ({formatFileSize(getContentSize(att.content))})
              </Text>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}

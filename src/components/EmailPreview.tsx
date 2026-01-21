import DOMPurify from 'dompurify';
import type { ParsedEmail } from '../types/email';

interface EmailPreviewProps {
  email: ParsedEmail;
  processedHtml: string | null;
}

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

export function EmailPreview({ email, processedHtml }: EmailPreviewProps) {
  const nonInlineAttachments = email.attachments.filter(
    (att) => att.disposition === 'attachment' || (!att.contentId && !att.related)
  );

  const sanitizedHtml = processedHtml
    ? DOMPurify.sanitize(processedHtml, {
        ALLOWED_TAGS: [
          'p', 'br', 'b', 'i', 'u', 'strong', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
          'ul', 'ol', 'li', 'a', 'img', 'table', 'tr', 'td', 'th', 'thead', 'tbody',
          'div', 'span', 'pre', 'hr', 'blockquote', 'font', 'center',
        ],
        ALLOWED_ATTR: ['href', 'src', 'alt', 'style', 'class', 'width', 'height', 'color', 'face', 'size', 'align', 'valign', 'bgcolor', 'border', 'cellpadding', 'cellspacing'],
      })
    : null;

  return (
    <div className="border rounded-lg overflow-hidden bg-white">
      {/* Email Header */}
      <div className="bg-gray-50 border-b p-4 space-y-2">
        <div className="flex">
          <span className="font-semibold w-16 text-gray-600">From:</span>
          <span className="text-gray-800">{formatEmailAddress(email.from)}</span>
        </div>
        <div className="flex">
          <span className="font-semibold w-16 text-gray-600">To:</span>
          <span className="text-gray-800">{formatEmailAddresses(email.to)}</span>
        </div>
        {email.cc.length > 0 && (
          <div className="flex">
            <span className="font-semibold w-16 text-gray-600">CC:</span>
            <span className="text-gray-800">{formatEmailAddresses(email.cc)}</span>
          </div>
        )}
        <div className="flex">
          <span className="font-semibold w-16 text-gray-600">Date:</span>
          <span className="text-gray-800">{formatDate(email.date)}</span>
        </div>
        <div className="pt-2 border-t mt-2">
          <h2 className="text-xl font-semibold text-gray-900">{email.subject}</h2>
        </div>
      </div>

      {/* Email Body */}
      <div className="p-4">
        {sanitizedHtml ? (
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
          />
        ) : (
          <p className="text-gray-500 italic">(No content)</p>
        )}
      </div>

      {/* Attachments */}
      {nonInlineAttachments.length > 0 && (
        <div className="border-t bg-gray-50 p-4">
          <h3 className="font-semibold text-gray-700 mb-2">
            Attachments ({nonInlineAttachments.length})
          </h3>
          <ul className="space-y-1">
            {nonInlineAttachments.map((att, index) => (
              <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                  />
                </svg>
                <span>{att.filename}</span>
                <span className="text-gray-400">({formatFileSize(getContentSize(att.content))})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

import type { EmailAttachment } from '../types/email';

function contentToBase64(content: ArrayBuffer | string): string {
  if (typeof content === 'string') {
    // Content is already a string (possibly base64 or text)
    // Try to detect if it's already base64
    try {
      atob(content);
      return content; // Already base64
    } catch {
      // Not base64, encode it
      return btoa(content);
    }
  }
  // Content is ArrayBuffer
  const bytes = new Uint8Array(content);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function resolveCidReferences(
  html: string,
  attachments: EmailAttachment[]
): string {
  // Build a map of contentId -> base64 data URL
  const cidMap = new Map<string, string>();

  for (const attachment of attachments) {
    if (attachment.contentId && (attachment.related || attachment.disposition === 'inline')) {
      const base64 = contentToBase64(attachment.content);
      const dataUrl = `data:${attachment.mimeType};base64,${base64}`;

      // Content-ID may be wrapped in angle brackets: <image001.png>
      const cid = attachment.contentId.replace(/^<|>$/g, '');
      cidMap.set(cid, dataUrl);
    }
  }

  // Replace all cid: references in HTML (case-insensitive)
  return html.replace(/src=["']cid:([^"']+)["']/gi, (match, cid) => {
    const dataUrl = cidMap.get(cid);
    return dataUrl ? `src="${dataUrl}"` : match;
  });
}

export function textToHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');
}

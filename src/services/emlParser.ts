import PostalMime from 'postal-mime';
import type { ParsedEmail, EmailAddress, EmailAttachment } from '../types/email';

export async function parseEmlFile(file: File): Promise<ParsedEmail> {
  const email = await PostalMime.parse(file);

  const mapAddress = (addr: { name?: string; address?: string } | undefined): EmailAddress | null => {
    if (!addr || !addr.address) return null;
    return {
      name: addr.name || '',
      address: addr.address,
    };
  };

  const mapAddresses = (addrs: Array<{ name?: string; address?: string }> | undefined): EmailAddress[] => {
    if (!addrs) return [];
    return addrs
      .filter((addr) => addr.address)
      .map((addr) => ({
        name: addr.name || '',
        address: addr.address!,
      }));
  };

  const mapAttachments = (attachments: typeof email.attachments): EmailAttachment[] => {
    if (!attachments) return [];
    return attachments.map((att) => ({
      filename: att.filename || 'unnamed',
      mimeType: att.mimeType || 'application/octet-stream',
      content: att.content,
      contentId: att.contentId,
      disposition: att.disposition as 'attachment' | 'inline' | null,
      related: att.related || false,
    }));
  };

  return {
    from: mapAddress(email.from),
    to: mapAddresses(email.to),
    cc: mapAddresses(email.cc),
    subject: email.subject || '(No Subject)',
    date: email.date || '',
    html: email.html || null,
    text: email.text || null,
    attachments: mapAttachments(email.attachments),
  };
}

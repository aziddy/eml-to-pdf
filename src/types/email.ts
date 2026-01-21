export interface EmailAddress {
  name: string;
  address: string;
}

export interface EmailAttachment {
  filename: string;
  mimeType: string;
  content: ArrayBuffer | string;
  contentId?: string;
  disposition: 'attachment' | 'inline' | null;
  related: boolean;
}

export interface ParsedEmail {
  from: EmailAddress | null;
  to: EmailAddress[];
  cc: EmailAddress[];
  subject: string;
  date: string;
  html: string | null;
  text: string | null;
  attachments: EmailAttachment[];
}

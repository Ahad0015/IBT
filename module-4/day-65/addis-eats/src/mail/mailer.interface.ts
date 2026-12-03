export const MAILER = Symbol('MAILER');

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * The application depends on this interface, not on a concrete mail vendor.
 * Implementations must reject when delivery fails.
 */
export interface MailerService {
  send(message: MailMessage): Promise<void>;
}

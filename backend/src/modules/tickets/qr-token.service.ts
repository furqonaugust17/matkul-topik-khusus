import { Injectable, Logger } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import * as QRCode from 'qrcode';

export interface QrTokenPayload {
  ticketId: string;
  eventId: string;
  ticketTypeId: string;
  type: string;
}

@Injectable()
export class QrTokenService {
  private readonly logger = new Logger(QrTokenService.name);
  private readonly secret =
    process.env.QR_SECRET || 'default-qr-secret-for-dev';

  /**
   * Signs a token that contains ticket information.
   * This token will be embedded into the QR code.
   */
  signTicketToken(
    ticketId: string,
    eventId: string,
    ticketTypeId: string,
  ): string {
    return jwt.sign(
      { ticketId, eventId, ticketTypeId, type: 'ticket' },
      this.secret,
      { expiresIn: '365d' },
    );
  }

  /**
   * Verifies and decodes a QR token.
   * Returns null if invalid or expired.
   */
  verifyTicketToken(token: string): QrTokenPayload | null {
    try {
      return jwt.verify(token, this.secret) as QrTokenPayload;
    } catch (error) {
      this.logger.warn(
        `Failed to verify QR token: ${(error as Error).message}`,
      );
      return null;
    }
  }

  /**
   * Generates a PNG Buffer of the QR code from the given token.
   */
  async generateQrCodeImage(qrToken: string): Promise<Buffer> {
    try {
      const buffer = await QRCode.toBuffer(qrToken, {
        type: 'png',
        errorCorrectionLevel: 'M',
        margin: 2,
        width: 300,
      });
      return buffer;
    } catch (error) {
      this.logger.error(
        `Error generating QR code image: ${(error as Error).message}`,
      );
      throw new Error('Failed to generate QR code image');
    }
  }
}

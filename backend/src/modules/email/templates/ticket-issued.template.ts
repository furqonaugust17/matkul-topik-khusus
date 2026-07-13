export const ticketIssuedTemplate = (data: any) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; line-height: 1.6; color: #333; }
    .container { padding: 20px; max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px; }
    .header { text-align: center; border-bottom: 1px solid #ddd; padding-bottom: 10px; margin-bottom: 20px; }
    .footer { font-size: 0.8em; text-align: center; color: #777; margin-top: 20px; }
    .btn { display: inline-block; padding: 10px 20px; background-color: #28a745; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 15px; font-weight: bold; }
    .btn:hover { background-color: #218838; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Tiket Anda untuk ${data.eventTitle}</h2>
    </div>
    <p>Halo ${data.name || 'Pelanggan'},</p>
    <p>Pembayaran Anda telah berhasil. Tiket Anda siap digunakan.</p>
    <p>Silakan login ke aplikasi untuk melihat QR Code tiket Anda.</p>
    <p><strong>Order ID:</strong> ${data.orderId}</p>
    <p style="text-align: center; margin: 30px 0;">
      <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/my-tickets" class="btn">Lihat QR Code Tiket</a>
    </p>
    <p>Sampai jumpa di acara!</p>
    <div class="footer">
      <p>&copy; 2026 EventHub. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

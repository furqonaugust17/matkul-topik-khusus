export const orderConfirmationTemplate = (data: any) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; line-height: 1.6; color: #333; }
    .container { padding: 20px; max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px; }
    .header { text-align: center; border-bottom: 1px solid #ddd; padding-bottom: 10px; margin-bottom: 20px; }
    .footer { font-size: 0.8em; text-align: center; color: #777; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Konfirmasi Pesanan</h2>
    </div>
    <p>Halo ${data.name || 'Pelanggan'},</p>
    <p>Terima kasih atas pesanan Anda. Berikut adalah detail pesanan Anda:</p>
    <p><strong>Order ID:</strong> ${data.orderId}</p>
    <p><strong>Total Harga:</strong> Rp ${data.totalAmount}</p>
    <p>Segera lakukan pembayaran sebelum waktu habis. Jika Anda sudah membayar, abaikan pesan ini.</p>
    <div class="footer">
      <p>&copy; 2026 EventHub. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

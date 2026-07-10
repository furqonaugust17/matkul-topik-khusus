export const emailVerificationTemplate = (data: any) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; line-height: 1.6; color: #333; }
    .container { padding: 20px; max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px; }
    .header { text-align: center; border-bottom: 1px solid #ddd; padding-bottom: 10px; margin-bottom: 20px; }
    .btn { display: inline-block; padding: 10px 20px; color: #fff; background-color: #007bff; text-decoration: none; border-radius: 5px; margin-top: 10px; }
    .footer { font-size: 0.8em; text-align: center; color: #777; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Verifikasi Email EventHub</h2>
    </div>
    <p>Halo ${data.name || 'Pengguna'},</p>
    <p>Terima kasih telah mendaftar di EventHub. Silakan verifikasi alamat email Anda dengan mengklik tombol di bawah ini:</p>
    <div style="text-align: center;">
      <a href="${data.verificationUrl}" class="btn">Verifikasi Email Saya</a>
    </div>
    <p>Jika Anda tidak merasa mendaftar di EventHub, Anda bisa mengabaikan email ini.</p>
    <div class="footer">
      <p>&copy; 2026 EventHub. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

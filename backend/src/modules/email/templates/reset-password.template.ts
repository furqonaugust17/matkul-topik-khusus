export const resetPasswordTemplate = (data: any) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; line-height: 1.6; color: #333; }
    .container { padding: 20px; max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px; }
    .header { text-align: center; border-bottom: 1px solid #ddd; padding-bottom: 10px; margin-bottom: 20px; }
    .btn { display: inline-block; padding: 10px 20px; color: #fff; background-color: #dc3545; text-decoration: none; border-radius: 5px; margin-top: 10px; }
    .footer { font-size: 0.8em; text-align: center; color: #777; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Reset Password EventHub</h2>
    </div>
    <p>Halo ${data.name || 'Pengguna'},</p>
    <p>Kami menerima permintaan untuk mereset password akun EventHub Anda.</p>
    <p>Klik tombol di bawah ini untuk mereset password Anda. Link ini hanya berlaku selama 1 jam.</p>
    <div style="text-align: center;">
      <a href="${data.resetUrl}" class="btn">Reset Password</a>
    </div>
    <p>Jika Anda tidak merasa meminta reset password, Anda bisa mengabaikan email ini dengan aman.</p>
    <div class="footer">
      <p>&copy; 2026 EventHub. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

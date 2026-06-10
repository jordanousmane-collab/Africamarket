const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });
};

const emailTemplates = {
  orderConfirmation: (order, buyer) => ({
    subject: `Commande ${order.order_number} confirmée — AfricaMarket`,
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto">
      <div style="background:#059669;padding:24px;text-align:center;border-radius:12px 12px 0 0">
        <h1 style="color:#fff;margin:0">🌍 AfricaMarket</h1>
      </div>
      <div style="padding:24px;background:#fff;border:1px solid #E2E8F0">
        <h2>Bonjour ${buyer.name},</h2>
        <p>Votre commande <strong>${order.order_number}</strong> a été confirmée !</p>
        <p><strong>Total :</strong> ${new Intl.NumberFormat('fr-SN').format(order.total)} FCFA</p>
        <p><strong>Livraison :</strong> ${order.delivery_address}, ${order.delivery_city}</p>
        <p>Merci de faire confiance à AfricaMarket !</p>
      </div>
    </div>`,
  }),
  welcome: (user) => ({
    subject: 'Bienvenue sur AfricaMarket ! 🌍',
    html: `<div style="font-family:sans-serif;padding:24px">
      <h1 style="color:#059669">Bienvenue, ${user.name} !</h1>
      <p>Votre compte AfricaMarket a été créé avec succès.</p>
    </div>`,
  }),
};

module.exports = { sendEmail, emailTemplates };
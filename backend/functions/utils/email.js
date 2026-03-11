const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT ?? '587'),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

/**
 * Send an email.
 * @param {string} to      - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html    - HTML body
 */
exports.sendEmail = async (to, subject, html) => {
    return transporter.sendMail({
        from: `"Astrax Health" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
    });
};

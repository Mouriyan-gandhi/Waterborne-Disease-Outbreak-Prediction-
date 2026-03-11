const twilio = require('twilio');

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

/**
 * Send an SMS message.
 * @param {string} to   - E.164 phone number, e.g. +919876543210
 * @param {string} body - Message text
 */
exports.sendSMS = async (to, body) => {
    return client.messages.create({
        from: process.env.TWILIO_PHONE_NUMBER,
        to,
        body,
    });
};

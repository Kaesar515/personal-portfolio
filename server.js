// Local Express entry point for the same contact workflow as the serverless endpoint.
import express from 'express';
import cors from 'cors';
import { Resend } from 'resend';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'node:url';
import { validateContactInput } from './src/lib/contact-validation.js';

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env.development.local') });

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

export const app = express();
app.use(cors());
app.use(express.json());
app.post('/api/send-message', async (req, res) => {
  const input = validateContactInput(req.body);
  if (!input) {
    return res.status(400).json({ success: false, code: 'INVALID_INPUT', message: 'Invalid contact fields or CAPTCHA token.' });
  }
  const { user_name, user_email, subject, message, hCaptchaToken } = input;
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.TO_EMAIL_ADDRESS;
  const fromEmail = process.env.FROM_EMAIL_ADDRESS || 'contact@aliajib.com';
  const captchaSecret = process.env.HCAPTCHA_SECRET_KEY;
  if (!apiKey || !toEmail || !captchaSecret) {
    return res.status(503).json({ success: false, code: 'SERVICE_UNAVAILABLE', message: 'Contact service is unavailable.' });
  }

  try {
    const verification = await fetch('https://api.hcaptcha.com/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ response: hCaptchaToken, secret: captchaSecret }).toString(),
    });
    if (!verification.ok) throw new Error('CAPTCHA service unavailable');
    const result = await verification.json();
    if (!result.success) {
      return res.status(400).json({ success: false, code: 'CAPTCHA_FAILED', message: 'CAPTCHA verification failed.' });
    }
  } catch {
    return res.status(503).json({ success: false, code: 'CAPTCHA_UNAVAILABLE', message: 'CAPTCHA service is unavailable.' });
  }

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: `Ali Ajib Portfolio <${fromEmail}>`,
      to: [toEmail],
      subject: `from your portfolio: ${subject}`,
      replyTo: user_email,
      html: `<h1>Portfolio Contact Message</h1><p><strong>Name:</strong> ${escapeHtml(user_name)}</p><p><strong>Email:</strong> ${escapeHtml(user_email)}</p><p><strong>Subject:</strong> ${escapeHtml(subject)}</p><hr><p><strong>Message:</strong></p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    });
    if (result.error) throw new Error('Email provider rejected message');
    return res.status(200).json({ success: true });
  } catch {
    return res.status(502).json({ success: false, code: 'EMAIL_UNAVAILABLE', message: 'Message could not be sent.' });
  }
});

// A malformed JSON body also receives a controlled client error.
app.use((error, _req, res, next) => {
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    return res.status(400).json({ success: false, code: 'INVALID_INPUT', message: 'Invalid contact body.' });
  }
  next(error);
});

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`Backend server listening on http://localhost:${port}`));
}

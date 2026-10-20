/**
 * Created by Ali Ajib - https://aliajib.com
 * Licensed under PolyForm Noncommercial License 1.0.0. See LICENSE.
 */

import { Resend } from 'resend';
import { validateContactInput } from '../src/lib/contact-validation.js';

// Visitor text is inserted into HTML email, so escape before formatting line breaks.
function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

export async function handleContactSubmission(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed.' });
  }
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
      signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({ response: hCaptchaToken, secret: captchaSecret }).toString(),
    });
    if (!verification.ok) throw new Error('CAPTCHA service unavailable');
    const result = await verification.json();
    if (result.success !== true) {
      return res.status(400).json({ success: false, code: 'CAPTCHA_FAILED', message: 'CAPTCHA verification failed.' });
    }
  } catch {
    return res.status(503).json({ success: false, code: 'CAPTCHA_UNAVAILABLE', message: 'CAPTCHA service is unavailable.' });
  }

  try {
    const resend = new Resend(apiKey);
    // Bound provider calls so a stalled network request cannot occupy the handler indefinitely.
    const result = await resend.emails.send({
      from: `Ali Ajib Portfolio <${fromEmail}>`,
      to: [toEmail],
      subject: `from your portfolio: ${subject}`,
      replyTo: user_email,
      html: `<h1>Portfolio Contact Message</h1><p><strong>Name:</strong> ${escapeHtml(user_name)}</p><p><strong>Email:</strong> ${escapeHtml(user_email)}</p><p><strong>Subject:</strong> ${escapeHtml(subject)}</p><hr><p><strong>Message:</strong></p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    }, { signal: AbortSignal.timeout(10000) });
    if (result.error) throw new Error('Email provider rejected message');
    return res.status(200).json({ success: true });
  } catch {
    return res.status(502).json({ success: false, code: 'EMAIL_UNAVAILABLE', message: 'Message could not be sent.' });
  }
}

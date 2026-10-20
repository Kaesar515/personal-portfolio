// Local Express entry point for the same contact workflow as the serverless endpoint.
import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'node:url';
import { handleContactSubmission } from './server/contact-handler.js';

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env.development.local') });

export const app = express();
app.use(express.json());
app.post('/api/send-message', handleContactSubmission);

// A malformed JSON body also receives a controlled client error.
app.use((error, _req, res, next) => {
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    return res.status(400).json({ success: false, code: 'INVALID_INPUT', message: 'Invalid contact body.' });
  }
  next(error);
});

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3001;
  // Development traffic reaches this API through Vite; keep it off LAN interfaces.
  app.listen(port, '127.0.0.1', () => console.log(`Backend server listening on http://127.0.0.1:${port}`));
}

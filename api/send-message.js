/**
 * Created by Ali Ajib - https://aliajib.com
 * Licensed under PolyForm Noncommercial License 1.0.0. See LICENSE.
 */

import dotenv from 'dotenv';
import path from 'path';
import { handleContactSubmission } from '../server/contact-handler.js';

const envPath = process.env.NODE_ENV === 'production'
  ? path.resolve(process.cwd(), '.env.production.local')
  : path.resolve(process.cwd(), '.env.development.local');
dotenv.config({ path: envPath });

export default handleContactSubmission;

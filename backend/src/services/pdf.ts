import puppeteer from 'puppeteer-core';
import { redis } from '../redis';
import crypto from 'crypto';

const CACHE_TTL = 3600;

export async function htmlToPdf(html: string): Promise<Buffer> {
  const launchOpts: Parameters<typeof puppeteer.launch>[0] = {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  };
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    launchOpts.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  const browser = await puppeteer.launch(launchOpts);
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' },
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

export function fillTemplate(html: string, data: Record<string, string>): string {
  let out = html;
  for (const [key, value] of Object.entries(data)) {
    const re = new RegExp(`\\{\\{\\s*${escapeRe(key)}\\s*\\}\\}`, 'g');
    out = out.replace(re, (value ?? '').toString());
  }
  return out;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function fillAndPdf(html: string, data: Record<string, string>): Promise<Buffer> {
  const filled = fillTemplate(html, data);
  const key = 'pdf:' + crypto.createHash('sha256').update(filled).digest('hex');
  const cached = await redis.get(key);
  if (cached) return Buffer.from(cached, 'base64');
  const pdf = await htmlToPdf(filled);
  await redis.setex(key, CACHE_TTL, pdf.toString('base64'));
  return pdf;
}

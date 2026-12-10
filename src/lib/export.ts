import type { BriefSections } from './types';

export function briefToText(name: string, category: string, sections: BriefSections): string {
  const lines = [
    `PROJECT BRIEF: ${name}`,
    `Category: ${category}`,
    '',
  ];
  for (const [title, body] of Object.entries(sections)) {
    lines.push(title.toUpperCase());
    lines.push(body ?? 'Not Provided');
    lines.push('');
  }
  lines.push('Generated with BriefReady');
  return lines.join('\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Opens a clean print view of the brief; the browser's print dialog saves it as PDF.
export function downloadBriefPdf(name: string, category: string, sections: BriefSections): void {
  const body = Object.entries(sections)
    .map(
      ([title, content]) => `
        <h2>${escapeHtml(title)}</h2>
        ${escapeHtml(content ?? 'Not Provided')
          .split('\n')
          .map((line) => (line.trim() ? `<p>${line}</p>` : '<p class="sp"></p>'))
          .join('')}`,
    )
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(name)} — Project Brief</title>
<style>
  body { font-family: Georgia, 'Times New Roman', serif; color: #16273c; margin: 48px auto; max-width: 720px; line-height: 1.6; }
  h1 { font-size: 26px; margin: 0 0 4px; }
  .meta { color: #5f88b8; font-size: 13px; margin-bottom: 32px; text-transform: uppercase; letter-spacing: 0.08em; }
  h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid #dce6f2; padding-bottom: 6px; margin: 28px 0 10px; color: #264369; }
  p { margin: 0 0 8px; font-size: 14px; }
  .sp { height: 8px; }
  .footer { margin-top: 40px; font-size: 11px; color: #8fadcf; text-align: center; }
  @media print { body { margin: 24px; } }
</style>
</head>
<body>
  <h1>${escapeHtml(name)}</h1>
  <div class="meta">Project Brief · ${escapeHtml(category)}</div>
  ${body}
  <div class="footer">Generated with BriefReady</div>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  win.print();
}

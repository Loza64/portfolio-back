export interface MailContent {
  subject: string;
  html: string;
  text: string;
}

interface Button {
  label: string;
  url: string;
}

const FONT = 'Verdana, Geneva, Tahoma, sans-serif';
const MONO = "Consolas, Menlo, 'Courier New', monospace";

export const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const link = (label: string, url: string): string =>
  `<a href="${escapeHtml(url)}" style="color:#0969da;">${escapeHtml(label)}</a>`;

const button = ({ label, url }: Button, primary: boolean): string => {
  const colors = primary
    ? { background: '#1a7f37', text: '#ffffff', border: '#1a7f37' }
    : { background: '#ffffff', text: '#0d1117', border: '#afb8c1' };
  return `<td class="stack" width="50%" style="padding:0 6px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td align="center" bgcolor="${colors.background}" style="background:${colors.background};border:1px solid ${colors.border};border-radius:6px;">
        <a href="${escapeHtml(url)}" target="_blank" style="display:block;padding:14px 10px;font-family:${FONT};font-size:14px;line-height:20px;font-weight:bold;color:${colors.text};text-decoration:none;">${escapeHtml(label)}</a>
      </td>
    </tr></table>
  </td>`;
};

export const buttons = (primary: Button, secondary: Button): string =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 -6px;width:calc(100% + 12px);"><tr>
    ${button(primary, true)}
    ${button(secondary, false)}
  </tr></table>`;

const dot = (color: string): string =>
  `<td style="padding-right:8px;font-size:0;line-height:0;"><div style="width:11px;height:11px;border-radius:50%;background:${color};">&nbsp;</div></td>`;

interface Layout {
  language: string;
  title: string;
  preview: string;
  fileName: string;
  body: string;
  footer: string;
}

export const mailLayout = ({ language, title, preview, fileName, body, footer }: Layout): string => `<!doctype html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
<style>
@media (max-width: 520px) {
  .outer { padding: 16px 8px !important; }
  .inner { padding: 24px 20px 12px !important; }
  .stack { display: block !important; width: auto !important; }
  .label { width: 84px !important; }
}
</style>
</head>
<body style="margin:0;padding:0;background:#eef1f4;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef1f4" style="background:#eef1f4;"><tr>
<td class="outer" align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
    <tr><td bgcolor="#0d1117" style="background:#0d1117;padding:14px 24px;border-radius:10px 10px 0 0;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        ${dot('#f85149')}${dot('#d29922')}${dot('#3fb950')}
        <td style="padding-left:8px;font-family:${MONO};font-size:13px;line-height:18px;color:#c9d1d9;">${fileName}</td>
      </tr></table>
    </td></tr>
    <tr><td height="3" bgcolor="#3fb950" style="height:3px;font-size:0;line-height:0;background:#3fb950;background:linear-gradient(90deg,#3fb950,#58a6ff);">&nbsp;</td></tr>
    <tr><td class="inner" bgcolor="#ffffff" style="background:#ffffff;padding:32px 32px 20px;border:1px solid #d1d9e0;border-top:0;border-radius:0 0 10px 10px;font-family:${FONT};font-size:15px;line-height:1.65;color:#1f2328;">
      ${body}
    </td></tr>
    <tr><td style="padding:20px 8px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:#59636e;">${footer}</td></tr>
  </table>
</td>
</tr></table>
</body>
</html>`;

export const heading = (text: string): string =>
  `<h1 style="margin:0;font-family:${FONT};font-size:23px;line-height:1.3;color:#0d1117;">${escapeHtml(text)}</h1>`;

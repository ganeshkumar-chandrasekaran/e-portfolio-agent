// portfolio-template.js
// Renders the e-portfolio page (a single self-contained HTML file).
// Layout: top bar → banner → profile card (avatar, name, verified badge, headline, links)
//         → About → Projects timeline → Skills → Experience → Education.

/** Portfolio colour themes (value used in data-theme, label shown in the picker). */
export const PORTFOLIO_THEMES = [
  { value: 'classic', label: 'Classic blue' },
  { value: 'emerald', label: 'Emerald' },
  { value: 'violet', label: 'Violet' },
  { value: 'sunset', label: 'Sunset' },
  { value: 'slate', label: 'Slate' }
];

/**
 * Returns the portfolio HTML with the chosen theme and mode baked into <html>,
 * so downloaded files look exactly like the preview.
 */
export function applyAppearance(html, theme, mode) {
  const safeTheme = PORTFOLIO_THEMES.some((entry) => entry.value === theme) ? theme : 'classic';
  const safeMode = mode === 'dark' ? 'dark' : 'light';
  return html.replace(/<html lang="en"[^>]*>/, `<html lang="en" data-theme="${safeTheme}" data-mode="${safeMode}">`);
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeUrl(url) {
  return /^https?:\/\//i.test(url || '') ? url : '';
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** "2024-05-29" or "2024-05" → "MAY 2024"; anything else is shown as given. */
function formatMonth(value) {
  const match = /^(\d{4})-(\d{2})/.exec(value || '');
  return match ? `${MONTHS[Number(match[2]) - 1]} ${match[1]}` : String(value || '');
}

/** Finds the fetched repo details for a project (by URL or by name), so dates come from GitHub, not the LLM. */
function repoFor(project, details) {
  const repos = Object.values(details || {});
  return repos.find((repo) => project.url && repo.url && project.url.replace(/\/$/, '').toLowerCase() === repo.url.toLowerCase())
    || repos.find((repo) => repo.name.toLowerCase() === String(project.title || '').toLowerCase());
}

const ICONS = {
  book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 3v5l2.5-1.5L12 10V5H7z"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z"/></svg>',
  chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 20h16v2H2V2h2v18zm3-2V10h3v8H7zm5 0V5h3v13h-3zm5 0v-6h3v6h-3z"/></svg>',
  work: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 3h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2zm0 4h6V5H9v2z"/></svg>',
  school: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3zM5 13.2v3.8l7 3.8 7-3.8v-3.8L12 17l-7-3.8z"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#fff"/><path fill="#2e9d4e" d="m10 15.6-3.6-3.6L5 13.4l5 5 9-9-1.4-1.4z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="4" fill="#3a4a6b"/><path fill="#fff" d="M7 9.5h2.4V18H7zM8.2 5.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM11 9.5h2.3v1.2c.4-.7 1.3-1.4 2.6-1.4 2.6 0 3.1 1.7 3.1 4V18h-2.4v-4.1c0-1 0-2.2-1.4-2.2s-1.6 1-1.6 2.1V18H11z"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#3a4a6b" d="M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.6-1.2-1.6-1-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#3a4a6b" d="M10.6 13.4a1 1 0 0 0 1.4 0l4-4a3 3 0 1 0-4.2-4.2l-1.2 1.2 1.4 1.4 1.2-1.2a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 0 0 1.4zm2.8-2.8a1 1 0 0 0-1.4 0l-4 4a3 3 0 1 0 4.2 4.2l1.2-1.2-1.4-1.4-1.2 1.2a1 1 0 1 1-1.4-1.4l4-4a1 1 0 0 0 0-1.4z"/></svg>'
};

function linkIcon(url) {
  if (/linkedin\.com/i.test(url)) return ICONS.linkedin;
  if (/github\.com/i.test(url)) return ICONS.github;
  return ICONS.link;
}

/**
 * @param {object} content   the arguments the LLM passed to build_portfolio
 * @param {object|null} profile  fetch_github_profile result (avatar, GitHub URL)
 * @param {object|null} stats    compute_skill_stats result (language %, months active)
 * @param {object} details       get_repo_details results by repo name (project dates)
 * @param {string} [linkedinUrl] normalised LinkedIn URL from the form
 * @param {{linkedin?: boolean, resume?: boolean}} [sources] which documents were actually read (for the "Verified from" badge)
 */
export function renderPortfolio(content, profile, stats, details = {}, linkedinUrl = '', sources = {}) {
  // ---- Links: LinkedIn and GitHub first, then anything else the LLM found (deduplicated) ----
  const links = [];
  const addLink = (label, url) => {
    const clean = safeUrl(url);
    if (clean && !links.some((link) => link.url.replace(/\/$/, '').toLowerCase() === clean.replace(/\/$/, '').toLowerCase())) links.push({ label, url: clean });
  };
  if (linkedinUrl) addLink('LinkedIn', linkedinUrl);
  if (profile) addLink('GitHub', profile.html_url);
  for (const link of content.links || []) addLink(link.label, link.url);

  // ---- Projects: dates come from GitHub where possible, newest first ----
  const projects = (content.projects || []).map((project) => {
    const repo = repoFor(project, details);
    const url = safeUrl(project.url) || repo?.url || '';
    return {
      ...project,
      sortKey: repo?.last_push || project.date || '',
      when: formatMonth(repo?.last_push || project.date || ''),
      url,
      githubUrl: /github\.com\//i.test(url) ? url : (repo?.url || ''),
      demoUrl: safeUrl(repo?.homepage) || ''
    };
  }).sort((a, b) => b.sortKey.localeCompare(a.sortKey));

  const areaCounts = new Map();
  for (const project of projects) {
    const area = (project.category || '').trim();
    if (area) areaCounts.set(area, (areaCounts.get(area) || 0) + 1);
  }

  // Banner: "AI & Software Engineer | Building Privacy-First Apps" → big title "AI & Software Engineer" + smaller line for the rest.
  const [bannerTitle, ...bannerRest] = String(content.headline || '').split(/\s+[|•·–—]\s+/).map((part) => part.trim()).filter(Boolean);
  const bannerSubtitle = bannerRest.join(' · ');

  const verifiedSource = [profile ? 'GitHub' : '', sources.linkedin ? 'LinkedIn' : '', sources.resume ? 'resume' : ''].filter(Boolean).join(' + ');
  const initials = escapeHtml(String(content.name).split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase());
  // Initials sit underneath the photo, so a photo that fails to load (offline, blocked) falls back to them.
  const avatar = `<div class="avatar-wrap"><div class="avatar initials">${initials}</div>${profile?.avatar_url
    ? `<img class="avatar photo" src="${escapeHtml(profile.avatar_url)}" alt="${escapeHtml(content.name)}" onerror="this.remove()">`
    : ''}</div>`;
  const activeLine = stats?.first_activity
    ? `${formatMonth(stats.first_activity).replace(/^(\w)(\w+)/, (m, a, b) => a + b.toLowerCase())} - ${formatMonth(stats.last_activity).replace(/^(\w)(\w+)/, (m, a, b) => a + b.toLowerCase())}`
    : '';

  const projectEntries = projects.map((project) => `
      <article class="entry">
        ${project.when ? `<div class="when">${escapeHtml(project.when)}</div>` : ''}
        <h3>${project.url ? `<a href="${escapeHtml(project.url)}" target="_blank" rel="noopener">${escapeHtml(project.title)}</a>` : escapeHtml(project.title)}</h3>
        ${project.category ? `<div class="meta"><strong>Area:</strong> ${escapeHtml(project.category)}</div>` : ''}
        <p>${escapeHtml(project.description)}</p>
        ${project.githubUrl || project.demoUrl ? `<div class="project-links">
          ${project.githubUrl ? `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener">${ICONS.github}<span>${escapeHtml(project.githubUrl.replace(/^https?:\/\/(www\.)?/i, ''))}</span></a>` : ''}
          ${project.demoUrl ? `<a href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener">${ICONS.link}<span>Live demo</span></a>` : ''}
        </div>` : ''}
        ${(project.tech || []).length ? `<h4>Skills &amp; Tools Covered</h4><div class="pills">${project.tech.map((item) => `<span class="pill">${escapeHtml(item)}</span>`).join('')}</div>` : ''}
      </article>`).join('');

  const languageBars = (stats?.languages || []).slice(0, 8).map((entry) => `
        <div class="bar-row">
          <span>${escapeHtml(entry.language)}</span>
          <span class="bar"><span style="width:${entry.percent}%"></span></span>
          <span class="value">${entry.percent}%</span>
        </div>`).join('');

  const timeline = (items, title, subtitle) => items.map((item) => `
      <article class="entry">
        ${item.period ? `<div class="when">${escapeHtml(item.period)}</div>` : ''}
        <h3>${escapeHtml(item[title])}</h3>
        ${item[subtitle] ? `<div class="meta">${escapeHtml(item[subtitle])}</div>` : ''}
        ${item.summary ? `<p>${escapeHtml(item.summary)}</p>` : ''}
      </article>`).join('');

  const card = (icon, title, body) => `
    <section class="card card-${icon}">
      <h2>${ICONS[icon]}<span>${title}</span></h2>
      ${body}
    </section>`;

  return `<!DOCTYPE html>
<html lang="en" data-theme="classic" data-mode="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>E-Portfolio: ${escapeHtml(content.name)}</title>
<style>
  /* ---------- Themes ----------
     Every colour on the page comes from these variables.
     data-theme picks the accent colours, data-mode picks light or dark. Both are set on <html>. */
  :root, [data-theme="classic"] { --accent:#2f6fde; --accent-2:#3d4fa8; }
  [data-theme="emerald"] { --accent:#0f9d72; --accent-2:#0b6e57; }
  [data-theme="violet"]  { --accent:#7c4ddb; --accent-2:#5b3fb0; }
  [data-theme="sunset"]  { --accent:#e0673a; --accent-2:#b4472a; }
  [data-theme="slate"]   { --accent:#475569; --accent-2:#1e293b; }
  :root, [data-mode="light"] { --ink:#1f2430; --muted:#5f6675; --text-2:#3b4150; --line:#e6e8ee; --page:#f5f6f8; --card:#fff; --soft:#e9eaee; --green:#2e9d4e; }
  [data-mode="dark"] { --ink:#e8eaf0; --muted:#a3aab8; --text-2:#c9cdd6; --line:#2d3341; --page:#11141b; --card:#1a1e28; --soft:#2a303d; --green:#2f9e57; }
  [data-mode="dark"][data-theme="slate"] { --accent:#94a3b8; --accent-2:#64748b; }
  :root { --banner:color-mix(in srgb, var(--accent) 13%, var(--card)); --tint:color-mix(in srgb, var(--accent) 9%, var(--card)); --tint-line:color-mix(in srgb, var(--accent) 30%, var(--card)); }

  * { box-sizing:border-box; }
  body { margin:0; font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; color:var(--ink); background:var(--page); }
  a { color:var(--accent); text-decoration:none; }
  a:hover { text-decoration:underline; }
  svg { width:20px; height:20px; flex:none; }

  .topbar { position:sticky; top:0; z-index:5; display:grid; grid-template-columns:1fr auto 1fr; align-items:center; height:60px; padding:0 20px; background:var(--card); border-bottom:1px solid var(--line); }
  .topbar .title { font-weight:600; font-size:14px; letter-spacing:.04em; text-transform:uppercase; }

  .wrap { max-width:1024px; margin:24px auto 48px; padding:0 16px; }
  .profile { background:var(--card); border:1px solid var(--line); border-radius:4px; overflow:hidden; margin-bottom:24px; }
  .banner { position:relative; height:230px; background:var(--banner); overflow:hidden; display:grid; place-items:center; }
  .banner::before, .banner::after { content:""; position:absolute; border-radius:50%; border:28px solid color-mix(in srgb, var(--accent) 8%, transparent); }
  .banner::before { width:380px; height:380px; left:50%; top:50%; transform:translate(-50%,-50%); }
  .banner::after { width:220px; height:220px; left:50%; top:50%; transform:translate(-50%,-50%); border-width:18px; }
  .banner .chev { position:absolute; width:90px; height:90px; border-top:26px solid color-mix(in srgb, var(--accent) 14%, transparent); border-right:26px solid color-mix(in srgb, var(--accent) 14%, transparent); }
  .banner .chev.a { left:28px; top:18px; } .banner .chev.b { right:28px; bottom:22px; }
  .banner-text { position:relative; z-index:1; max-width:820px; padding:0 32px; text-align:center; }
  .banner h2 { margin:0; font-size:clamp(26px,4.4vw,46px); line-height:1.15; font-weight:800; letter-spacing:-.02em; }
  .banner p { margin:12px 0 0; font-size:clamp(15px,1.8vw,19px); color:var(--accent-2); font-weight:500; }

  .identity { position:relative; padding:0 24px 22px; }
  .avatar-wrap { position:relative; width:96px; height:96px; margin-top:-48px; }
  .avatar-wrap .avatar { position:absolute; inset:0; margin-top:0; }
  .avatar { width:96px; height:96px; border-radius:50%; border:4px solid var(--card); background:var(--card); object-fit:cover; box-shadow:0 1px 4px rgba(0,0,0,.12); }
  .avatar.initials { display:grid; place-items:center; background:var(--accent-2); color:#fff; font-size:32px; font-weight:700; }
  .identity-top { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; flex-wrap:wrap; }
  .identity h1 { margin:10px 0 4px; font-size:32px; line-height:1.2; }
  .side { display:flex; flex-direction:column; align-items:flex-end; gap:12px; margin-top:16px; }
  .verified { white-space:nowrap; display:inline-flex; align-items:center; gap:6px; padding:3px 6px 3px 12px; background:var(--green); color:#fff; border-radius:999px; font-size:13px; font-weight:500; }
  .verified svg { width:18px; height:18px; }
  .cta { display:inline-block; padding:9px 18px; background:var(--accent); color:#fff; border-radius:4px; font-size:13px; font-weight:700; letter-spacing:.03em; text-transform:uppercase; box-shadow:0 2px 4px color-mix(in srgb, var(--accent) 30%, transparent); }
  .cta:hover { text-decoration:none; background:var(--accent-2); }
  .headline { color:var(--accent); font-weight:600; margin:8px 0 2px; }
  .period { font-size:14px; margin-bottom:10px; }
  .link-row { display:flex; align-items:center; gap:10px; margin:6px 0; font-size:15px; word-break:break-all; }
  .link-row svg rect, .link-row svg > path:only-child, .project-links svg > path:only-child { fill:var(--ink); }
  .link-row svg rect + path { fill:var(--card); }   /* the "in" of the LinkedIn icon */

  .card { background:var(--card); border:1px solid var(--line); border-radius:4px; padding:22px 24px; margin-bottom:24px; }
  .card > h2 { display:flex; align-items:center; gap:10px; margin:0 0 4px; padding-bottom:14px; border-bottom:1px solid var(--line); font-size:20px; font-weight:600; color:var(--accent-2); }
  [data-mode="dark"] .card > h2, [data-mode="dark"] .banner p { color:color-mix(in srgb, var(--accent) 70%, #fff); }
  .card > h2 svg { width:22px; height:22px; }
  .card > p { margin:14px 0 0; }
  .areas { display:flex; flex-wrap:wrap; gap:8px; margin:14px 0 0; }
  .area { padding:4px 12px; border:1px solid var(--tint-line); border-radius:999px; background:var(--tint); color:var(--accent-2); font-size:13px; }
  [data-mode="dark"] .area { color:var(--ink); }
  .entry { padding:18px 0; border-bottom:1px solid var(--line); }
  .entry:last-child { border-bottom:0; padding-bottom:4px; }
  .when { font-size:11px; font-weight:600; letter-spacing:.04em; color:var(--muted); text-transform:uppercase; }
  .entry h3 { margin:4px 0 8px; font-size:20px; font-weight:600; }
  .entry h3 a { color:var(--ink); }
  .meta { font-size:14px; margin-bottom:6px; }
  .entry p { margin:0; color:var(--text-2); font-size:14px; }
  .project-links { display:flex; flex-wrap:wrap; gap:8px 18px; margin-top:10px; font-size:14px; }
  .project-links a { display:inline-flex; align-items:center; gap:6px; }
  .project-links svg { width:18px; height:18px; }
  .entry h4 { margin:16px 0 10px; font-size:15px; font-weight:600; }
  .pills { display:flex; flex-wrap:wrap; gap:8px; }
  .pill { padding:6px 12px; background:var(--soft); border-radius:999px; font-size:13px; }
  .stats-line { color:var(--muted); font-size:14px; margin:14px 0 10px; }
  .bar-row { display:grid; grid-template-columns:140px 1fr 56px; gap:12px; align-items:center; margin:8px 0; font-size:14px; }
  .bar { height:8px; background:var(--soft); border-radius:4px; overflow:hidden; }
  .bar span { display:block; height:100%; background:var(--accent); border-radius:4px; }
  .value { text-align:right; color:var(--muted); font-variant-numeric:tabular-nums; }
  .card .pills { margin-top:14px; }

  .footer { padding:16px 20px; background:var(--accent-2); color:#fff; font-size:14px; text-align:center; }

  /* Print / "Save as PDF": A4, always light (dark pages waste ink), colours kept, no cards split awkwardly */
  @page { size:A4; margin:12mm 10mm; }
  @media print {
    :root, [data-mode] { --ink:#1f2430; --muted:#5f6675; --text-2:#3b4150; --line:#e6e8ee; --page:#fff; --card:#fff; --soft:#e9eaee; }
    [data-theme="slate"] { --accent:#475569; --accent-2:#1e293b; }
    [data-mode] .card > h2, [data-mode] .banner p { color:var(--accent-2); }
    [data-mode] .area { color:var(--accent-2); }
    body { background:#fff; -webkit-print-color-adjust:exact; print-color-adjust:exact; font-size:13px; }
    .topbar { position:static; height:auto; padding:0 0 8px; border:0; }
    .wrap { max-width:none; margin:0; padding:0; }
    .profile, .card { margin-bottom:14px; box-shadow:none; }
    .banner { height:170px; }
    .card > h2, .entry, .bar-row, .identity { break-inside:avoid; }
    .card-user, .card-chart, .card-school { break-inside:avoid; }   /* short cards stay on one page */
    .identity-top { flex-wrap:nowrap; }
    .side { align-items:flex-end; margin-top:16px; }
    .cta { display:none; }                                          /* the links are already on the card */
    .card > h2 { break-after:avoid; }
    .footer { background:none; color:var(--muted); padding:8px 0 0; }
  }
  @media (max-width:640px) {
    .topbar { grid-template-columns:1fr; height:auto; padding:10px 16px; gap:2px; }
    .side { align-items:flex-start; margin-top:8px; }
    .bar-row { grid-template-columns:100px 1fr 48px; }
  }
</style>
</head>
<body>
  <header class="topbar">
    <div></div>
    <div class="title">E-Portfolio: ${escapeHtml(content.name)}</div>
    <div></div>
  </header>

  <main class="wrap">
    <section class="profile">
      <div class="banner">
        <span class="chev a"></span><span class="chev b"></span>
        <div class="banner-text">
          <h2>${escapeHtml(bannerTitle || content.name)}</h2>
          ${bannerSubtitle ? `<p>${escapeHtml(bannerSubtitle)}</p>` : ''}
        </div>
      </div>
      <div class="identity">
        <div class="identity-top">
          <div>
            ${avatar}
            <h1>${escapeHtml(content.name)}</h1>
          </div>
          <div class="side">
            ${verifiedSource ? `<span class="verified" title="Facts on this page were collected by tools from ${escapeHtml(verifiedSource)}">Verified from ${escapeHtml(verifiedSource)} ${ICONS.check}</span>` : ''}
            ${profile ? `<a class="cta" href="${escapeHtml(profile.html_url)}" target="_blank" rel="noopener">View GitHub</a>` : ''}
          </div>
        </div>
        <div class="headline">${escapeHtml(content.headline)}</div>
        ${activeLine ? `<div class="period">${escapeHtml(activeLine)}</div>` : ''}
        ${links.map((link) => `<div class="link-row">${linkIcon(link.url)}<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener">${escapeHtml(link.url)}</a></div>`).join('')}
      </div>
    </section>

    ${card('user', 'About', `<p>${escapeHtml(content.about)}</p>`)}

    ${projects.length ? card('book', `Projects <small style="color:var(--muted);font-weight:400;font-size:15px">· ${projects.length}</small>`, `
      ${areaCounts.size ? `<div class="areas">${[...areaCounts.entries()].map(([area, count]) => `<span class="area">${escapeHtml(area)} · ${count}</span>`).join('')}</div>` : ''}
      ${projectEntries}`) : ''}

    ${card('chart', 'Skills', `
      ${stats?.repos_analysed ? `<div class="stats-line">${stats.repos_analysed} repositories · ${stats.total_stars} stars · active ${stats.months_active} months</div>${languageBars}` : ''}
      ${(content.skills || []).length ? `<div class="pills">${content.skills.map((skill) => `<span class="pill">${escapeHtml(skill)}</span>`).join('')}</div>` : ''}`)}

    ${(content.experience || []).length ? card('work', 'Experience', timeline(content.experience, 'role', 'organization')) : ''}
    ${(content.education || []).length ? card('school', 'Education', timeline(content.education, 'degree', 'institution')) : ''}
  </main>

  <footer class="footer">© ${new Date().getFullYear()} ${escapeHtml(content.name)}</footer>
</body>
</html>`;
}

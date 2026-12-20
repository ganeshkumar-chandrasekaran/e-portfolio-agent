// app.js
// The web page UI: settings, inputs, the live reasoning chain, the repo picker, the portfolio preview and log export.
// Everything runs in the browser: the LLM (Gemini, OpenAI or Claude) and the GitHub API are called directly, so no server is needed.
import { runAgent } from './agent.js';
import { PROVIDERS, listModels } from './providers.js';
import { createToolbox, normalizeLinkedIn } from './tools.js';
import { eventsToMarkdown } from './log.js';
import { PORTFOLIO_THEMES, applyAppearance } from './portfolio-template.js';

const $ = (id) => document.getElementById(id);

let events = [];
let resumeFromFile = null;     // { source, text }
let linkedinExport = null;     // { source, text } from LinkedIn's "Save to PDF"
let lastPortfolio = null;      // { html, fileName }
let stopRequested = false;
let cancelPicker = null;       // resolves an open repo picker with [] when Stop is pressed

// ---------- Settings ----------
// Each provider has its own key and chosen model. Keys stay in this page only,
// unless "Remember keys in this browser" is ticked (then localStorage).

const SETTINGS_KEY = 'portfolioAgentSettings';
const CUSTOM_MODEL = '__custom';

const keys = { gemini: '', openai: '', anthropic: '' };
const models = { gemini: PROVIDERS.gemini.defaultModel, openai: PROVIDERS.openai.defaultModel, anthropic: PROVIDERS.anthropic.defaultModel };
const loadedModels = { gemini: [], openai: [], anthropic: [] };
let activeProvider = 'gemini';

function readSaved() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch { return {}; }
}
function writeSaved(settings) {
  try {
    if (settings) localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    else localStorage.removeItem(SETTINGS_KEY);
  } catch { /* storage unavailable: keep values in the page only */ }
}

function selectedModel() {
  return $('modelSelect').value === CUSTOM_MODEL ? $('model').value.trim() : $('modelSelect').value;
}

function renderModelOptions(provider, selected) {
  const choices = [...new Set([...PROVIDERS[provider].presetModels, ...loadedModels[provider]])];
  const select = $('modelSelect');
  select.innerHTML = '';
  for (const id of choices) select.append(new Option(id, id));
  select.append(new Option('Other model id…', CUSTOM_MODEL));

  if (choices.includes(selected)) {
    select.value = selected;
    $('model').hidden = true;
  } else {
    select.value = CUSTOM_MODEL;
    $('model').hidden = false;
    $('model').value = selected || '';
  }
}

function showProvider(provider) {
  activeProvider = provider;
  $('provider').value = provider;
  $('apiKeyLabel').textContent = `${PROVIDERS[provider].label} API key`;
  $('apiKey').placeholder = PROVIDERS[provider].keyHint;
  $('apiKey').value = keys[provider];
  $('modelStatus').textContent = '';
  renderModelOptions(provider, models[provider]);
}

$('provider').addEventListener('change', () => {
  models[activeProvider] = selectedModel() || models[activeProvider];
  showProvider($('provider').value);
});
$('apiKey').addEventListener('input', () => { keys[activeProvider] = $('apiKey').value.trim(); });
$('modelSelect').addEventListener('change', () => {
  const isCustom = $('modelSelect').value === CUSTOM_MODEL;
  $('model').hidden = !isCustom;
  if (isCustom) $('model').focus();
  else models[activeProvider] = $('modelSelect').value;
});
$('model').addEventListener('input', () => { models[activeProvider] = $('model').value.trim(); });

$('loadModels').addEventListener('click', async () => {
  const provider = activeProvider;
  $('modelStatus').textContent = 'Loading models…';
  try {
    loadedModels[provider] = await listModels({ provider, apiKey: keys[provider] });
    renderModelOptions(provider, selectedModel() || models[provider]);
    $('modelStatus').textContent = `${loadedModels[provider].length} models available for this key.`;
  } catch (error) {
    $('modelStatus').textContent = `Could not load models: ${error.message}`;
  }
});

function loadSettings() {
  const saved = readSaved();
  Object.assign(keys, saved.keys || {});
  Object.assign(models, saved.models || {});
  $('githubToken').value = saved.githubToken || '';
  $('username').value = saved.username || '';
  $('linkedin').value = saved.linkedin || '';
  $('remember').checked = Boolean(saved.keys);
  showProvider(saved.provider && PROVIDERS[saved.provider] ? saved.provider : 'gemini');
  if (!keys[activeProvider]) $('settings').open = true;
  updateKeyNote();
}

function saveSettings() {
  models[activeProvider] = selectedModel() || models[activeProvider];
  if ($('remember').checked) {
    writeSaved({ provider: activeProvider, keys, models, githubToken: $('githubToken').value.trim(), username: $('username').value.trim(), linkedin: $('linkedin').value.trim() });
  } else {
    writeSaved(null);
  }
}

// Explains, next to the checkbox, where the keys go (always the same) and where they are kept (depends on the checkbox).
const KEYS_NEVER_SHARED = '🔒 We never collect your API keys. This site has no server of its own (locally or on GitHub Pages it only serves files), '
  + 'and your browser sends each key only to the provider you picked (the GitHub token only to GitHub), whether or not you save it. '
  + 'The page is also technically blocked from connecting anywhere else.';

function updateKeyNote() {
  const remembering = $('remember').checked;
  const hasSaved = Boolean(readSaved().keys);
  const storage = remembering
    ? '💾 Remember is on: "Save settings" stores your provider, API keys, chosen models, GitHub token, username and LinkedIn in this browser\'s local storage, on this computer only. It is not encrypted, so use it only on your own computer. "Forget saved data" deletes the saved copy.'
    : '🧠 Remember is off: your keys are kept only in this open page and are forgotten when you close or refresh it. '
      + (hasSaved ? 'Keys saved earlier are still in this browser; "Save settings" or "Forget saved data" removes them.' : 'Nothing is saved in this browser.');
  $('keyNote').classList.toggle('remembering', remembering);
  $('keyNote').replaceChildren(
    Object.assign(document.createElement('strong'), { textContent: KEYS_NEVER_SHARED }),
    document.createElement('br'),
    document.createTextNode(storage)
  );
}

function flash(message) {
  $('settingsSaved').textContent = message;
  setTimeout(() => { $('settingsSaved').textContent = ''; }, 4000);
}

$('remember').addEventListener('change', updateKeyNote);

$('saveSettings').addEventListener('click', () => {
  saveSettings();
  flash($('remember').checked
    ? 'Saved in this browser\'s local storage.'
    : 'Not saved: your settings stay in this page only (anything saved earlier was removed).');
  updateKeyNote();
});

$('forgetSettings').addEventListener('click', () => {
  writeSaved(null);
  $('remember').checked = false;
  flash('Deleted all saved settings and keys from this browser. Keys typed in this page are kept until you close it.');
  updateKeyNote();
});

// ---------- Resume input ----------

async function pdfToText(file) {
  const pdfjsLib = await import('./lib/pdf.min.mjs');
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('./lib/pdf.worker.min.mjs', import.meta.url).href;
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str + (item.hasEOL ? '\n' : ' ')).join(''));
  }
  return pages.join('\n\n');
}

async function readUpload(file) {
  return file.name.toLowerCase().endsWith('.pdf') ? pdfToText(file) : file.text();
}

$('resumeFile').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  resumeFromFile = null;
  if (!file) { $('resumeStatus').textContent = ''; return; }
  $('resumeStatus').textContent = `Reading ${file.name}…`;
  try {
    const text = await readUpload(file);
    resumeFromFile = { source: file.name, text };
    $('resumeStatus').textContent = `${file.name}: ${text.length.toLocaleString()} characters read.`;
  } catch (error) {
    $('resumeStatus').textContent = `Could not read ${file.name}: ${error.message}`;
  }
});

$('linkedinFile').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  linkedinExport = null;
  if (!file) { $('linkedinStatus').textContent = ''; return; }
  $('linkedinStatus').textContent = `Reading ${file.name}…`;
  try {
    const text = await readUpload(file);
    linkedinExport = { source: file.name, text };
    $('linkedinStatus').textContent = `${file.name}: ${text.length.toLocaleString()} characters read.`;
  } catch (error) {
    $('linkedinStatus').textContent = `Could not read ${file.name}: ${error.message}`;
  }
});

function currentResume() {
  const pasted = $('resumeText').value.trim();
  if (pasted) return { source: 'pasted text', text: pasted };
  return resumeFromFile;
}

// ---------- Reasoning chain rendering ----------

function addStep(className, label, body, json) {
  const chain = $('chain');
  chain.querySelector('.empty')?.remove();
  const item = document.createElement('li');
  item.className = className;
  const title = document.createElement('div');
  title.className = 'label';
  title.textContent = label;
  item.append(title);
  if (body) {
    const text = document.createElement('div');
    text.textContent = body;
    item.append(text);
  }
  if (json !== undefined) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'show JSON';
    const pre = document.createElement('pre');
    pre.textContent = JSON.stringify(json, null, 2);
    details.append(summary, pre);
    item.append(details);
  }
  chain.append(item);
  item.scrollIntoView({ block: 'nearest' });
  return item;
}

function summariseResult(name, result) {
  switch (name) {
    case 'fetch_github_profile':
      return `${result.name} · ${result.repos_total ?? result.repos.length} public repos found`;
    case 'ask_user_to_select_repos':
      return `Selected: ${result.selected.join(', ') || '(none)'}`;
    case 'get_repo_details':
      return `${result.name}: ${Object.keys(result.language_bytes).join(', ') || 'no languages'} · ${result.stars}★`;
    case 'compute_skill_stats':
      return result.languages.slice(0, 4).map((entry) => `${entry.language} ${entry.percent}%`).join(' · ') +
        ` · ${result.months_active} months active`;
    case 'read_resume':
      return `${result.source}: ${result.characters} chars, years ${result.earliest_year ?? '?'}–${result.latest_year ?? '?'}`;
    case 'build_portfolio':
      return `${result.file} built (${result.projects} projects): see the E-portfolio view`;
    default:
      return '';
  }
}

function onEvent(event) {
  events.push(event);
  switch (event.type) {
    case 'query':
      addStep('query', '🙋 Query', event.text);
      break;
    case 'llm_call':
      addStep('llm', `🤖 LLM call ${event.step}`, `Sending the full history: ${event.messagesSent} message(s)`);
      break;
    case 'thinking':
      addStep('thinking', '💭 Model thinking (summary)', event.text);
      break;
    case 'reasoning':
      addStep('reasoning', '🧠 LLM', event.text);
      break;
    case 'tool_call':
      {
        // Short preview in the card; the full arguments stay under "show JSON".
        const preview = JSON.stringify(event.args);
        addStep('tool_call', `🔧 Tool call: ${event.name}`, preview.length > 280 ? `${preview.slice(0, 280)}…` : preview, event.args);
      }
      break;
    case 'tool_result':
      addStep('tool_result', `📦 Result: ${event.name}`, summariseResult(event.name, event.result), event.result);
      break;
    case 'tool_error':
      addStep('tool_error', `⚠️ Tool error: ${event.name}`, event.error);
      break;
    case 'final':
      addStep('final', '✅ Final answer', event.text);
      break;
    case 'stopped':
      addStep('error', '⏹ Stopped by user');
      break;
    case 'error':
      addStep('error', '❌ Error', event.text);
      break;
    default:
      break;
  }
}

// ---------- Human in the loop: repo picker ----------

function askUserToPickRepos({ repos, suggested, message }) {
  return new Promise((resolve) => {
    const item = addStep('picker', '👤 Your turn: choose repositories', message);
    const form = document.createElement('div');

    for (const repo of repos) {
      const row = document.createElement('label');
      row.className = 'repo';
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.value = repo.name;
      box.checked = suggested.includes(repo.name);
      const text = document.createElement('span');
      text.textContent = `${repo.name} `;
      const meta = document.createElement('small');
      meta.textContent = `${repo.language} · ${repo.stars}★ · pushed ${repo.last_push}${repo.description ? ' · ' + repo.description : ''}`;
      text.append(meta);
      row.append(box, text);
      form.append(row);
    }

    const buttons = document.createElement('div');
    buttons.className = 'buttons';
    const confirm = document.createElement('button');
    confirm.textContent = 'Use selected';
    const all = document.createElement('button');
    all.className = 'secondary';
    all.textContent = 'Select all';
    buttons.append(confirm, all);
    item.append(form, buttons);
    item.scrollIntoView({ block: 'nearest' });

    const finish = (selected) => {
      cancelPicker = null;
      form.querySelectorAll('input').forEach((box) => { box.disabled = true; });
      confirm.disabled = true;
      all.disabled = true;
      events.push({ type: 'user_choice', selected });
      resolve(selected);
    };

    all.addEventListener('click', () => form.querySelectorAll('input').forEach((box) => { box.checked = true; }));
    confirm.addEventListener('click', () => {
      finish([...form.querySelectorAll('input:checked')].map((box) => box.value));
    });
    cancelPicker = () => finish([]);
  });
}

// ---------- Portfolio output ----------

// ---------- Appearance ----------
// App dark mode follows the system setting at start; the 🌙/☀️ button switches it. Nothing is stored.
function setAppMode(mode) {
  document.documentElement.dataset.appMode = mode;
  const next = mode === 'dark' ? 'light' : 'dark';
  $('appMode').textContent = mode === 'dark' ? '☀️' : '🌙';
  $('appMode').title = `Switch to ${next} mode`;
  $('appMode').setAttribute('aria-label', `Switch to ${next} mode`);
}
setAppMode(window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
$('appMode').addEventListener('click', () => setAppMode(document.documentElement.dataset.appMode === 'dark' ? 'light' : 'dark'));

// Portfolio theme + light/dark: applied live to the preview and baked into Open / Download HTML.
const portfolioAppearance = { theme: 'classic', mode: 'light' };
for (const entry of PORTFOLIO_THEMES) $('portfolioTheme').append(new Option(entry.label, entry.value));

function applyPortfolioAppearance() {
  const root = $('portfolioFrame').contentDocument?.documentElement;
  if (root) {
    root.dataset.theme = portfolioAppearance.theme;
    root.dataset.mode = portfolioAppearance.mode;
  }
  const dark = portfolioAppearance.mode === 'dark';
  $('portfolioMode').textContent = dark ? '☀️ Light' : '🌙 Dark';
  $('portfolioMode').setAttribute('aria-pressed', String(dark));
  $('portfolioMode').title = `Show the portfolio in ${dark ? 'light' : 'dark'} mode`;
}
$('portfolioTheme').addEventListener('change', () => {
  portfolioAppearance.theme = $('portfolioTheme').value;
  applyPortfolioAppearance();
});
$('portfolioMode').addEventListener('click', () => {
  portfolioAppearance.mode = portfolioAppearance.mode === 'dark' ? 'light' : 'dark';
  applyPortfolioAppearance();
});
// A new portfolio (or the example's) loads into the frame: keep the chosen look.
$('portfolioFrame').addEventListener('load', applyPortfolioAppearance);

/** The portfolio HTML exactly as previewed (chosen theme and mode). */
function styledPortfolioHtml() {
  return applyAppearance(lastPortfolio.html, portfolioAppearance.theme, portfolioAppearance.mode);
}

// ---------- Views: Agent (reasoning chain) and E-portfolio ----------

// ---------- Example run (no API key needed) ----------
// Replays a recorded run from demo/demo-run.js through the same rendering as a live run.
// It never starts the agent, never reads the key box and never contacts an LLM or the GitHub API.
// While it is on screen ("replay mode"): a purple bar says it is a recording, the inputs are dimmed,
// and the sample portfolio cannot be opened or downloaded.

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const INITIAL_CHAIN_HTML = $('chain').innerHTML;
// Pause after each kind of step, in milliseconds, so the replay can be followed.
const REPLAY_PAUSE = { llm_call: 1400, reasoning: 1300, thinking: 1300, tool_call: 1000, tool_result: 1100, final: 1500 };
let replaying = false;
let replayMode = false;
let stopReplayRequested = false;

function setReplayMode(on) {
  replayMode = on;
  document.body.classList.toggle('replay-mode', on);
  $('replayBar').hidden = !on;
  $('replayRibbon').hidden = !on;
}

function renderReplayPicker(repos, suggested, message, selected) {
  const item = addStep('picker', '👤 Your turn: choose repositories', `${message}\n(In this example run the user kept the suggested repositories.)`);
  const list = document.createElement('div');
  for (const repo of repos) {
    const row = document.createElement('label');
    row.className = 'repo';
    const box = Object.assign(document.createElement('input'), { type: 'checkbox', checked: selected.includes(repo.name), disabled: true });
    const text = document.createElement('span');
    text.textContent = `${repo.name} `;
    const meta = document.createElement('small');
    meta.textContent = `${repo.language} · ${repo.stars}★ · pushed ${repo.last_push}${repo.description ? ' · ' + repo.description : ''}`;
    text.append(meta);
    row.append(box, text);
    list.append(row);
  }
  item.append(list);
  item.scrollIntoView({ block: 'nearest' });
}

async function watchExampleRun() {
  // Don't start while a live run or another replay is going on.
  if (replaying || $('run').disabled) return;
  replaying = true;
  stopReplayRequested = false;
  lastPortfolio = null;
  events = [];
  $('portfolioFrame').srcdoc = '';
  $('tabPortfolio').disabled = true;
  $('readyDot').hidden = true;
  $('watchDemo').disabled = true;
  showView('agentView');
  setReplayMode(true);
  document.body.classList.add('replay-playing');
  $('stopReplay').hidden = false;
  $('closeReplay').hidden = true;
  $('replayStatus').textContent = 'Recorded run, not live: no LLM is called and no API key is used.';
  $('chain').innerHTML = '';

  try {
    const { default: demo } = await import('./demo/demo-run.js');
    addStep('demo-banner', '🎬 Example run (replay)',
      `An example run replayed step by step, built on ${demo.recordedOn} from real GitHub data. No LLM is called and no API key is used.`);

    const total = demo.events.length;
    let repos = [];
    let pickerRequest = { suggested: [], message: '' };
    for (let index = 0; index < total; index += 1) {
      const event = demo.events[index];
      if (stopReplayRequested) break;
      $('replayProgress').textContent = `Step ${index + 1} of ${total}`;

      if (event.type === 'tool_result' && event.name === 'fetch_github_profile') repos = event.result.repos;
      if (event.type === 'tool_call' && event.name === 'ask_user_to_select_repos') pickerRequest = event.args;
      if (event.type === 'user_choice') {
        renderReplayPicker(repos, pickerRequest.suggested, pickerRequest.message, event.selected);
        await sleep(3500);
        continue;
      }
      // In a live run the portfolio is built while the tool runs, i.e. before its result arrives.
      if (event.type === 'tool_result' && event.name === 'build_portfolio') await onPortfolioBuilt(demo.portfolio.html, demo.portfolio.fileName);
      onEvent(event);
      await sleep(REPLAY_PAUSE[event.type] || 1000);
    }

    if (stopReplayRequested) {
      addStep('error', '⏹ Replay stopped');
      $('replayStatus').textContent = 'Replay stopped. Enter your own details on the left and click Run agent.';
    } else {
      $('replayStatus').textContent = 'Example finished (a recording, not a live run). Enter your own details on the left and click Run agent.';
      if (lastPortfolio) {
        await sleep(2000);
        showView('portfolioView');
      }
    }
  } catch (error) {
    onEvent({ type: 'error', text: `Could not load the example run: ${error.message}` });
  } finally {
    replaying = false;
    document.body.classList.remove('replay-playing'); // inputs are usable again: Run agent closes the example
    events = []; // the replay is not a log of your own run
    $('replayProgress').textContent = '';
    $('stopReplay').hidden = true;
    $('closeReplay').hidden = false;
    $('watchDemo').disabled = false;
  }
}

/** Leaves replay mode: clears the example and its sample portfolio, and brings back the normal empty page. */
function closeExample() {
  if (replaying) return;
  setReplayMode(false);
  lastPortfolio = null;
  $('portfolioFrame').srcdoc = '';
  $('tabPortfolio').disabled = true;
  $('readyDot').hidden = true;
  $('chain').innerHTML = INITIAL_CHAIN_HTML;
  showView('agentView');
}

$('watchDemo').addEventListener('click', watchExampleRun);
// The in-chain button is re-created whenever the chain is reset, so listen on the chain itself.
$('chain').addEventListener('click', (event) => {
  if (event.target.closest('#watchDemoInline')) watchExampleRun();
});
$('stopReplay').addEventListener('click', () => { stopReplayRequested = true; });
$('closeReplay').addEventListener('click', closeExample);
$('closeReplayFromPortfolio').addEventListener('click', closeExample);

function showView(viewId) {
  for (const tab of document.querySelectorAll('.tab')) {
    const active = tab.dataset.view === viewId;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
    $(tab.dataset.view).hidden = !active;
  }
  if (viewId === 'portfolioView') $('readyDot').hidden = true;
  window.scrollTo(0, 0);
}
document.querySelectorAll('.tab').forEach((tab) => tab.addEventListener('click', () => showView(tab.dataset.view)));
$('backToAgent').addEventListener('click', () => showView('agentView'));

async function onPortfolioBuilt(html, fileName) {
  lastPortfolio = { html, fileName };
  $('portfolioFrame').srcdoc = html;
  $('portfolioName').textContent = fileName;
  $('tabPortfolio').disabled = false;
  $('readyDot').hidden = false;

  const item = addStep('ready', '📄 E-portfolio ready', `${fileName} is built. It opens in the E-portfolio view when the agent finishes.`);
  const view = document.createElement('button');
  view.textContent = 'View e-portfolio →';
  view.addEventListener('click', () => showView('portfolioView'));
  item.append(view);
}

function downloadText(text, fileName, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$('openPortfolio').addEventListener('click', () => {
  if (!lastPortfolio || replayMode) return; // the example's sample portfolio is not offered for download
  const url = URL.createObjectURL(new Blob([styledPortfolioHtml()], { type: 'text/html' }));
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
});
$('downloadPortfolio').addEventListener('click', () => {
  if (!lastPortfolio || replayMode) return;
  downloadText(styledPortfolioHtml(), lastPortfolio.fileName, 'text/html');
});

// PDF: the browser's own "Save as PDF" (print dialog) on the portfolio frame. The page has print styles for A4,
// and the PDF keeps selectable text and clickable links. The suggested file name comes from the page title.
$('downloadPdf').addEventListener('click', () => {
  if (!lastPortfolio || replayMode) return;
  const frame = $('portfolioFrame').contentWindow;
  frame.focus();
  frame.print();
});

function logMarkdown() {
  return eventsToMarkdown(events, { provider: PROVIDERS[activeProvider].label, model: selectedModel(), date: new Date().toISOString() });
}
$('copyLog').addEventListener('click', async () => {
  await navigator.clipboard.writeText(logMarkdown());
  $('copyLog').textContent = 'Copied!';
  setTimeout(() => { $('copyLog').textContent = 'Copy log'; }, 1500);
});
$('downloadLog').addEventListener('click', () => {
  downloadText(logMarkdown(), `agent-log-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.md`, 'text/markdown');
});

// ---------- Run ----------

document.querySelectorAll('[data-example]').forEach((chip) => {
  chip.addEventListener('click', () => { $('query').value = chip.dataset.example; });
});

$('stop').addEventListener('click', () => {
  stopRequested = true;
  if (cancelPicker) cancelPicker();
});

// Returns the login of the account a GitHub token belongs to (GET /user).
async function usernameFromToken(token) {
  let response;
  try {
    response = await fetch('https://api.github.com/user', { headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` } });
  } catch (error) {
    throw new Error(`Could not reach GitHub to check the token (${error.message}).`);
  }
  if (response.status === 401) throw new Error('GitHub rejected the token in Settings. Check it, or type your GitHub username instead.');
  if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status} for the token. Type your GitHub username instead.`);
  const user = await response.json();
  return user.login;
}

// Shows a clear, visible message at the top of the chain and highlights the field to fix.
function showProblem(message, fieldId) {
  const chain = $('chain');
  chain.innerHTML = '';
  addStep('error', '⚠️ Can\'t start yet', message);
  document.querySelectorAll('.needs-fix').forEach((element) => element.classList.remove('needs-fix'));
  if (fieldId) {
    $(fieldId).classList.add('needs-fix');
    $(fieldId).focus();
  }
}

$('run').addEventListener('click', async () => {
  if (replaying) return;
  if (replayMode) closeExample();
  document.querySelectorAll('.needs-fix').forEach((element) => element.classList.remove('needs-fix'));

  // Read the key straight from the field (also catches browser autofill, which fires no input event).
  keys[activeProvider] = $('apiKey').value.trim();
  const apiKey = keys[activeProvider];
  const model = selectedModel();
  if (!apiKey) {
    $('settings').open = true;
    showProblem(`Paste your ${PROVIDERS[activeProvider].label} API key in Settings first.`, 'apiKey');
    return;
  }
  if (!model) {
    $('settings').open = true;
    showProblem('Choose a model in Settings (or type a model id).', 'model');
    return;
  }
  let username = $('username').value.trim();
  const githubToken = $('githubToken').value.trim();
  const resume = currentResume();

  // A GitHub token alone is enough: ask GitHub whose token it is and use that username.
  if (!username && githubToken) {
    try {
      username = await usernameFromToken(githubToken);
      $('username').value = username;
    } catch (error) {
      showProblem(error.message, 'githubToken');
      return;
    }
  }
  let linkedinUrl = '';
  try {
    linkedinUrl = normalizeLinkedIn($('linkedin').value);
    if (linkedinUrl) $('linkedin').value = linkedinUrl;
  } catch (error) {
    showProblem(error.message, 'linkedin');
    return;
  }

  if (!username && !resume && !linkedinExport) {
    showProblem('Enter a GitHub username (or a GitHub token in Settings), or upload a LinkedIn PDF or a resume, or any combination.', 'username');
    return;
  }
  saveSettings();

  // Tell the LLM what inputs exist; the tools fetch the actual data.
  const userQuery = [
    $('query').value.trim(),
    username ? `GitHub username: ${username}` : 'GitHub username: (not given)',
    resume ? `Resume provided: yes (${resume.source})` : 'Resume provided: no',
    linkedinUrl ? `LinkedIn URL: ${linkedinUrl} (added to the portfolio automatically)` : 'LinkedIn URL: (not given)',
    linkedinExport ? `LinkedIn PDF provided: yes (${linkedinExport.source})` : 'LinkedIn PDF provided: no'
  ].join('\n');

  events = [];
  lastPortfolio = null;
  stopRequested = false;
  $('chain').innerHTML = '';
  $('tabPortfolio').disabled = true;
  $('readyDot').hidden = true;
  showView('agentView');
  ['run', 'copyLog', 'downloadLog'].forEach((id) => { $(id).disabled = true; });
  $('stop').disabled = false;

  const toolbox = createToolbox({
    githubToken: $('githubToken').value.trim(),
    getResume: async () => currentResume(),
    askUserToPickRepos,
    onPortfolioBuilt,
    linkedinUrl,
    getLinkedInExport: async () => linkedinExport
  });

  try {
    await runAgent({
      provider: activeProvider,
      apiKey,
      model,
      userQuery,
      toolbox,
      onEvent,
      shouldStop: () => stopRequested
    });
  } catch (error) {
    onEvent({ type: 'error', text: error.message });
  } finally {
    $('run').disabled = false;
    $('stop').disabled = true;
    $('copyLog').disabled = false;
    $('downloadLog').disabled = false;
    // Show the finished portfolio in its own view once the agent is done.
    if (lastPortfolio && !stopRequested) showView('portfolioView');
  }
});

loadSettings();

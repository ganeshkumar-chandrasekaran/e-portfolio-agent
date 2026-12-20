// tools.js
// The 6 custom tools the Portfolio Agent can call.
// Each tool has: a clear name, a described JSON schema (for Gemini function calling),
// and helpful error messages that tell the LLM (and you) what to do next.
//
// This file has no Chrome-specific code, so it can be tested with plain Node.

import { renderPortfolio } from './portfolio-template.js';

export { escapeHtml, renderPortfolio } from './portfolio-template.js';

export class ToolError extends Error {}

// ---------- Tool schemas (sent to Gemini as functionDeclarations) ----------

export const toolDeclarations = [
  {
    name: 'fetch_github_profile',
    description:
      'Fetch a public GitHub profile (name, bio, avatar, links) and the list of the user\'s public repositories ' +
      '(name, description, main language, stars, dates, topics). No login is needed. Call this first when a GitHub username is given.',
    parameters: {
      type: 'OBJECT',
      properties: {
        username: { type: 'STRING', description: 'GitHub username, e.g. "octocat". Not a URL.' },
        include_forks: { type: 'BOOLEAN', description: 'Include forked repositories. Default false.' }
      },
      required: ['username']
    }
  },
  {
    name: 'ask_user_to_select_repos',
    description:
      'Show the user a checklist of their repositories and WAIT until they choose which ones go into the portfolio. ' +
      'Must be called after fetch_github_profile and before get_repo_details. Returns the names the user selected.',
    parameters: {
      type: 'OBJECT',
      properties: {
        suggested: {
          type: 'ARRAY',
          items: { type: 'STRING' },
          description: 'Repo names you recommend (pre-ticked in the checklist), e.g. the most complete or most relevant ones.'
        },
        message: { type: 'STRING', description: 'One short sentence shown above the checklist explaining your suggestion.' }
      },
      required: ['suggested', 'message']
    }
  },
  {
    name: 'get_repo_details',
    description:
      'Get details for ONE repository the user selected: description, homepage, topics, stars, ' +
      'language byte counts and a cleaned excerpt of its README. Call once per selected repo.',
    parameters: {
      type: 'OBJECT',
      properties: {
        repo: { type: 'STRING', description: 'Repository name exactly as returned by ask_user_to_select_repos, e.g. "ai-test-agent".' }
      },
      required: ['repo']
    }
  },
  {
    name: 'compute_skill_stats',
    description:
      'Compute exact numbers from the fetched repo details: language share in % (by bytes of code), topic counts, ' +
      'total stars, first and last activity dates and months active. Optionally checks which resume skills are ' +
      'backed by real code. Call after get_repo_details. Never estimate these numbers yourself.',
    parameters: {
      type: 'OBJECT',
      properties: {
        resume_skills: {
          type: 'ARRAY',
          items: { type: 'STRING' },
          description: 'Optional list of skills found in the resume, e.g. ["Python", "Angular", "TensorFlow"].'
        }
      }
    }
  },
  {
    name: 'read_resume',
    description:
      'Read the resume the user uploaded (PDF or text) or pasted on the page. Returns the text plus ' +
      'emails, links and the earliest/latest years found by exact pattern matching.',
    parameters: { type: 'OBJECT', properties: {} }
  },
  {
    name: 'read_linkedin_profile',
    description:
      'Read the LinkedIn profile the user exported with LinkedIn\'s "More → Save to PDF" and uploaded. Returns the profile URL and the ' +
      'export split into sections (summary, experience, education, top_skills, certifications, …). LinkedIn has no public API, so ' +
      'without the PDF only the profile URL is known. Call this when the user says a LinkedIn PDF was provided.',
    parameters: { type: 'OBJECT', properties: {} }
  },
  {
    name: 'build_portfolio',
    description:
      'Render the final e-portfolio as an HTML page and show it on the website. Use ONLY facts from earlier tool results; ' +
      'never invent employers, dates, metrics or links. Language percentages are added automatically from compute_skill_stats.',
    parameters: {
      type: 'OBJECT',
      properties: {
        name: { type: 'STRING', description: 'Full name of the person.' },
        headline: { type: 'STRING', description: 'One-line professional headline, e.g. "Front-end & AI Engineer".' },
        about: { type: 'STRING', description: 'A 2-4 sentence summary written from the facts gathered.' },
        skills: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Skills to show as tags.' },
        projects: {
          type: 'ARRAY',
          description: 'Projects to show (from GitHub repos and/or the resume).',
          items: {
            type: 'OBJECT',
            properties: {
              title: { type: 'STRING' },
              category: { type: 'STRING', description: 'Area of work, e.g. "Web development", "AI / ML", "Data analysis".' },
              date: { type: 'STRING', description: 'Only for resume projects, e.g. "2021-06". GitHub repo dates are filled in automatically.' },
              description: { type: 'STRING', description: '1-3 sentences.' },
              tech: { type: 'ARRAY', items: { type: 'STRING' } },
              url: { type: 'STRING', description: 'Repo or demo URL, if known.' }
            },
            required: ['title', 'description']
          }
        },
        experience: {
          type: 'ARRAY',
          description: 'Work experience from the resume. Leave empty if there is no resume.',
          items: {
            type: 'OBJECT',
            properties: {
              role: { type: 'STRING' },
              organization: { type: 'STRING' },
              period: { type: 'STRING', description: 'e.g. "2019 - Present"' },
              summary: { type: 'STRING' }
            },
            required: ['role', 'organization']
          }
        },
        education: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              degree: { type: 'STRING' },
              institution: { type: 'STRING' },
              period: { type: 'STRING' }
            },
            required: ['degree']
          }
        },
        links: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: { label: { type: 'STRING' }, url: { type: 'STRING' } },
            required: ['label', 'url']
          }
        }
      },
      required: ['name', 'headline', 'about', 'projects']
    }
  }
];

// ---------- Small helpers ----------

const GITHUB_API = 'https://api.github.com';
const USERNAME_PATTERN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;

function monthsBetween(isoStart, isoEnd) {
  const start = new Date(isoStart);
  const end = new Date(isoEnd);
  return (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + (end.getUTCMonth() - start.getUTCMonth());
}

function cleanReadme(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')            // code blocks
    .replace(/<[^>]+>/g, ' ')                   // HTML tags
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')       // images
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')     // links -> link text
    .replace(/[#>*_`|]/g, ' ')                  // markdown symbols
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------- Toolbox ----------

/**
 * Creates the tools with their shared state.
 * @param {object} options
 * @param {string} [options.githubToken]        optional personal access token
 * @param {string} [options.linkedinUrl]        normalised LinkedIn profile URL (shown on the portfolio)
 * @param {() => Promise<{source: string, text: string} | null>} [options.getLinkedInExport]  text of the uploaded LinkedIn "Save to PDF" export
 * @param {() => Promise<{source: string, text: string} | null>} options.getResume
 * @param {(request: {repos: object[], suggested: string[], message: string}) => Promise<string[]>} options.askUserToPickRepos
 * @param {(html: string, fileName: string) => Promise<void>} options.onPortfolioBuilt
 * @param {typeof fetch} [options.fetchImpl]
 */
export function createToolbox(options) {
  const fetchImpl = options.fetchImpl || fetch;
  const state = {
    profile: null,        // result of fetch_github_profile
    selectedRepos: null,  // names the user ticked
    details: {},          // repo name -> details
    stats: null,          // result of compute_skill_stats
    readLinkedIn: false,  // read_linkedin_profile succeeded
    readResume: false,    // read_resume succeeded
    portfolioHtml: null
  };

  async function github(path, accept = 'application/vnd.github+json') {
    const headers = { Accept: accept };
    if (options.githubToken) headers.Authorization = `Bearer ${options.githubToken}`;

    let response;
    try {
      response = await fetchImpl(GITHUB_API + path, { headers });
    } catch (networkError) {
      throw new ToolError(`Could not reach GitHub (${networkError.message}). Check the internet connection and try again.`);
    }

    if (response.status === 401) {
      throw new ToolError('GitHub rejected the token in Settings. Remove it (public data needs no token) or create a new one.');
    }
    if ((response.status === 403 || response.status === 429) && response.headers.get('x-ratelimit-remaining') === '0') {
      const resetSeconds = Number(response.headers.get('x-ratelimit-reset'));
      const resetTime = resetSeconds ? new Date(resetSeconds * 1000).toLocaleTimeString() : 'later';
      throw new ToolError(
        `GitHub rate limit reached (60 requests per hour without a token). Add a GitHub token in Settings, or try again after ${resetTime}.`
      );
    }
    return response;
  }

  // ---- Tool 1 ----
  async function fetch_github_profile({ username, include_forks = false }) {
    const cleanName = String(username || '').trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//i, '').replace(/\/.*$/, '');
    if (!USERNAME_PATTERN.test(cleanName)) {
      throw new ToolError(`"${username}" is not a valid GitHub username. Use letters, digits and hyphens only, e.g. "octocat".`);
    }

    const userResponse = await github(`/users/${cleanName}`);
    if (userResponse.status === 404) {
      throw new ToolError(`GitHub user "${cleanName}" was not found. Ask the user to check the spelling.`);
    }
    if (!userResponse.ok) throw new ToolError(`GitHub returned HTTP ${userResponse.status} for the profile. Try again.`);
    const user = await userResponse.json();

    const reposResponse = await github(`/users/${cleanName}/repos?per_page=100&sort=pushed`);
    if (!reposResponse.ok) throw new ToolError(`GitHub returned HTTP ${reposResponse.status} for the repository list. Try again.`);
    const allRepos = await reposResponse.json();

    const repos = allRepos
      .filter((repo) => include_forks || !repo.fork)
      .map((repo) => ({
        name: repo.name,
        description: repo.description || '',
        language: repo.language || 'unknown',
        stars: repo.stargazers_count,
        fork: repo.fork,
        topics: repo.topics || [],
        created: repo.created_at.slice(0, 10),
        last_push: (repo.pushed_at || repo.updated_at).slice(0, 10),
        url: repo.html_url
      }));

    state.profile = {
      login: user.login,
      name: user.name || user.login,
      bio: user.bio || '',
      avatar_url: user.avatar_url,
      html_url: user.html_url,
      blog: user.blog || '',
      location: user.location || '',
      company: user.company || '',
      public_repos: user.public_repos,
      repos
    };
    state.selectedRepos = null;
    state.details = {};
    state.stats = null;

    if (repos.length === 0) {
      return { ...state.profile, repos: [], note: 'This user has no public non-fork repositories. Use the resume instead, or retry with include_forks true.' };
    }
    return { ...state.profile, repos: repos.slice(0, 30), repos_shown: Math.min(30, repos.length), repos_total: repos.length };
  }

  // ---- Tool 2 (human in the loop) ----
  async function ask_user_to_select_repos({ suggested = [], message = '' }) {
    if (!state.profile) {
      throw new ToolError('No repositories loaded yet. Call fetch_github_profile first.');
    }
    if (state.profile.repos.length === 0) {
      throw new ToolError('This profile has no repositories to choose from. Continue with the resume instead.');
    }
    const known = new Set(state.profile.repos.map((repo) => repo.name));
    const validSuggestions = suggested.filter((name) => known.has(name));

    const picked = await options.askUserToPickRepos({ repos: state.profile.repos, suggested: validSuggestions, message });
    state.selectedRepos = picked.filter((name) => known.has(name));

    if (state.selectedRepos.length === 0) {
      return { selected: [], note: 'The user selected no repositories. Continue with the resume only, or stop and explain.' };
    }
    return { selected: state.selectedRepos, count: state.selectedRepos.length };
  }

  // ---- Tool 3 ----
  async function get_repo_details({ repo }) {
    if (!state.profile) throw new ToolError('No profile loaded. Call fetch_github_profile first.');
    if (!state.selectedRepos) throw new ToolError('The user has not chosen repositories yet. Call ask_user_to_select_repos first.');

    const repoName = String(repo || '').split('/').pop();
    if (!state.selectedRepos.includes(repoName)) {
      throw new ToolError(`"${repo}" was not selected by the user. Selected repos: ${state.selectedRepos.join(', ') || '(none)'}.`);
    }

    const owner = state.profile.login;
    const repoResponse = await github(`/repos/${owner}/${repoName}`);
    if (repoResponse.status === 404) throw new ToolError(`Repository ${owner}/${repoName} was not found or is private.`);
    if (!repoResponse.ok) throw new ToolError(`GitHub returned HTTP ${repoResponse.status} for ${repoName}. Try again.`);
    const info = await repoResponse.json();

    const languagesResponse = await github(`/repos/${owner}/${repoName}/languages`);
    const languages = languagesResponse.ok ? await languagesResponse.json() : {};

    let readmeExcerpt = '';
    const readmeResponse = await github(`/repos/${owner}/${repoName}/readme`, 'application/vnd.github.raw+json');
    if (readmeResponse.ok) readmeExcerpt = cleanReadme(await readmeResponse.text()).slice(0, 1200);

    const details = {
      name: info.name,
      description: info.description || '',
      homepage: info.homepage || '',
      url: info.html_url,
      topics: info.topics || [],
      stars: info.stargazers_count,
      forks: info.forks_count,
      created: info.created_at.slice(0, 10),
      last_push: (info.pushed_at || info.updated_at).slice(0, 10),
      language_bytes: languages,
      readme_excerpt: readmeExcerpt || '(no README)'
    };
    state.details[repoName] = details;
    return details;
  }

  // ---- Tool 4 ----
  async function compute_skill_stats({ resume_skills = [] } = {}) {
    const repos = Object.values(state.details);
    if (repos.length === 0 && resume_skills.length === 0) {
      throw new ToolError('Nothing to compute yet. Call get_repo_details for each selected repo first (or pass resume_skills).');
    }

    // Language share: sum bytes per language over all repos, then each / total * 100
    const bytesByLanguage = {};
    for (const repo of repos) {
      for (const [language, bytes] of Object.entries(repo.language_bytes)) {
        bytesByLanguage[language] = (bytesByLanguage[language] || 0) + bytes;
      }
    }
    const totalBytes = Object.values(bytesByLanguage).reduce((sum, bytes) => sum + bytes, 0);
    const languages = Object.entries(bytesByLanguage)
      .map(([language, bytes]) => ({ language, bytes, percent: Math.round((bytes / totalBytes) * 1000) / 10 }))
      .sort((a, b) => b.bytes - a.bytes);

    const topicCounts = {};
    for (const repo of repos) {
      for (const topic of repo.topics) topicCounts[topic] = (topicCounts[topic] || 0) + 1;
    }

    const createdDates = repos.map((repo) => repo.created).sort();
    const pushDates = repos.map((repo) => repo.last_push).sort();
    const firstActivity = createdDates[0] || null;
    const lastActivity = pushDates[pushDates.length - 1] || null;
    const mostStarred = repos.slice().sort((a, b) => b.stars - a.stars)[0];

    // Which resume skills are backed by code (language or topic match, case-insensitive)
    const codeSkills = new Set([...Object.keys(bytesByLanguage), ...Object.keys(topicCounts)].map((skill) => skill.toLowerCase()));
    const backedByCode = resume_skills.filter((skill) => codeSkills.has(skill.toLowerCase()));
    const resumeOnly = resume_skills.filter((skill) => !codeSkills.has(skill.toLowerCase()));

    state.stats = {
      repos_analysed: repos.length,
      languages,
      topics: Object.entries(topicCounts).map(([topic, count]) => ({ topic, count })).sort((a, b) => b.count - a.count),
      total_stars: repos.reduce((sum, repo) => sum + repo.stars, 0),
      first_activity: firstActivity,
      last_activity: lastActivity,
      months_active: firstActivity && lastActivity ? monthsBetween(firstActivity, lastActivity) : 0,
      most_starred: mostStarred ? { name: mostStarred.name, stars: mostStarred.stars } : null,
      resume_skills_backed_by_code: backedByCode,
      resume_skills_without_code: resumeOnly
    };
    return state.stats;
  }

  // ---- Tool 5 ----
  async function read_resume() {
    const resume = await options.getResume();
    if (!resume || !resume.text || resume.text.trim().length < 30) {
      throw new ToolError('No resume was provided. Ask the user to upload a PDF/TXT or paste the text on the page, or continue with GitHub only.');
    }
    const text = resume.text.replace(/\s+\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
    const emails = [...new Set(text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) || [])];
    const links = [...new Set(text.match(/https?:\/\/[^\s)]+|(?:www\.)?(?:linkedin\.com|github\.com)\/[^\s)]+/gi) || [])];
    const years = (text.match(/\b(19[89]\d|20[0-4]\d)\b/g) || []).map(Number);
    const earliestYear = years.length ? Math.min(...years) : null;
    const latestYear = years.length ? Math.max(...years) : null;

    state.readResume = true;
    return {
      source: resume.source,
      characters: text.length,
      emails,
      links,
      earliest_year: earliestYear,
      latest_year: latestYear,
      years_span: earliestYear && latestYear ? latestYear - earliestYear : null,
      text: text.slice(0, 7000),
      truncated: text.length > 7000
    };
  }

  // ---- Tool 6: LinkedIn "Save to PDF" export ----
  async function read_linkedin_profile() {
    const exported = options.getLinkedInExport ? await options.getLinkedInExport() : null;
    if (!exported || !exported.text || exported.text.trim().length < 30) {
      if (options.linkedinUrl) {
        return {
          url: options.linkedinUrl,
          sections: {},
          note: 'Only the profile URL is available (it is added to the page automatically). LinkedIn has no public API; ask the user to upload their profile via "More → Save to PDF" to include its content.'
        };
      }
      throw new ToolError('No LinkedIn profile was given. Ask the user for their LinkedIn URL and, to use its content, the "More → Save to PDF" export.');
    }
    const sections = splitLinkedInExport(exported.text);
    const found = Object.keys(sections).filter((name) => name !== 'header');
    if (found.length === 0) {
      throw new ToolError(`"${exported.source}" doesn't look like a LinkedIn "Save to PDF" export (no Experience/Education/Skills headings found). Upload it as the resume instead.`);
    }
    state.readLinkedIn = true;
    return { url: options.linkedinUrl || null, source: exported.source, sections_found: found, sections };
  }

  // ---- Tool 7 ----
  async function build_portfolio(content) {
    const problems = [];
    if (!content.name) problems.push('"name" is missing');
    if (!content.headline) problems.push('"headline" is missing');
    if (!content.about) problems.push('"about" is missing');
    if (!Array.isArray(content.projects)) problems.push('"projects" must be an array');
    (content.projects || []).forEach((project, index) => {
      if (!project.title) problems.push(`projects[${index}].title is missing`);
      if (!project.description) problems.push(`projects[${index}].description is missing`);
    });
    if ((content.projects || []).length === 0 && (content.experience || []).length === 0) {
      problems.push('add at least one project or one experience entry');
    }
    if (problems.length) {
      throw new ToolError(`Cannot build the portfolio: ${problems.join('; ')}. Fix these fields and call build_portfolio again.`);
    }

    const html = renderPortfolio(content, state.profile, state.stats, state.details, options.linkedinUrl,
      { linkedin: state.readLinkedIn, resume: state.readResume });
    const fileName = `portfolio-${String(content.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.html`;
    state.portfolioHtml = html;
    await options.onPortfolioBuilt(html, fileName);

    return {
      ok: true,
      file: fileName,
      size_kb: Math.round(html.length / 102.4) / 10,
      sections: ['header', 'about', 'skills', 'projects', 'experience', 'education'].filter((section) =>
        section === 'header' || section === 'about' || section === 'skills'
          ? true
          : (content[section] || []).length > 0
      ),
      projects: content.projects.length,
      categories: [...new Set(content.projects.map((project) => (project.category || '').trim() || 'Other projects'))],
      language_bars: state.stats ? state.stats.languages.length : 0,
      shown_on_page: true
    };
  }

  const implementations = {
    fetch_github_profile,
    ask_user_to_select_repos,
    get_repo_details,
    compute_skill_stats,
    read_resume,
    read_linkedin_profile,
    build_portfolio
  };

  return {
    state,
    declarations: toolDeclarations,
    async run(name, args) {
      const implementation = implementations[name];
      if (!implementation) {
        throw new ToolError(`Unknown tool "${name}". Available tools: ${Object.keys(implementations).join(', ')}.`);
      }
      return implementation(args || {});
    }
  };
}

// ---------- LinkedIn ----------

/**
 * Accepts a LinkedIn profile URL or just the ID and returns the canonical profile URL.
 * "ganeshkumar-chandrasekaran", "linkedin.com/in/ganeshkumar-chandrasekaran",
 * "https://www.linkedin.com/in/ganeshkumar-chandrasekaran/?trk=x" → "https://www.linkedin.com/in/ganeshkumar-chandrasekaran/"
 * LinkedIn has no public API, so only the link is used (profile content can't be fetched).
 */
export function normalizeLinkedIn(input) {
  const text = String(input || '').trim();
  if (!text) return '';
  const fromUrl = /linkedin\.com\/in\/([^/?#\s]+)/i.exec(text);
  const handle = fromUrl ? fromUrl[1] : text.replace(/^@/, '').replace(/^in\//i, '').replace(/\/$/, '');
  if (!/^[A-Za-z0-9_%-]{3,100}$/.test(handle)) {
    throw new ToolError(`"${text}" doesn't look like a LinkedIn profile. Use the ID from your profile URL, e.g. "jane-doe" from linkedin.com/in/jane-doe.`);
  }
  return `https://www.linkedin.com/in/${handle}/`;
}

/**
 * Splits the text of a LinkedIn "Save to PDF" export into its sections.
 * The export uses fixed headings on their own line (Contact, Top Skills, Summary, Experience, Education, …),
 * so a line that is exactly one of those headings starts a new section; everything before the first one is "header".
 */
const LINKEDIN_HEADINGS = {
  'contact': 'contact', 'top skills': 'top_skills', 'skills': 'top_skills', 'languages': 'languages',
  'certifications': 'certifications', 'licenses & certifications': 'certifications', 'honors-awards': 'honors_awards',
  'honors & awards': 'honors_awards', 'publications': 'publications', 'patents': 'patents', 'summary': 'summary',
  'about': 'summary', 'experience': 'experience', 'education': 'education', 'projects': 'projects',
  'volunteer experience': 'volunteer_experience'
};

export function splitLinkedInExport(text) {
  const sections = {};
  let current = 'header';
  for (const rawLine of String(text).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || /^Page \d+ of \d+$/i.test(line)) continue;
    const heading = LINKEDIN_HEADINGS[line.toLowerCase()];
    if (heading) {
      current = heading;
      continue;
    }
    sections[current] = sections[current] ? `${sections[current]}\n${line}` : line;
  }
  for (const name of Object.keys(sections)) sections[name] = sections[name].slice(0, 3000);
  return sections;
}

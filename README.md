# Portfolio Agent

**Live site:** https://ganeshkumar-chandrasekaran.github.io/e-portfolio-agent/ · Built with plain JavaScript (no framework, no backend)

An agentic AI **website** that builds a personal **e-portfolio** from your **GitHub projects**, your **resume** and your **LinkedIn** profile link.

You give a GitHub username (no login needed) and/or upload a resume. The LLM (**Gemini, OpenAI or Claude**, your choice) then works in a loop: it calls tools, reads their results, **asks you which repositories to include**, and finally generates the portfolio page. The page shows every step: each LLM call, its reasoning, each tool call and each result.

It is a static site: everything runs in your browser (the LLM and the GitHub API are called directly), so there's no server to deploy.

The site has two views: **🧠 Agent** (inputs and the live reasoning chain) and **📄 E-portfolio** (the generated page, full width). It switches to the portfolio when the agent finishes.

![Agent view: the agent asks you to choose repositories](docs/screenshots/01-agent-repo-picker.png)

![The generated e-portfolio](docs/screenshots/04-portfolio-profile.png)

More in [Screenshots](#screenshots).

**LinkedIn:** enter your profile URL or just the ID; it's shown on the portfolio with GitHub. LinkedIn has no public API, so the link alone can't be read. To include your LinkedIn summary, experience, education and skills, use *More → Save to PDF* on your profile and upload it in the **LinkedIn PDF** box; the agent reads it with `read_linkedin_profile`.

## Why it needs an agent

An LLM on its own can't do this without hallucinating:

- it can't see your **live GitHub data** (repos, READMEs, language byte counts),
- it can't **open your resume file**,
- it guesses at numbers like "85% Python" or "active for 5 months". Here code computes them exactly,
- it can't **create a file**,
- it doesn't know **which projects you want shown**. Here it has to stop and ask you.

## How the loop works

```
Query → LLM → tool call → tool result → LLM → tool call → tool result → … → LLM → final answer
```

Every LLM call sends the **whole history so far** (query, every model turn, every tool result). The page shows the size of that history on each call ("Sending the full history: 7 messages"). The loop lives in [`agent.js`](agent.js).

## LLM providers and models

Pick the provider in **Settings**. Each has its own key, and you choose the model from a list:

| Provider | API used | Default model | Get a key |
|---|---|---|---|
| Google Gemini | `generateContent` with function calling | `gemini-3.5-flash` | [aistudio.google.com](https://aistudio.google.com/apikey) |
| OpenAI | Responses API with function tools | `gpt-6-luna` | [platform.openai.com](https://platform.openai.com/api-keys) |
| Anthropic Claude | Messages API with tool use | `claude-sonnet-5-5` | [console.anthropic.com](https://console.anthropic.com/) |

**Load models** fetches the models your key can actually use from the provider. **Other model id…** lets you type any model name.

The agent keeps one provider-neutral history, and [`providers.js`](providers.js) converts it to each provider's format on every call: Gemini `functionResponse`, OpenAI `function_call_output`, Claude `tool_result`. The tool schemas are converted to JSON Schema for OpenAI and Claude.

## The 7 custom tools

All in [`tools.js`](tools.js). Each has a name, a described schema (converted per provider) and error messages that tell the LLM what to do next.

| # | Tool | What it does | Example error message |
|---|---|---|---|
| 1 | `fetch_github_profile(username, include_forks?)` | Public profile + repo list (language, stars, dates, topics) from the GitHub API | `GitHub user "xyz" was not found. Ask the user to check the spelling.` |
| 2 | `ask_user_to_select_repos(suggested[], message)` | **Human in the loop:** shows a checklist on the page and waits for the user's choice | `No repositories loaded yet. Call fetch_github_profile first.` |
| 3 | `get_repo_details(repo)` | README excerpt, language byte counts, topics, stars for one selected repo | `"x" was not selected by the user. Selected repos: a, b.` |
| 4 | `compute_skill_stats(resume_skills?)` | Exact language % (by bytes), topic counts, total stars, months active, and which resume skills are backed by real code | `Nothing to compute yet. Call get_repo_details for each selected repo first.` |
| 5 | `read_resume()` | Text from the uploaded PDF/TXT or pasted text, plus emails, links and year range found by regex | `No resume was provided. Ask the user to upload a PDF/TXT …` |
| 6 | `read_linkedin_profile()` | Splits your LinkedIn "Save to PDF" export into summary, experience, education, top skills, certifications | `"x.pdf" doesn't look like a LinkedIn "Save to PDF" export … Upload it as the resume instead.` |
| 7 | `build_portfolio(name, headline, about, skills, projects, experience, education, links)` | Renders the e-portfolio (profile card, projects timeline with dates from GitHub, skills, experience, education) in its own view | `Cannot build the portfolio: projects[0].title is missing. Fix these fields and call build_portfolio again.` |

## Examples: which tools the agent used

Full logs (conversation, tool calls, results) go in [`logs/`](logs/), one file per example, downloaded from the app with **Download log**.

| # | Request | Tools used (in order) | Log file |
|---|---|---|---|
| 1 | *Build my e-portfolio from my GitHub projects only.* | `fetch_github_profile` → `ask_user_to_select_repos` → `get_repo_details` (× each selected repo) → `compute_skill_stats` → `build_portfolio` | `logs/01-github-only.md` |
| 2 | *Build my e-portfolio from my resume only.* | `read_resume` → `compute_skill_stats` → `build_portfolio` | `logs/02-resume-only.md` |
| 3 | *Build my e-portfolio from GitHub and my resume. Tell me which resume skills are not yet backed by any repo.* | `fetch_github_profile` → `ask_user_to_select_repos` → `get_repo_details` (× n) → `read_resume` → `compute_skill_stats` → `build_portfolio` | `logs/03-github-and-resume.md` |
| 4 | *Build my e-portfolio from GitHub and my LinkedIn PDF.* | `fetch_github_profile` → `ask_user_to_select_repos` → `get_repo_details` (× n) → `read_linkedin_profile` → `compute_skill_stats` → `build_portfolio` | `logs/04-github-and-linkedin.md` |

> The order above is the expected flow; each log ends with a "Tools used (in order)" list showing exactly what the model called in that run.

## Screenshots

Taken from a demo run on real GitHub data.

| | |
|---|---|
| **1. The agent asks which repos to include** (human in the loop) | ![Repo picker](docs/screenshots/01-agent-repo-picker.png) |
| **2. Full reasoning chain**: every LLM call (with history size), thought, tool call and result | ![Reasoning chain](docs/screenshots/02-reasoning-chain.png) |
| **3. E-portfolio view** inside the app | ![E-portfolio view](docs/screenshots/03-eportfolio-view.png) |
| **4. Portfolio: profile card** with LinkedIn and GitHub | ![Profile](docs/screenshots/04-portfolio-profile.png) |
| **5. Portfolio: projects** with dates, areas, GitHub links and live demo | ![Projects](docs/screenshots/05-portfolio-projects.png) |
| **6. Whole portfolio page** | ![Full portfolio](docs/screenshots/06-portfolio-full.png) |

## Run it

ES modules don't load from `file://`, so serve the folder over HTTP:

- **macOS:** double-click `Start Website.command` (it starts the server and opens the page), or
- **any OS:** `npm start` (runs `node serve.mjs`, no dependencies) or `python3 -m http.server 8000`

Then open http://localhost:8000.

**Or use it online:** it's hosted on GitHub Pages at https://ganeshkumar-chandrasekaran.github.io/e-portfolio-agent/. To host your own copy, fork the repo and turn on **Settings → Pages → Deploy from a branch → main / (root)**.

## Use

1. In **Settings**, pick a provider, paste its API key and choose a model. Tick *Remember keys in this browser* only on your own machine. A GitHub token is optional: it raises GitHub's limit from 60 to 5,000 requests/hour and can fill in your username. Only public repositories are used.
2. Enter a GitHub username (or leave it empty if you added a GitHub token: the username is read from the token), optionally your LinkedIn URL or ID, and/or upload a resume (PDF or TXT), or paste resume text.
3. Pick or edit a request, then click **Run agent**.
4. When the agent asks, tick the repositories you want and click **Use selected**.
5. When the agent finishes, the **E-portfolio** view opens. Use **Open in new tab**, **Download HTML**, or **Download PDF** (opens the print dialog: choose *Save as PDF*; the page is laid out for A4 with clickable links). **← Reasoning chain** goes back.
6. Use **Download log** / **Copy log** to save the full conversation for `logs/`.

## Privacy: we never collect your API keys

- **No server of our own.** Whether you run it locally (`serve.mjs`) or on GitHub Pages, the server only delivers the site's files. Nobody behind the site receives, sees or stores your keys.
- **Keys go only to the provider you pick.** Your browser calls Google, OpenAI or Anthropic directly over HTTPS; the GitHub token goes only to `api.github.com`. This is true whether or not you save your settings.
- **Enforced, not just promised.** `index.html` sets a Content Security Policy whose `connect-src` allows only `generativelanguage.googleapis.com`, `api.openai.com`, `api.anthropic.com` and `api.github.com`. The browser blocks any other connection, so the page cannot send a key anywhere else, even by mistake.
- **Not stored by default.** Keys stay in the open page's memory only; closing or refreshing the page forgets them.
- **"Remember keys in this browser" + "Save settings"** stores the provider, keys, chosen models, GitHub token, username and LinkedIn in the browser's `localStorage` for this site, on your computer only. It is **not encrypted**, so use it only on your own computer. On GitHub Pages, that storage is shared by every page under the same `username.github.io` address.
- **"Save settings" with the box unticked** saves nothing and removes anything saved earlier. **"Forget saved data"** deletes everything the site saved in this browser.
- Downloaded logs and portfolios never contain your keys.

## Files

| File | Purpose |
|---|---|
| `index.html`, `styles.css` | The web page |
| `app.js` | UI: settings, inputs, live reasoning chain, repo picker, portfolio preview, log export |
| `agent.js` | The LLM loop and system prompt |
| `providers.js` | Gemini, OpenAI and Claude adapters, schema conversion, live model lists |
| `tools.js` | The 7 tools, their schemas, LinkedIn URL normalising and export parsing |
| `portfolio-template.js` | The e-portfolio page design |
| `log.js` | Turns the run into a Markdown log |
| `serve.mjs`, `Start Website.command` | Tiny local web server and a double-click launcher |
| `lib/` | [pdf.js](https://mozilla.github.io/pdf.js/) for reading PDF resumes |
| `tests/test-agent.mjs` | Runs the real tools against GitHub with a scripted fake LLM |
| `tests/test-providers.mjs` | Checks the Gemini, OpenAI and Claude request/response formats with scripted fakes |

## Tech

Plain HTML + JavaScript, no build step, no backend. LLM: Gemini, OpenAI or Claude, called directly from the browser. The GitHub REST API is used without login. Run the tests with `npm test`.

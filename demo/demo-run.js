// Example agent run, replayed on the page when there is no API key ("Watch an example run").
// Built from real GitHub data (the model turns are scripted). Replace it with a real run to update the example.
export default {
 "recordedOn": "2026-12-20",
 "note": "Example run built from real GitHub data; the model turns are scripted.",
 "events": [
  {
   "type": "query",
   "text": "Build my e-portfolio from my GitHub projects. Represent all my work across every area.\nGitHub username: ganeshkumar-chandrasekaran\nResume provided: no\nLinkedIn URL: https://www.linkedin.com/in/ganeshkumar-chandrasekaran/ (added to the portfolio automatically)\nLinkedIn PDF provided: no"
  },
  {
   "type": "llm_call",
   "step": 1,
   "messagesSent": 1
  },
  {
   "type": "reasoning",
   "step": 1,
   "text": "Thought: A GitHub username was given, so I start by loading the profile and the list of public repositories."
  },
  {
   "type": "tool_call",
   "step": 1,
   "name": "fetch_github_profile",
   "args": {
    "username": "ganeshkumar-chandrasekaran"
   }
  },
  {
   "type": "tool_result",
   "step": 1,
   "name": "fetch_github_profile",
   "result": {
    "login": "ganeshkumar-chandrasekaran",
    "name": "Ganeshkumar Chandrasekaran",
    "bio": "",
    "avatar_url": "https://avatars.githubusercontent.com/u/19163496?v=4",
    "html_url": "https://github.com/ganeshkumar-chandrasekaran",
    "blog": "",
    "location": "",
    "company": "",
    "public_repos": 19,
    "repos": [
     {
      "name": "ai-test-agent",
      "description": "",
      "language": "TypeScript",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2026-12-13",
      "last_push": "2026-12-13",
      "url": "https://github.com/ganeshkumar-chandrasekaran/ai-test-agent"
     },
     {
      "name": "health-records-trend-analyzer",
      "description": "Privacy-first Streamlit app to compare multiple blood test reports and analyze longitudinal health trends",
      "language": "Python",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2026-12-09",
      "last_push": "2026-12-10",
      "url": "https://github.com/ganeshkumar-chandrasekaran/health-records-trend-analyzer"
     },
     {
      "name": "spambase-classifier",
      "description": "",
      "language": "Python",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2026-08-12",
      "last_push": "2026-08-15",
      "url": "https://github.com/ganeshkumar-chandrasekaran/spambase-classifier"
     },
     {
      "name": "online-shoppers-classifier",
      "description": "Online Shoppers Purchasing Intention classifier with Streamlit app",
      "language": "Python",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2026-08-11",
      "last_push": "2026-08-12",
      "url": "https://github.com/ganeshkumar-chandrasekaran/online-shoppers-classifier"
     },
     {
      "name": "cats-dogs-predictor",
      "description": "LIVE: https://ganeshkumar-chandrasekaran.github.io/cats-dogs-predictor/ — dark orange MiniResNet cat/dog classifier",
      "language": "JavaScript",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2026-07-26",
      "last_push": "2026-07-29",
      "url": "https://github.com/ganeshkumar-chandrasekaran/cats-dogs-predictor"
     },
     {
      "name": "llm_gatewayV2",
      "description": "",
      "language": "Python",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2026-07-04",
      "last_push": "2026-07-04",
      "url": "https://github.com/ganeshkumar-chandrasekaran/llm_gatewayV2"
     },
     {
      "name": "sample-flask-application",
      "description": "",
      "language": "unknown",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2025-09-04",
      "last_push": "2025-09-04",
      "url": "https://github.com/ganeshkumar-chandrasekaran/sample-flask-application"
     },
     {
      "name": "EPAI5",
      "description": "EPAI5",
      "language": "unknown",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2024-05-29",
      "last_push": "2024-05-29",
      "url": "https://github.com/ganeshkumar-chandrasekaran/EPAI5"
     },
     {
      "name": "AI",
      "description": "",
      "language": "unknown",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2022-11-27",
      "last_push": "2022-11-27",
      "url": "https://github.com/ganeshkumar-chandrasekaran/AI"
     },
     {
      "name": "END2",
      "description": "",
      "language": "Jupyter Notebook",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2021-05-05",
      "last_push": "2021-07-17",
      "url": "https://github.com/ganeshkumar-chandrasekaran/END2"
     },
     {
      "name": "EPAI",
      "description": "",
      "language": "Python",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2020-09-06",
      "last_push": "2021-07-17",
      "url": "https://github.com/ganeshkumar-chandrasekaran/EPAI"
     },
     {
      "name": "EVA4B2",
      "description": "",
      "language": "Jupyter Notebook",
      "stars": 0,
      "fork": false,
      "topics": [],
      "created": "2020-04-18",
      "last_push": "2020-08-09",
      "url": "https://github.com/ganeshkumar-chandrasekaran/EVA4B2"
     }
    ],
    "repos_shown": 12,
    "repos_total": 12
   }
  },
  {
   "type": "llm_call",
   "step": 2,
   "messagesSent": 3
  },
  {
   "type": "reasoning",
   "step": 2,
   "text": "Thought: I must let the user choose which repositories go into the portfolio before reading their details."
  },
  {
   "type": "tool_call",
   "step": 2,
   "name": "ask_user_to_select_repos",
   "args": {
    "suggested": [
     "ai-test-agent",
     "llm_gatewayV2",
     "health-records-trend-analyzer",
     "cats-dogs-predictor",
     "spambase-classifier",
     "online-shoppers-classifier"
    ],
    "message": "I suggest these 6 repos: they cover test automation, LLM tooling, health data, computer vision and machine learning. Untick any you want to leave out."
   }
  },
  {
   "type": "user_choice",
   "selected": [
    "ai-test-agent",
    "llm_gatewayV2",
    "health-records-trend-analyzer",
    "cats-dogs-predictor",
    "spambase-classifier",
    "online-shoppers-classifier"
   ]
  },
  {
   "type": "tool_result",
   "step": 2,
   "name": "ask_user_to_select_repos",
   "result": {
    "selected": [
     "ai-test-agent",
     "llm_gatewayV2",
     "health-records-trend-analyzer",
     "cats-dogs-predictor",
     "spambase-classifier",
     "online-shoppers-classifier"
    ],
    "count": 6
   }
  },
  {
   "type": "llm_call",
   "step": 3,
   "messagesSent": 5
  },
  {
   "type": "reasoning",
   "step": 3,
   "text": "Thought: The user selected 6 repositories, so I fetch the details of each one."
  },
  {
   "type": "tool_call",
   "step": 3,
   "name": "get_repo_details",
   "args": {
    "repo": "ai-test-agent"
   }
  },
  {
   "type": "tool_result",
   "step": 3,
   "name": "get_repo_details",
   "result": {
    "name": "ai-test-agent",
    "description": "",
    "homepage": "",
    "url": "https://github.com/ganeshkumar-chandrasekaran/ai-test-agent",
    "topics": [],
    "stars": 0,
    "forks": 0,
    "created": "2026-12-13",
    "last_push": "2026-12-13",
    "language_bytes": {
     "TypeScript": 280751,
     "HTML": 41483,
     "JavaScript": 6064,
     "Shell": 3208,
     "Batchfile": 3107,
     "CSS": 1076
    },
    "readme_excerpt": "AI Test Agent From manual test cases to self-healing Playwright and Cypress tests, with requirement traceability. AI Test Agent is a desktop application that reads manual test cases from Excel/CSV, or drafts them with AI from a plain-English request. It inspects the real web application and uses an AI model to plan and write Playwright and Cypress tests. It runs them, repairs tests broken by UI changes without ever hiding a real defect , and reports every result against its requirement. Status: early-stage prototype. This is a first step toward an AI-driven desktop agent for end-to-end test generation. The core flow works end to end and has been evaluated on two demo applications. It has not yet been tried on large real-world applications, and the APIs, file formats and UI may still change. Feedback and ideas are welcome. --- Contents - Why - Highlights - How it works - Quick start - Using the desktop app - Bring your own test cases (Excel) - Let AI write the test cases - Configuration - Outputs - Evaluation: agent vs manual automation - Command line - Project structure - Testing - Safety model - Limitations and roadmap - Author --- Why Manual test cases live in spreadsheets. Turni"
   }
  },
  {
   "type": "tool_call",
   "step": 3,
   "name": "get_repo_details",
   "args": {
    "repo": "llm_gatewayV2"
   }
  },
  {
   "type": "tool_result",
   "step": 3,
   "name": "get_repo_details",
   "result": {
    "name": "llm_gatewayV2",
    "description": "",
    "homepage": "",
    "url": "https://github.com/ganeshkumar-chandrasekaran/llm_gatewayV2",
    "topics": [],
    "stars": 0,
    "forks": 0,
    "created": "2026-07-04",
    "last_push": "2026-07-04",
    "language_bytes": {
     "Python": 98950,
     "HTML": 35914,
     "Shell": 180
    },
    "readme_excerpt": "LLM Gateway V2 A multi-provider LLM gateway with auto-failover , rate limiting , MCP agent tools , prompt caching , tool calling , structured output , and a built-in mock provider for zero-config development. Works out of the box — no API keys required. The mock provider lets you test the full agent + MCP tool pipeline immediately. --- Features - 7 LLM providers — Ollama, Gemini, NVIDIA NIM, Groq, Cerebras, OpenRouter, GitHub Models - Mock provider — built-in simulated LLM for testing without API keys - MCP agent endpoint — agentic loop that connects to an MCP tool server (calculator, notes, time, temperature) - Auto-failover — if one provider is rate-limited or down, the gateway automatically tries the next - Rate limiting — RPM/RPD/TPM tracking with cooldowns per provider - Capability-aware routing — skips providers that lack required features (tools, caching, reasoning) - Prompt caching — Gemini explicit cache + implicit prefix caching for OpenAI-compatible providers - Tool calling — native tool-use translated per provider, canonical tool calls[] response - Structured output — JSON schema validation with corrective retry - Reasoning budgets — reasoning=\"off\" \"low\" \"medium\" \"high"
   }
  },
  {
   "type": "tool_call",
   "step": 3,
   "name": "get_repo_details",
   "args": {
    "repo": "health-records-trend-analyzer"
   }
  },
  {
   "type": "tool_result",
   "step": 3,
   "name": "get_repo_details",
   "result": {
    "name": "health-records-trend-analyzer",
    "description": "Privacy-first Streamlit app to compare multiple blood test reports and analyze longitudinal health trends",
    "homepage": "",
    "url": "https://github.com/ganeshkumar-chandrasekaran/health-records-trend-analyzer",
    "topics": [],
    "stars": 0,
    "forks": 0,
    "created": "2026-12-09",
    "last_push": "2026-12-10",
    "language_bytes": {
     "Python": 111703
    },
    "readme_excerpt": "Health Records Comparator & Trend Analyzer A privacy-first health records comparator that parses multiple blood test reports (PDF / CSV), tracks how every biomarker changes over time, generates plain-language Smart Findings and Body System overviews, and exports downloadable PDF reports with embedded trend graphs. Privacy First: Your health records are processed locally in memory and never sent to any external AI or cloud API. --- Two Ways to Use This App This repository provides two versions of the app so you can choose what fits your device best: 1. Offline Mobile & Desktop PWA ( docs/ — Works in Airplane Mode) - Live URL (GitHub Pages): https://ganeshkumar-chandrasekaran.github.io/health-records-trend-analyzer/ - How it works: 100% client-side HTML/JS Progressive Web App using bundled PDF.js and a Service Worker ( docs/sw.js ). - True Airplane-Mode Support: Open the link once while online (or tap Add to Home Screen on iOS/Android). After that, it works completely offline even in Airplane Mode —PDF parsing, trend graphs, Smart Findings, CSV export, and Print/Save-as-PDF all run directly on your phone or browser. 2. Streamlit Web App ( app.py — Desktop Local or Streamlit Cloud) - "
   }
  },
  {
   "type": "tool_call",
   "step": 3,
   "name": "get_repo_details",
   "args": {
    "repo": "cats-dogs-predictor"
   }
  },
  {
   "type": "tool_result",
   "step": 3,
   "name": "get_repo_details",
   "result": {
    "name": "cats-dogs-predictor",
    "description": "LIVE: https://ganeshkumar-chandrasekaran.github.io/cats-dogs-predictor/ — dark orange MiniResNet cat/dog classifier",
    "homepage": "https://ganeshkumar-chandrasekaran.github.io/cats-dogs-predictor/",
    "url": "https://github.com/ganeshkumar-chandrasekaran/cats-dogs-predictor",
    "topics": [],
    "stars": 0,
    "forks": 0,
    "created": "2026-07-26",
    "last_push": "2026-07-29",
    "language_bytes": {
     "JavaScript": 15535,
     "CSS": 6923,
     "HTML": 6674
    },
    "readme_excerpt": "Cat or Dog? — Dual Model Predictor Live site: https://ganeshkumar-chandrasekaran.github.io/cats-dogs-predictor/ On-device browser inference comparing: - Custom CNN ( model/custom cnn.onnx ) — MiniResNet trained from scratch - Transfer Learning ( model/transfer resnet18.onnx ) — ResNet18 + GAP head A MobileNet gate marks non-pet images as Neither . Photos never leave the device."
   }
  },
  {
   "type": "tool_call",
   "step": 3,
   "name": "get_repo_details",
   "args": {
    "repo": "spambase-classifier"
   }
  },
  {
   "type": "tool_result",
   "step": 3,
   "name": "get_repo_details",
   "result": {
    "name": "spambase-classifier",
    "description": "",
    "homepage": "",
    "url": "https://github.com/ganeshkumar-chandrasekaran/spambase-classifier",
    "topics": [],
    "stars": 0,
    "forks": 0,
    "created": "2026-08-12",
    "last_push": "2026-08-15",
    "language_bytes": {
     "Python": 62059,
     "Shell": 348
    },
    "readme_excerpt": "Email Spam vs Ham Classifier (UCI Spambase) This project classifies emails as spam or ham (non-spam) using the classic UCI Spambase dataset and five scikit-learn models, then serves them in a Streamlit app for interactive evaluation. Problem statement I used the UCI Spambase dataset to classify emails as spam or ham (not spam). Each email is described by word frequencies, special-character frequencies and capital-letter run statistics. I trained five models on the same 80/20 stratified hold-out and compared them using Accuracy, AUC, Precision, Recall, F1 and MCC. Decision thresholds were tuned on a validation slice of the training data (not on the test set) when that improved F1. Dataset Item Detail ------ -------- Name UCI Spambase Source https://archive.ics.uci.edu/dataset/94/spambase Raw file https://archive.ics.uci.edu/ml/machine-learning-databases/spambase/spambase.data Rows 4,601 Features 57 numeric predictors + target spam Classes ham (non-spam), spam Task Binary classification Feature groups: - Word frequencies ( word freq ): share of words matching tokens such as free , money , remove , hp , … - Character frequencies ( char freq ): share of ; , ( , [ , ! , $ , (column name"
   }
  },
  {
   "type": "tool_call",
   "step": 3,
   "name": "get_repo_details",
   "args": {
    "repo": "online-shoppers-classifier"
   }
  },
  {
   "type": "tool_result",
   "step": 3,
   "name": "get_repo_details",
   "result": {
    "name": "online-shoppers-classifier",
    "description": "Online Shoppers Purchasing Intention classifier with Streamlit app",
    "homepage": "",
    "url": "https://github.com/ganeshkumar-chandrasekaran/online-shoppers-classifier",
    "topics": [],
    "stars": 0,
    "forks": 0,
    "created": "2026-08-11",
    "last_push": "2026-08-12",
    "language_bytes": {
     "Python": 58296,
     "Shell": 348
    },
    "readme_excerpt": "Online Shoppers Purchasing Intention This project predicts whether an e-commerce browsing session ends in a purchase ( Revenue = True/False ) using the UCI Online Shoppers Purchasing Intention dataset. a. Problem statement Given session-level browsing behaviour (pages visited, time spent, bounce/exit rates, visitor type, etc.), the goal is to classify each session as purchase or no-purchase. Five models are trained on the same data, compared with Accuracy, AUC, Precision, Recall, F1 and MCC, and exposed through a Streamlit app that scores held-out test rows. b. Dataset description Item Detail ------ -------- Name UCI Online Shoppers Purchasing Intention Source https://archive.ics.uci.edu/dataset/468/online+shoppers+purchasing+intention+dataset Rows 12,330 Features 17 predictors + target Revenue Task Binary classification Feature groups: - Activity: Administrative , Administrative Duration , Informational , Informational Duration , ProductRelated , ProductRelated Duration - Engagement: BounceRates , ExitRates , PageValues , SpecialDay - Context: Month , OperatingSystems , Browser , Region , TrafficType , VisitorType , Weekend Numeric columns are scaled; Month , VisitorType and Weeke"
   }
  },
  {
   "type": "llm_call",
   "step": 4,
   "messagesSent": 7
  },
  {
   "type": "reasoning",
   "step": 4,
   "text": "Thought: I have the details of every selected repo; the language shares and time span must be computed exactly, not estimated."
  },
  {
   "type": "tool_call",
   "step": 4,
   "name": "compute_skill_stats",
   "args": {}
  },
  {
   "type": "tool_result",
   "step": 4,
   "name": "compute_skill_stats",
   "result": {
    "repos_analysed": 6,
    "languages": [
     {
      "language": "Python",
      "bytes": 331008,
      "percent": 45.2
     },
     {
      "language": "TypeScript",
      "bytes": 280751,
      "percent": 38.3
     },
     {
      "language": "HTML",
      "bytes": 84071,
      "percent": 11.5
     },
     {
      "language": "JavaScript",
      "bytes": 21599,
      "percent": 2.9
     },
     {
      "language": "CSS",
      "bytes": 7999,
      "percent": 1.1
     },
     {
      "language": "Shell",
      "bytes": 4084,
      "percent": 0.6
     },
     {
      "language": "Batchfile",
      "bytes": 3107,
      "percent": 0.4
     }
    ],
    "topics": [],
    "total_stars": 0,
    "first_activity": "2026-07-04",
    "last_activity": "2026-12-13",
    "months_active": 5,
    "most_starred": {
     "name": "ai-test-agent",
     "stars": 0
    },
    "resume_skills_backed_by_code": [],
    "resume_skills_without_code": []
   }
  },
  {
   "type": "llm_call",
   "step": 5,
   "messagesSent": 9
  },
  {
   "type": "reasoning",
   "step": 5,
   "text": "Thought: I have every fact I need; build the portfolio with all six projects grouped by area."
  },
  {
   "type": "tool_call",
   "step": 5,
   "name": "build_portfolio",
   "args": {
    "name": "Ganeshkumar Chandrasekaran",
    "headline": "AI & Software Engineer | Building Privacy-First Intelligent Applications",
    "about": "I build AI-powered tools and privacy-first applications across test automation, LLM infrastructure, computer vision and machine learning. Recent work includes a desktop agent that writes and self-heals Playwright and Cypress tests, a multi-provider LLM gateway with MCP agent tools, and apps that keep personal data on the device.",
    "skills": [
     "TypeScript",
     "Python",
     "JavaScript",
     "Playwright",
     "Cypress",
     "Streamlit",
     "scikit-learn",
     "ONNX",
     "MCP",
     "LLM APIs"
    ],
    "projects": [
     {
      "title": "AI Test Agent",
      "category": "Test automation & AI",
      "url": "https://github.com/ganeshkumar-chandrasekaran/ai-test-agent",
      "tech": [
       "TypeScript",
       "Playwright",
       "Cypress",
       "Node.js"
      ],
      "description": "Desktop application that turns manual test cases (Excel/CSV or plain English) into Playwright and Cypress tests. It inspects the real web app, runs the tests, repairs tests broken by UI changes without hiding real defects, and reports results against each requirement."
     },
     {
      "title": "LLM Gateway V2",
      "category": "LLM infrastructure",
      "url": "https://github.com/ganeshkumar-chandrasekaran/llm_gatewayV2",
      "tech": [
       "Python",
       "MCP",
       "Tool calling",
       "HTML"
      ],
      "description": "Multi-provider LLM gateway with automatic failover, rate limiting, prompt caching, tool calling and structured output, plus an MCP agent endpoint and a built-in mock provider so it works without API keys."
     },
     {
      "title": "Health Records Comparator & Trend Analyzer",
      "category": "Health data apps",
      "url": "https://github.com/ganeshkumar-chandrasekaran/health-records-trend-analyzer",
      "tech": [
       "Python",
       "Streamlit",
       "PDF parsing",
       "PWA"
      ],
      "description": "Privacy-first app that parses multiple blood test reports (PDF/CSV), tracks how each biomarker changes over time and exports PDF reports with trend graphs. Records are processed locally and never sent to an external AI or cloud API."
     },
     {
      "title": "Cat or Dog? Dual Model Predictor",
      "category": "Computer vision",
      "url": "https://github.com/ganeshkumar-chandrasekaran/cats-dogs-predictor",
      "tech": [
       "JavaScript",
       "ONNX",
       "CNN",
       "ResNet18"
      ],
      "description": "In-browser image classifier comparing a custom CNN with a transfer-learning ResNet18; a MobileNet gate marks non-pet images. Photos never leave the device."
     },
     {
      "title": "Email Spam vs Ham Classifier",
      "category": "Machine learning",
      "url": "https://github.com/ganeshkumar-chandrasekaran/spambase-classifier",
      "tech": [
       "Python",
       "scikit-learn",
       "Streamlit"
      ],
      "description": "Classifies emails as spam or ham on the UCI Spambase dataset with five scikit-learn models compared on Accuracy, AUC, Precision, Recall, F1 and MCC, served in a Streamlit app."
     },
     {
      "title": "Online Shoppers Purchasing Intention",
      "category": "Machine learning",
      "url": "https://github.com/ganeshkumar-chandrasekaran/online-shoppers-classifier",
      "tech": [
       "Python",
       "scikit-learn",
       "Streamlit"
      ],
      "description": "Predicts whether an e-commerce session ends in a purchase from browsing behaviour, comparing five models and scoring held-out sessions in a Streamlit app."
     }
    ]
   }
  },
  {
   "type": "tool_result",
   "step": 5,
   "name": "build_portfolio",
   "result": {
    "ok": true,
    "file": "portfolio-ganeshkumar-chandrasekaran.html",
    "size_kb": 23.5,
    "sections": [
     "header",
     "about",
     "skills",
     "projects"
    ],
    "projects": 6,
    "categories": [
     "Test automation & AI",
     "LLM infrastructure",
     "Health data apps",
     "Computer vision",
     "Machine learning"
    ],
    "language_bars": 7,
    "shown_on_page": true
   }
  },
  {
   "type": "llm_call",
   "step": 6,
   "messagesSent": 11
  },
  {
   "type": "final",
   "step": 6,
   "text": "Your e-portfolio is ready with 6 projects across 5 areas. Languages by code size: Python 45.2%, TypeScript 38.3%, HTML 11.5%. Active for 5 months (2026-07-04 to 2026-12-13), 0 stars in total. Your LinkedIn and GitHub links are on the profile card."
  }
 ],
 "portfolio": {
  "html": "<!DOCTYPE html>\n<html lang=\"en\" data-theme=\"classic\" data-mode=\"light\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>E-Portfolio: Ganeshkumar Chandrasekaran</title>\n<style>\n  /* ---------- Themes ----------\n     Every colour on the page comes from these variables.\n     data-theme picks the accent colours, data-mode picks light or dark. Both are set on <html>. */\n  :root, [data-theme=\"classic\"] { --accent:#2f6fde; --accent-2:#3d4fa8; }\n  [data-theme=\"emerald\"] { --accent:#0f9d72; --accent-2:#0b6e57; }\n  [data-theme=\"violet\"]  { --accent:#7c4ddb; --accent-2:#5b3fb0; }\n  [data-theme=\"sunset\"]  { --accent:#e0673a; --accent-2:#b4472a; }\n  [data-theme=\"slate\"]   { --accent:#475569; --accent-2:#1e293b; }\n  :root, [data-mode=\"light\"] { --ink:#1f2430; --muted:#5f6675; --text-2:#3b4150; --line:#e6e8ee; --page:#f5f6f8; --card:#fff; --soft:#e9eaee; --green:#2e9d4e; }\n  [data-mode=\"dark\"] { --ink:#e8eaf0; --muted:#a3aab8; --text-2:#c9cdd6; --line:#2d3341; --page:#11141b; --card:#1a1e28; --soft:#2a303d; --green:#2f9e57; }\n  [data-mode=\"dark\"][data-theme=\"slate\"] { --accent:#94a3b8; --accent-2:#64748b; }\n  :root { --banner:color-mix(in srgb, var(--accent) 13%, var(--card)); --tint:color-mix(in srgb, var(--accent) 9%, var(--card)); --tint-line:color-mix(in srgb, var(--accent) 30%, var(--card)); }\n\n  * { box-sizing:border-box; }\n  body { margin:0; font:15px/1.55 Inter,system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif; color:var(--ink); background:var(--page); }\n  a { color:var(--accent); text-decoration:none; }\n  a:hover { text-decoration:underline; }\n  svg { width:20px; height:20px; flex:none; }\n\n  .topbar { position:sticky; top:0; z-index:5; display:grid; grid-template-columns:1fr auto 1fr; align-items:center; height:60px; padding:0 20px; background:var(--card); border-bottom:1px solid var(--line); }\n  .topbar .title { font-weight:600; font-size:14px; letter-spacing:.04em; text-transform:uppercase; }\n\n  .wrap { max-width:1024px; margin:24px auto 48px; padding:0 16px; }\n  .profile { background:var(--card); border:1px solid var(--line); border-radius:4px; overflow:hidden; margin-bottom:24px; }\n  .banner { position:relative; height:230px; background:var(--banner); overflow:hidden; display:grid; place-items:center; }\n  .banner::before, .banner::after { content:\"\"; position:absolute; border-radius:50%; border:28px solid color-mix(in srgb, var(--accent) 8%, transparent); }\n  .banner::before { width:380px; height:380px; left:50%; top:50%; transform:translate(-50%,-50%); }\n  .banner::after { width:220px; height:220px; left:50%; top:50%; transform:translate(-50%,-50%); border-width:18px; }\n  .banner .chev { position:absolute; width:90px; height:90px; border-top:26px solid color-mix(in srgb, var(--accent) 14%, transparent); border-right:26px solid color-mix(in srgb, var(--accent) 14%, transparent); }\n  .banner .chev.a { left:28px; top:18px; } .banner .chev.b { right:28px; bottom:22px; }\n  .banner-text { position:relative; z-index:1; max-width:820px; padding:0 32px; text-align:center; }\n  .banner h2 { margin:0; font-size:clamp(26px,4.4vw,46px); line-height:1.15; font-weight:800; letter-spacing:-.02em; }\n  .banner p { margin:12px 0 0; font-size:clamp(15px,1.8vw,19px); color:var(--accent-2); font-weight:500; }\n\n  .identity { position:relative; padding:0 24px 22px; }\n  .avatar-wrap { position:relative; width:96px; height:96px; margin-top:-48px; }\n  .avatar-wrap .avatar { position:absolute; inset:0; margin-top:0; }\n  .avatar { width:96px; height:96px; border-radius:50%; border:4px solid var(--card); background:var(--card); object-fit:cover; box-shadow:0 1px 4px rgba(0,0,0,.12); }\n  .avatar.initials { display:grid; place-items:center; background:var(--accent-2); color:#fff; font-size:32px; font-weight:700; }\n  .identity-top { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; flex-wrap:wrap; }\n  .identity h1 { margin:10px 0 4px; font-size:32px; line-height:1.2; }\n  .side { display:flex; flex-direction:column; align-items:flex-end; gap:12px; margin-top:16px; }\n  .verified { white-space:nowrap; display:inline-flex; align-items:center; gap:6px; padding:3px 6px 3px 12px; background:var(--green); color:#fff; border-radius:999px; font-size:13px; font-weight:500; }\n  .verified svg { width:18px; height:18px; }\n  .cta { display:inline-block; padding:9px 18px; background:var(--accent); color:#fff; border-radius:4px; font-size:13px; font-weight:700; letter-spacing:.03em; text-transform:uppercase; box-shadow:0 2px 4px color-mix(in srgb, var(--accent) 30%, transparent); }\n  .cta:hover { text-decoration:none; background:var(--accent-2); }\n  .headline { color:var(--accent); font-weight:600; margin:8px 0 2px; }\n  .period { font-size:14px; margin-bottom:10px; }\n  .link-row { display:flex; align-items:center; gap:10px; margin:6px 0; font-size:15px; word-break:break-all; }\n  .link-row svg rect, .link-row svg > path:only-child, .project-links svg > path:only-child { fill:var(--ink); }\n  .link-row svg rect + path { fill:var(--card); }   /* the \"in\" of the LinkedIn icon */\n\n  .card { background:var(--card); border:1px solid var(--line); border-radius:4px; padding:22px 24px; margin-bottom:24px; }\n  .card > h2 { display:flex; align-items:center; gap:10px; margin:0 0 4px; padding-bottom:14px; border-bottom:1px solid var(--line); font-size:20px; font-weight:600; color:var(--accent-2); }\n  [data-mode=\"dark\"] .card > h2, [data-mode=\"dark\"] .banner p { color:color-mix(in srgb, var(--accent) 70%, #fff); }\n  .card > h2 svg { width:22px; height:22px; }\n  .card > p { margin:14px 0 0; }\n  .areas { display:flex; flex-wrap:wrap; gap:8px; margin:14px 0 0; }\n  .area { padding:4px 12px; border:1px solid var(--tint-line); border-radius:999px; background:var(--tint); color:var(--accent-2); font-size:13px; }\n  [data-mode=\"dark\"] .area { color:var(--ink); }\n  .entry { padding:18px 0; border-bottom:1px solid var(--line); }\n  .entry:last-child { border-bottom:0; padding-bottom:4px; }\n  .when { font-size:11px; font-weight:600; letter-spacing:.04em; color:var(--muted); text-transform:uppercase; }\n  .entry h3 { margin:4px 0 8px; font-size:20px; font-weight:600; }\n  .entry h3 a { color:var(--ink); }\n  .meta { font-size:14px; margin-bottom:6px; }\n  .entry p { margin:0; color:var(--text-2); font-size:14px; }\n  .project-links { display:flex; flex-wrap:wrap; gap:8px 18px; margin-top:10px; font-size:14px; }\n  .project-links a { display:inline-flex; align-items:center; gap:6px; }\n  .project-links svg { width:18px; height:18px; }\n  .entry h4 { margin:16px 0 10px; font-size:15px; font-weight:600; }\n  .pills { display:flex; flex-wrap:wrap; gap:8px; }\n  .pill { padding:6px 12px; background:var(--soft); border-radius:999px; font-size:13px; }\n  .stats-line { color:var(--muted); font-size:14px; margin:14px 0 10px; }\n  .bar-row { display:grid; grid-template-columns:140px 1fr 56px; gap:12px; align-items:center; margin:8px 0; font-size:14px; }\n  .bar { height:8px; background:var(--soft); border-radius:4px; overflow:hidden; }\n  .bar span { display:block; height:100%; background:var(--accent); border-radius:4px; }\n  .value { text-align:right; color:var(--muted); font-variant-numeric:tabular-nums; }\n  .card .pills { margin-top:14px; }\n\n  .footer { padding:16px 20px; background:var(--accent-2); color:#fff; font-size:14px; text-align:center; }\n\n  /* Print / \"Save as PDF\": A4, always light (dark pages waste ink), colours kept, no cards split awkwardly */\n  @page { size:A4; margin:12mm 10mm; }\n  @media print {\n    :root, [data-mode] { --ink:#1f2430; --muted:#5f6675; --text-2:#3b4150; --line:#e6e8ee; --page:#fff; --card:#fff; --soft:#e9eaee; }\n    [data-theme=\"slate\"] { --accent:#475569; --accent-2:#1e293b; }\n    [data-mode] .card > h2, [data-mode] .banner p { color:var(--accent-2); }\n    [data-mode] .area { color:var(--accent-2); }\n    body { background:#fff; -webkit-print-color-adjust:exact; print-color-adjust:exact; font-size:13px; }\n    .topbar { position:static; height:auto; padding:0 0 8px; border:0; }\n    .wrap { max-width:none; margin:0; padding:0; }\n    .profile, .card { margin-bottom:14px; box-shadow:none; }\n    .banner { height:170px; }\n    .card > h2, .entry, .bar-row, .identity { break-inside:avoid; }\n    .card-user, .card-chart, .card-school { break-inside:avoid; }   /* short cards stay on one page */\n    .identity-top { flex-wrap:nowrap; }\n    .side { align-items:flex-end; margin-top:16px; }\n    .cta { display:none; }                                          /* the links are already on the card */\n    .card > h2 { break-after:avoid; }\n    .footer { background:none; color:var(--muted); padding:8px 0 0; }\n  }\n  @media (max-width:640px) {\n    .topbar { grid-template-columns:1fr; height:auto; padding:10px 16px; gap:2px; }\n    .side { align-items:flex-start; margin-top:8px; }\n    .bar-row { grid-template-columns:100px 1fr 48px; }\n  }\n</style>\n</head>\n<body>\n  <header class=\"topbar\">\n    <div></div>\n    <div class=\"title\">E-Portfolio: Ganeshkumar Chandrasekaran</div>\n    <div></div>\n  </header>\n\n  <main class=\"wrap\">\n    <section class=\"profile\">\n      <div class=\"banner\">\n        <span class=\"chev a\"></span><span class=\"chev b\"></span>\n        <div class=\"banner-text\">\n          <h2>AI &amp; Software Engineer</h2>\n          <p>Building Privacy-First Intelligent Applications</p>\n        </div>\n      </div>\n      <div class=\"identity\">\n        <div class=\"identity-top\">\n          <div>\n            <div class=\"avatar-wrap\"><div class=\"avatar initials\">GC</div><img class=\"avatar photo\" src=\"https://avatars.githubusercontent.com/u/19163496?v=4\" alt=\"Ganeshkumar Chandrasekaran\" onerror=\"this.remove()\"></div>\n            <h1>Ganeshkumar Chandrasekaran</h1>\n          </div>\n          <div class=\"side\">\n            <span class=\"verified\" title=\"Facts on this page were collected by tools from GitHub\">Verified from GitHub <svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\" fill=\"#fff\"/><path fill=\"#2e9d4e\" d=\"m10 15.6-3.6-3.6L5 13.4l5 5 9-9-1.4-1.4z\"/></svg></span>\n            <a class=\"cta\" href=\"https://github.com/ganeshkumar-chandrasekaran\" target=\"_blank\" rel=\"noopener\">View GitHub</a>\n          </div>\n        </div>\n        <div class=\"headline\">AI &amp; Software Engineer | Building Privacy-First Intelligent Applications</div>\n        <div class=\"period\">Jul 2026 - Dec 2026</div>\n        <div class=\"link-row\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect width=\"24\" height=\"24\" rx=\"4\" fill=\"#3a4a6b\"/><path fill=\"#fff\" d=\"M7 9.5h2.4V18H7zM8.2 5.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM11 9.5h2.3v1.2c.4-.7 1.3-1.4 2.6-1.4 2.6 0 3.1 1.7 3.1 4V18h-2.4v-4.1c0-1 0-2.2-1.4-2.2s-1.6 1-1.6 2.1V18H11z\"/></svg><a href=\"https://www.linkedin.com/in/ganeshkumar-chandrasekaran/\" target=\"_blank\" rel=\"noopener\">https://www.linkedin.com/in/ganeshkumar-chandrasekaran/</a></div><div class=\"link-row\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#3a4a6b\" d=\"M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.6-1.2-1.6-1-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z\"/></svg><a href=\"https://github.com/ganeshkumar-chandrasekaran\" target=\"_blank\" rel=\"noopener\">https://github.com/ganeshkumar-chandrasekaran</a></div>\n      </div>\n    </section>\n\n    \n    <section class=\"card card-user\">\n      <h2><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z\"/></svg><span>About</span></h2>\n      <p>I build AI-powered tools and privacy-first applications across test automation, LLM infrastructure, computer vision and machine learning. Recent work includes a desktop agent that writes and self-heals Playwright and Cypress tests, a multi-provider LLM gateway with MCP agent tools, and apps that keep personal data on the device.</p>\n    </section>\n\n    \n    <section class=\"card card-book\">\n      <h2><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 3v5l2.5-1.5L12 10V5H7z\"/></svg><span>Projects <small style=\"color:var(--muted);font-weight:400;font-size:15px\">· 6</small></span></h2>\n      \n      <div class=\"areas\"><span class=\"area\">Test automation &amp; AI · 1</span><span class=\"area\">Health data apps · 1</span><span class=\"area\">Machine learning · 2</span><span class=\"area\">Computer vision · 1</span><span class=\"area\">LLM infrastructure · 1</span></div>\n      \n      <article class=\"entry\">\n        <div class=\"when\">DEC 2026</div>\n        <h3><a href=\"https://github.com/ganeshkumar-chandrasekaran/ai-test-agent\" target=\"_blank\" rel=\"noopener\">AI Test Agent</a></h3>\n        <div class=\"meta\"><strong>Area:</strong> Test automation &amp; AI</div>\n        <p>Desktop application that turns manual test cases (Excel/CSV or plain English) into Playwright and Cypress tests. It inspects the real web app, runs the tests, repairs tests broken by UI changes without hiding real defects, and reports results against each requirement.</p>\n        <div class=\"project-links\">\n          <a href=\"https://github.com/ganeshkumar-chandrasekaran/ai-test-agent\" target=\"_blank\" rel=\"noopener\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#3a4a6b\" d=\"M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.6-1.2-1.6-1-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z\"/></svg><span>github.com/ganeshkumar-chandrasekaran/ai-test-agent</span></a>\n          \n        </div>\n        <h4>Skills &amp; Tools Covered</h4><div class=\"pills\"><span class=\"pill\">TypeScript</span><span class=\"pill\">Playwright</span><span class=\"pill\">Cypress</span><span class=\"pill\">Node.js</span></div>\n      </article>\n      <article class=\"entry\">\n        <div class=\"when\">DEC 2026</div>\n        <h3><a href=\"https://github.com/ganeshkumar-chandrasekaran/health-records-trend-analyzer\" target=\"_blank\" rel=\"noopener\">Health Records Comparator &amp; Trend Analyzer</a></h3>\n        <div class=\"meta\"><strong>Area:</strong> Health data apps</div>\n        <p>Privacy-first app that parses multiple blood test reports (PDF/CSV), tracks how each biomarker changes over time and exports PDF reports with trend graphs. Records are processed locally and never sent to an external AI or cloud API.</p>\n        <div class=\"project-links\">\n          <a href=\"https://github.com/ganeshkumar-chandrasekaran/health-records-trend-analyzer\" target=\"_blank\" rel=\"noopener\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#3a4a6b\" d=\"M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.6-1.2-1.6-1-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z\"/></svg><span>github.com/ganeshkumar-chandrasekaran/health-records-trend-analyzer</span></a>\n          \n        </div>\n        <h4>Skills &amp; Tools Covered</h4><div class=\"pills\"><span class=\"pill\">Python</span><span class=\"pill\">Streamlit</span><span class=\"pill\">PDF parsing</span><span class=\"pill\">PWA</span></div>\n      </article>\n      <article class=\"entry\">\n        <div class=\"when\">AUG 2026</div>\n        <h3><a href=\"https://github.com/ganeshkumar-chandrasekaran/spambase-classifier\" target=\"_blank\" rel=\"noopener\">Email Spam vs Ham Classifier</a></h3>\n        <div class=\"meta\"><strong>Area:</strong> Machine learning</div>\n        <p>Classifies emails as spam or ham on the UCI Spambase dataset with five scikit-learn models compared on Accuracy, AUC, Precision, Recall, F1 and MCC, served in a Streamlit app.</p>\n        <div class=\"project-links\">\n          <a href=\"https://github.com/ganeshkumar-chandrasekaran/spambase-classifier\" target=\"_blank\" rel=\"noopener\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#3a4a6b\" d=\"M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.6-1.2-1.6-1-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z\"/></svg><span>github.com/ganeshkumar-chandrasekaran/spambase-classifier</span></a>\n          \n        </div>\n        <h4>Skills &amp; Tools Covered</h4><div class=\"pills\"><span class=\"pill\">Python</span><span class=\"pill\">scikit-learn</span><span class=\"pill\">Streamlit</span></div>\n      </article>\n      <article class=\"entry\">\n        <div class=\"when\">AUG 2026</div>\n        <h3><a href=\"https://github.com/ganeshkumar-chandrasekaran/online-shoppers-classifier\" target=\"_blank\" rel=\"noopener\">Online Shoppers Purchasing Intention</a></h3>\n        <div class=\"meta\"><strong>Area:</strong> Machine learning</div>\n        <p>Predicts whether an e-commerce session ends in a purchase from browsing behaviour, comparing five models and scoring held-out sessions in a Streamlit app.</p>\n        <div class=\"project-links\">\n          <a href=\"https://github.com/ganeshkumar-chandrasekaran/online-shoppers-classifier\" target=\"_blank\" rel=\"noopener\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#3a4a6b\" d=\"M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.6-1.2-1.6-1-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z\"/></svg><span>github.com/ganeshkumar-chandrasekaran/online-shoppers-classifier</span></a>\n          \n        </div>\n        <h4>Skills &amp; Tools Covered</h4><div class=\"pills\"><span class=\"pill\">Python</span><span class=\"pill\">scikit-learn</span><span class=\"pill\">Streamlit</span></div>\n      </article>\n      <article class=\"entry\">\n        <div class=\"when\">JUL 2026</div>\n        <h3><a href=\"https://github.com/ganeshkumar-chandrasekaran/cats-dogs-predictor\" target=\"_blank\" rel=\"noopener\">Cat or Dog? Dual Model Predictor</a></h3>\n        <div class=\"meta\"><strong>Area:</strong> Computer vision</div>\n        <p>In-browser image classifier comparing a custom CNN with a transfer-learning ResNet18; a MobileNet gate marks non-pet images. Photos never leave the device.</p>\n        <div class=\"project-links\">\n          <a href=\"https://github.com/ganeshkumar-chandrasekaran/cats-dogs-predictor\" target=\"_blank\" rel=\"noopener\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#3a4a6b\" d=\"M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.6-1.2-1.6-1-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z\"/></svg><span>github.com/ganeshkumar-chandrasekaran/cats-dogs-predictor</span></a>\n          <a href=\"https://ganeshkumar-chandrasekaran.github.io/cats-dogs-predictor/\" target=\"_blank\" rel=\"noopener\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#3a4a6b\" d=\"M10.6 13.4a1 1 0 0 0 1.4 0l4-4a3 3 0 1 0-4.2-4.2l-1.2 1.2 1.4 1.4 1.2-1.2a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 0 0 1.4zm2.8-2.8a1 1 0 0 0-1.4 0l-4 4a3 3 0 1 0 4.2 4.2l1.2-1.2-1.4-1.4-1.2 1.2a1 1 0 1 1-1.4-1.4l4-4a1 1 0 0 0 0-1.4z\"/></svg><span>Live demo</span></a>\n        </div>\n        <h4>Skills &amp; Tools Covered</h4><div class=\"pills\"><span class=\"pill\">JavaScript</span><span class=\"pill\">ONNX</span><span class=\"pill\">CNN</span><span class=\"pill\">ResNet18</span></div>\n      </article>\n      <article class=\"entry\">\n        <div class=\"when\">JUL 2026</div>\n        <h3><a href=\"https://github.com/ganeshkumar-chandrasekaran/llm_gatewayV2\" target=\"_blank\" rel=\"noopener\">LLM Gateway V2</a></h3>\n        <div class=\"meta\"><strong>Area:</strong> LLM infrastructure</div>\n        <p>Multi-provider LLM gateway with automatic failover, rate limiting, prompt caching, tool calling and structured output, plus an MCP agent endpoint and a built-in mock provider so it works without API keys.</p>\n        <div class=\"project-links\">\n          <a href=\"https://github.com/ganeshkumar-chandrasekaran/llm_gatewayV2\" target=\"_blank\" rel=\"noopener\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#3a4a6b\" d=\"M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.6-1.2-1.6-1-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z\"/></svg><span>github.com/ganeshkumar-chandrasekaran/llm_gatewayV2</span></a>\n          \n        </div>\n        <h4>Skills &amp; Tools Covered</h4><div class=\"pills\"><span class=\"pill\">Python</span><span class=\"pill\">MCP</span><span class=\"pill\">Tool calling</span><span class=\"pill\">HTML</span></div>\n      </article>\n    </section>\n\n    \n    <section class=\"card card-chart\">\n      <h2><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M4 20h16v2H2V2h2v18zm3-2V10h3v8H7zm5 0V5h3v13h-3zm5 0v-6h3v6h-3z\"/></svg><span>Skills</span></h2>\n      \n      <div class=\"stats-line\">6 repositories · 0 stars · active 5 months</div>\n        <div class=\"bar-row\">\n          <span>Python</span>\n          <span class=\"bar\"><span style=\"width:45.2%\"></span></span>\n          <span class=\"value\">45.2%</span>\n        </div>\n        <div class=\"bar-row\">\n          <span>TypeScript</span>\n          <span class=\"bar\"><span style=\"width:38.3%\"></span></span>\n          <span class=\"value\">38.3%</span>\n        </div>\n        <div class=\"bar-row\">\n          <span>HTML</span>\n          <span class=\"bar\"><span style=\"width:11.5%\"></span></span>\n          <span class=\"value\">11.5%</span>\n        </div>\n        <div class=\"bar-row\">\n          <span>JavaScript</span>\n          <span class=\"bar\"><span style=\"width:2.9%\"></span></span>\n          <span class=\"value\">2.9%</span>\n        </div>\n        <div class=\"bar-row\">\n          <span>CSS</span>\n          <span class=\"bar\"><span style=\"width:1.1%\"></span></span>\n          <span class=\"value\">1.1%</span>\n        </div>\n        <div class=\"bar-row\">\n          <span>Shell</span>\n          <span class=\"bar\"><span style=\"width:0.6%\"></span></span>\n          <span class=\"value\">0.6%</span>\n        </div>\n        <div class=\"bar-row\">\n          <span>Batchfile</span>\n          <span class=\"bar\"><span style=\"width:0.4%\"></span></span>\n          <span class=\"value\">0.4%</span>\n        </div>\n      <div class=\"pills\"><span class=\"pill\">TypeScript</span><span class=\"pill\">Python</span><span class=\"pill\">JavaScript</span><span class=\"pill\">Playwright</span><span class=\"pill\">Cypress</span><span class=\"pill\">Streamlit</span><span class=\"pill\">scikit-learn</span><span class=\"pill\">ONNX</span><span class=\"pill\">MCP</span><span class=\"pill\">LLM APIs</span></div>\n    </section>\n\n    \n    \n  </main>\n\n  <footer class=\"footer\">© 2026 Ganeshkumar Chandrasekaran</footer>\n</body>\n</html>",
  "fileName": "portfolio-ganeshkumar-chandrasekaran.html"
 }
};

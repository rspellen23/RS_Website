/* ─────────────────────────────────────────────────────────────────────────────
   Site Guide: a rule-based chat assistant that walks visitors around the site.

   - Lives outside <main>, so it survives SPA navigation (like the audio player).
   - Injects its own <style> into <body> (not <head>), because the router swaps
     the first <head> style on every navigation.
   - Navigates through window._rsGo (js/router.js) so the music keeps playing.
   - No AI service, no network calls. Everything it knows is in PROJECTS below.

   Content rule: no em-dashes in any visitor-facing text.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  if (document.getElementById('rsGuide')) return;

  // ── Knowledge ─────────────────────────────────────────────────────────────
  var CATEGORIES = {
    ai:        { label: 'AI',              words: ['ai', 'artificial intelligence', 'genai', 'llm', 'machine learning'] },
    elearning: { label: 'E-Learning',      words: ['elearning', 'e learning', 'online course', 'online courses', 'course', 'courses', 'training', 'instructional design', 'storyline', 'rise'] },
    uiux:      { label: 'UI/UX',           words: ['ui', 'ux', 'uiux', 'ui ux', 'user experience', 'user interface', 'website', 'websites', 'web design', 'wireframe', 'wireframes', 'prototype', 'prototypes'] },
    motion:    { label: 'Motion Graphics', words: ['motion', 'motion graphics', 'animation', 'animations', 'animated', 'video', 'videos', 'after effects', 'trailer'] }
  };

  var PROJECTS = [
    { id: 'att', url: 'att-collaborate.html', title: 'AT&T Collaborate', cat: 'uiux', year: 2016, client: 'AT&T',
      blurb: 'an enterprise communications platform redesign plus an instructional demo video',
      names: ['att', 'at and t', 'collaborate', 'att collaborate'],
      words: ['enterprise', 'communications', 'key system', 'emulation', 'administrator', 'admin', 'telecom'],
      tools: [] },
    { id: 'shepherd', url: 'shepherd-center.html', title: 'Shepherd Center Website Redesign', cat: 'uiux', year: 2017, client: 'Shepherd Center',
      blurb: 'a research driven website redesign for a rehabilitation hospital',
      names: ['shepherd', 'shepherd center'],
      words: ['hospital', 'healthcare', 'health', 'medical', 'rehab', 'rehabilitation', 'interview', 'interviews', 'research', 'redesign', 'paper prototype'],
      tools: [] },
    { id: 'segmentation', url: 'ai-segmentation.html', title: 'AI-Powered Customer Segmentation', cat: 'ai', year: 2025, client: 'Cox Business',
      blurb: 'nine AI conversational simulations for sales reps to practice with AI personas',
      names: ['segmentation', 'customer segmentation', 'cox business'],
      words: ['conversation', 'conversational', 'conversation design', 'simulation', 'simulations', 'persona', 'personas', 'chatbot', 'roleplay', 'role play', 'sales', 'skills gym'],
      tools: ['surge9', 'copilot', 'photoshop', 'synthesia', 'sharepoint', 'office'] },
    { id: 'genai', url: 'generative-ai-foundations.html', title: 'Generative AI Foundations', cat: 'ai', year: 2025, client: 'First Tech Federal Credit Union',
      blurb: 'a 15 lesson self paced course on using generative AI responsibly at work',
      names: ['generative ai', 'generative', 'genai foundations', 'ai foundations', 'foundations'],
      words: ['ai literacy', 'literacy', 'prompt', 'prompting', 'responsible ai', 'credit union', 'first tech', 'banking', 'finance'],
      tools: ['copilot', 'chatgpt', 'photoshop', 'rise', 'after effects', 'illustrator'] },
    { id: 'copilot', url: 'copilot-in-action.html', title: 'Microsoft Copilot in Action at First Tech', cat: 'ai', year: 2025, client: 'First Tech Federal Credit Union',
      blurb: 'a motion graphics awareness video introducing Microsoft Copilot to employees',
      names: ['copilot', 'microsoft copilot', 'copilot in action'],
      words: ['awareness', 'campaign', 'productivity', 'credit union', 'first tech', 'microsoft'],
      tools: ['after effects', 'premiere', 'illustrator', 'photoshop'] },
    { id: 'alc', url: 'account-life-cycle.html', title: 'Account Life Cycle', cat: 'elearning', year: 2023, client: 'Veeam',
      blurb: 'an interactive course mapping the customer journey across six teams',
      names: ['account life cycle', 'account lifecycle', 'life cycle', 'lifecycle'],
      words: ['customer journey', 'journey', 'onboarding', 'new hire', 'retention', 'lead generation', 'veeam'],
      tools: ['rise', 'illustrator', 'photoshop', 'after effects'] },
    { id: 'intapp', url: 'intapp-dms.html', title: 'Intapp DMS', cat: 'elearning', year: 2026, client: "PKF O'Connor Davies",
      blurb: 'a systems training course on document governance after a DMS migration',
      names: ['intapp', 'intapp dms', 'dms', 'pkf', 'oconnor davies', 'o connor davies'],
      words: ['document', 'documents', 'document management', 'governance', 'retention policy', 'migration', 'systems training', 'software training', 'tax', 'accounting'],
      tools: ['rise', 'illustrator', 'after effects', 'photoshop'] },
    { id: 'discovery', url: 'technical-discovery.html', title: 'Technical Discovery & Next Steps', cat: 'elearning', year: 2023, client: 'Veeam',
      blurb: 'a scenario based Storyline course on consultative sales discovery',
      names: ['technical discovery', 'discovery', 'next steps'],
      words: ['sales', 'presales', 'sales enablement', 'scenario', 'scenario based', 'branching', 'consultative', 'discovery form', 'veeam'],
      tools: ['storyline', 'illustrator', 'photoshop', 'powerpoint'] },
    { id: 'coc', url: 'cox-code-of-conduct.html', title: '2026 Cox Code of Conduct', cat: 'elearning', year: 2025, client: 'Cox Enterprises',
      blurb: 'a story driven compliance course with an interactive Vault experience',
      names: ['code of conduct', 'cox code of conduct', 'conduct'],
      words: ['compliance', 'ethics', 'ethical', 'policy', 'vault', 'safety', 'responsible ai', 'team project', 'cox enterprises'],
      tools: ['storyline', 'illustrator', 'photoshop', 'after effects', 'copilot', 'claude', 'synthesia'] },
    { id: 'pinocchio', url: 'pinocchio-vampire-slayer.html', title: 'Pinocchio: Vampire Slayer', cat: 'motion', year: 2014, client: 'Van Jensen',
      blurb: 'a cinematic trailer and motion comic for a graphic novel',
      names: ['pinocchio', 'vampire', 'vampire slayer', 'van jensen'],
      words: ['motion comic', 'comic', 'comics', 'graphic novel', 'book trailer', 'cinematic', 'sound design', 'horror'],
      tools: ['after effects', 'premiere', 'photoshop', 'audition'] },
    { id: 'discount', url: 'cox-employee-discount.html', title: 'Cox Mobile Employee Discount Campaign', cat: 'motion', year: 2024, client: 'Cox Communications',
      blurb: 'an animated promo video explaining a new employee benefit',
      names: ['employee discount', 'discount', 'cox mobile'],
      words: ['benefit', 'benefits', 'promo', 'promotional', 'announcement', 'internal communications', 'voiceover', 'phone', 'mobile'],
      tools: ['after effects', 'premiere', 'photoshop', 'wellsaid'] },
    { id: 'ice', url: 'bulk-in-ice.html', title: 'Bulk in ICE Launch Campaign', cat: 'motion', year: 2024, client: 'Cox Communications',
      blurb: 'a change management sizzle video for a major workflow update',
      names: ['bulk in ice', 'bulk', 'ice'],
      words: ['sizzle', 'sizzle reel', 'change management', 'launch', 'workflow', 'residential sales', 'hype'],
      tools: ['after effects', 'photoshop'] }
  ];

  // Shared client word: "cox" should list every Cox project.
  var CLIENT_GROUPS = [
    { words: ['cox'], label: 'Cox', ids: ['segmentation', 'coc', 'discount', 'ice'] },
    { words: ['veeam'], label: 'Veeam', ids: ['alc', 'discovery'] },
    { words: ['first tech', 'credit union'], label: 'First Tech', ids: ['genai', 'copilot'] }
  ];

  var TOOL_NAMES = {
    'after effects': 'Adobe After Effects', 'premiere': 'Adobe Premiere Pro', 'photoshop': 'Adobe Photoshop',
    'illustrator': 'Adobe Illustrator', 'audition': 'Adobe Audition', 'storyline': 'Articulate Storyline 360',
    'rise': 'Articulate Rise 360', 'copilot': 'Microsoft Copilot', 'chatgpt': 'ChatGPT', 'claude': 'Claude',
    'synthesia': 'Synthesia', 'surge9': 'Surge9', 'wellsaid': 'WellSaid Labs', 'sharepoint': 'SharePoint',
    'powerpoint': 'PowerPoint', 'office': 'Microsoft Office'
  };
  var TOOL_ALIASES = { 'ae': 'after effects', 'premiere pro': 'premiere', 'articulate': 'storyline', 'storyline 360': 'storyline', 'rise 360': 'rise', 'wellsaid labs': 'wellsaid', 'surge 9': 'surge9', 'chat gpt': 'chatgpt', 'gpt': 'chatgpt' };

  var SECTIONS = {
    about:        { url: 'index.html#about',        say: "Here's a bit about Raymond.",                words: ['about', 'about raymond', 'about you', 'who', 'who is', 'bio', 'biography', 'background', 'story', 'yourself', 'raymond', 'resume', 'experience', 'profile'] },
    contact:      { url: 'index.html#contact',      say: 'Here is how to get in touch with Raymond.',  words: ['contact', 'email', 'hire', 'hiring', 'reach', 'touch', 'get in touch', 'message', 'linkedin', 'connect', 'available', 'availability', 'work together', 'talk'] },
    awards:       { url: 'index.html#awards',       say: "Here are Raymond's awards.",                 words: ['award', 'awards', 'recognition', 'won', 'winning', 'honors', 'accolades'] },
    capabilities: { url: 'index.html#capabilities', say: 'Here is what Raymond can do.',               words: ['capabilities', 'capability', 'skills', 'skill', 'services', 'expertise', 'specialty', 'specialties', 'what can', 'what do you do', 'offer'] },
    home:         { url: 'index.html',              say: 'Back to the top of the homepage.',          words: ['home', 'homepage', 'top', 'start', 'beginning', 'main page'] }
  };

  // Music: the song list itself lives in js/player.js (window._rsAP.tracks).
  // These are extra words visitors might use for each song, by playlist position.
  // 'storyline' is also a tool name, so it only counts as a song request when
  // the message is clearly about music ("play storyline").
  var SONG_WORDS = [
    ['me you peace', 'me and you peace', 'me you', 'peace'],
    ['storyline', 'poeticsid', 'poetic sid'],
    ['squeeze', 'junk'],
    ['goat', 'leo'],
    ['prayer not a player', 'prayer', 'instrumental']
  ];
  var MUSIC_NOUNS = ['music', 'song', 'songs', 'track', 'tracks', 'tune', 'tunes', 'audio', 'soundtrack', 'beat', 'beats', 'artist', 'singer', 'sings', 'jam', 'playlist', 'tracklist', 'whats playing', 'what is playing', 'now playing', 'b noize', 'bnoize'];
  var MUSIC_SOLO = ['play', 'pause', 'stop', 'resume', 'unpause', 'mute', 'unmute', 'skip', 'next', 'previous'];
  var MUSIC_LIST = ['playlist', 'songs', 'tracks', 'tracklist', 'track list', 'list', 'all the music', 'what else'];
  var MUSIC_NEXT = ['skip', 'next', 'another', 'different', 'change', 'new song', 'something else'];
  var MUSIC_PREV = ['previous', 'last song', 'go back', 'back a song', 'before'];
  var MUSIC_PAUSE = ['pause', 'stop', 'off', 'turn off', 'quiet', 'silence', 'mute', 'kill'];
  var MUSIC_RESTART = ['restart', 'start over', 'from the beginning', 'from the top', 'again', 'replay'];
  var MUSIC_PLAY = ['play', 'start', 'on', 'turn on', 'listen', 'resume', 'unpause', 'unmute', 'hear', 'put on'];
  var MUSIC_INFO = ['what', 'whats', 'who', 'which', 'name', 'title', 'artist', 'called', 'singer', 'sings'];

  var WORK_WORDS =['work', 'portfolio', 'projects', 'project', 'case study', 'case studies', 'examples', 'samples', 'show me'];
  var RANDOM_WORDS = ['surprise', 'random', 'anything', 'pick one', 'favorite', 'best', 'recommend'];
  var GREET_WORDS = ['hi', 'hello', 'hey', 'yo', 'sup', 'howdy', 'good morning', 'good afternoon', 'good evening'];
  var HELP_WORDS = ['help', 'menu', 'options', 'what can you do', 'lost', 'confused'];
  var THANKS_WORDS = ['thanks', 'thank you', 'thx', 'ty', 'cool', 'great', 'awesome', 'nice', 'perfect'];

  // ── Text helpers ──────────────────────────────────────────────────────────
  function norm(s) {
    return (' ' + String(s).toLowerCase()
      .replace(/&/g, 'and').replace(/['’]/g, '').replace(/at and t/g, 'att')
      .replace(/e-learning/g, 'elearning').replace(/ui\/ux/g, 'ui ux')
      .replace(/[^a-z0-9]+/g, ' ').trim() + ' ');
  }
  function has(text, phrase) { return text.indexOf(' ' + norm(phrase).trim() + ' ') !== -1; }
  function hasAny(text, list) { for (var i = 0; i < list.length; i++) if (has(text, list[i])) return true; return false; }
  function byId(id) { for (var i = 0; i < PROJECTS.length; i++) if (PROJECTS[i].id === id) return PROJECTS[i]; return null; }
  function currentProject() {
    var file = location.pathname.split('/').pop();
    for (var i = 0; i < PROJECTS.length; i++) if (PROJECTS[i].url === file) return PROJECTS[i];
    return null;
  }
  function inCat(cat) { return PROJECTS.filter(function (p) { return p.cat === cat; }); }

  // ── Styles ────────────────────────────────────────────────────────────────
  var css = [
    '.rsg-launch{position:fixed;left:28px;bottom:28px;z-index:300;display:flex;align-items:center;gap:10px;padding:12px 18px 12px 14px;border-radius:999px;border:1px solid var(--border-hi);background:var(--card);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);color:var(--text);font:600 13px/1 Inter,-apple-system,Arial,sans-serif;letter-spacing:.01em;cursor:pointer;box-shadow:0 8px 40px rgba(0,0,0,.28),0 0 0 1px var(--border);transition:transform .2s ease,border-color .2s ease,opacity .25s ease}',
    '.rsg-launch:hover{border-color:var(--accent);transform:translateY(-2px)}',
    '.rsg-launch:focus-visible,.rsg-x:focus-visible,.rsg-chip:focus-visible,.rsg-send:focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
    '.rsg-launch-ico{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0269ed,#5c2eed);color:#fff;box-shadow:0 0 14px rgba(2,105,237,.55)}',
    '.rsg-launch-ico svg{width:15px;height:15px}',
    '.rsg-open .rsg-launch{opacity:0;pointer-events:none;transform:translateY(8px)}',
    '.rsg-panel{position:fixed;left:28px;bottom:28px;z-index:301;width:360px;max-width:calc(100vw - 32px);height:520px;max-height:calc(100vh - 120px);display:flex;flex-direction:column;border-radius:18px;border:1px solid var(--border-hi);background:var(--card);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:0 18px 60px rgba(0,0,0,.4),0 0 0 1px var(--border);overflow:hidden;font-family:Inter,-apple-system,Arial,sans-serif;color:var(--text);opacity:0;transform:translateY(14px) scale(.98);transform-origin:bottom left;pointer-events:none;visibility:hidden;transition:opacity .25s ease,transform .25s ease,visibility 0s linear .25s}',
    '.rsg-open .rsg-panel{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .25s ease,transform .25s ease}',
    '.rsg-panel::before{content:"";position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--accent),#5c2eed)}',
    '.rsg-head{display:flex;align-items:center;gap:10px;padding:16px 16px 14px;border-bottom:1px solid var(--border)}',
    '.rsg-head .rsg-launch-ico{width:32px;height:32px}',
    '.rsg-title{flex:1;min-width:0}',
    '.rsg-title b{display:block;font-size:13px;font-weight:700}',
    '.rsg-title span{display:block;font-size:11px;color:var(--muted);margin-top:3px}',
    '.rsg-x{width:30px;height:30px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--muted);cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.rsg-x:hover{color:var(--text);border-color:var(--border-hi)}',
    '.rsg-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}',
    '.rsg-msg{max-width:86%;padding:10px 13px;border-radius:14px;font-size:13px;line-height:1.5;animation:rsg-in .25s ease}',
    '.rsg-bot{align-self:flex-start;background:var(--accent-lo);border:1px solid var(--border-hi);border-bottom-left-radius:4px}',
    '.rsg-user{align-self:flex-end;background:var(--accent);color:#fff;border-bottom-right-radius:4px}',
    '.rsg-chips{display:flex;flex-wrap:wrap;gap:6px;animation:rsg-in .25s ease}',
    '.rsg-chip{padding:7px 12px;border-radius:999px;border:1px solid var(--border-hi);background:transparent;color:var(--text);font:500 12px/1.2 Inter,-apple-system,Arial,sans-serif;cursor:pointer;text-align:left;transition:background .2s ease,border-color .2s ease,color .2s ease}',
    '.rsg-chip:hover{background:var(--accent);border-color:var(--accent);color:#fff}',
    '.rsg-chip small{opacity:.65;font-weight:400;margin-left:4px}',
    '.rsg-typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;border-radius:14px;background:var(--accent-lo);border:1px solid var(--border-hi)}',
    '.rsg-typing i{width:6px;height:6px;border-radius:50%;background:var(--accent);animation:rsg-dot 1s infinite ease-in-out}',
    '.rsg-typing i:nth-child(2){animation-delay:.15s}.rsg-typing i:nth-child(3){animation-delay:.3s}',
    '.rsg-form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--border)}',
    '.rsg-input{flex:1;min-width:0;padding:10px 14px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);font:13px Inter,-apple-system,Arial,sans-serif;outline:none}',
    '.rsg-input:focus{border-color:var(--accent)}',
    '.rsg-input::placeholder{color:var(--muted)}',
    '.rsg-send{width:38px;height:38px;flex-shrink:0;border-radius:50%;border:none;background:var(--accent);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.rsg-send svg{width:15px;height:15px}',
    '@keyframes rsg-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@keyframes rsg-dot{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}',
    /* Landing nudge: a callout with a bobbing arrow that points at the launcher, plus a pulse ring on it */
    '.rsg-nudge{position:fixed;left:28px;bottom:128px;z-index:302;width:300px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:18px 18px 16px;border-radius:16px;border:1px solid var(--border-hi);background:var(--card);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:0 18px 60px rgba(0,0,0,.4),0 0 0 1px var(--border),0 0 46px rgba(2,105,237,.28);font-family:Inter,-apple-system,Arial,sans-serif;color:var(--text);opacity:0;visibility:hidden;transform:translateY(14px) scale(.96);transform-origin:bottom left;transition:opacity .4s ease,transform .45s cubic-bezier(.2,.9,.3,1.25),visibility 0s linear .45s}',
    '.rsg-nudge.show{opacity:1;visibility:visible;transform:none;transition:opacity .4s ease,transform .45s cubic-bezier(.2,.9,.3,1.25)}',
    '.rsg-nudge::before{content:"";position:absolute;top:0;left:16px;right:16px;height:2px;border-radius:2px;background:linear-gradient(90deg,var(--accent),#5c2eed)}',
    '.rsg-nudge-tag{display:inline-flex;align-items:center;gap:6px;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}',
    '.rsg-nudge-tag i{width:6px;height:6px;border-radius:50%;background:var(--accent);box-shadow:0 0 8px var(--accent)}',
    '.rsg-nudge h4{margin:8px 0 6px;font-size:16px;font-weight:700;letter-spacing:-.01em}',
    '.rsg-nudge p{margin:0;font-size:13px;line-height:1.55;color:var(--muted)}',
    '.rsg-nudge-actions{display:flex;align-items:center;gap:8px;margin-top:14px}',
    '.rsg-nudge-go{padding:9px 16px;border-radius:999px;border:none;background:var(--accent);color:#fff;font:600 12px/1 Inter,-apple-system,Arial,sans-serif;cursor:pointer;box-shadow:0 4px 18px rgba(2,105,237,.45)}',
    '.rsg-nudge-go:hover{filter:brightness(1.12)}',
    '.rsg-nudge-later{padding:9px 10px;border:none;background:transparent;color:var(--muted);font:500 12px/1 Inter,-apple-system,Arial,sans-serif;cursor:pointer}',
    '.rsg-nudge-later:hover{color:var(--text)}',
    '.rsg-nudge-go:focus-visible,.rsg-nudge-later:focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
    '.rsg-nudge-arrow{position:absolute;left:16px;bottom:-44px;width:24px;height:36px;color:var(--accent);filter:drop-shadow(0 0 6px rgba(2,105,237,.7));animation:rsg-bob 1.1s ease-in-out infinite}',
    '.rsg-launch::before{content:"";position:absolute;inset:-1px;border-radius:inherit;pointer-events:none}',
    '.rsg-nudging .rsg-launch{border-color:var(--accent)}',
    '.rsg-nudging .rsg-launch::before{animation:rsg-ring 1.6s ease-out infinite}',
    '@keyframes rsg-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(7px)}}',
    '@keyframes rsg-ring{0%{box-shadow:0 0 0 0 rgba(2,105,237,.65)}100%{box-shadow:0 0 0 18px rgba(2,105,237,0)}}',
    '@media (max-width:600px){.rsg-launch{left:16px;bottom:16px;padding:10px}.rsg-launch-txt{display:none}.rsg-panel{left:16px;right:16px;bottom:16px;width:auto;height:70vh}.rsg-nudge{left:16px;bottom:112px}.rsg-nudge-arrow{left:12px}}',
    '@media (prefers-reduced-motion:reduce){.rsg-msg,.rsg-chips{animation:none}.rsg-panel,.rsg-launch,.rsg-nudge{transition:none}.rsg-log{scroll-behavior:auto}.rsg-nudge-arrow,.rsg-nudging .rsg-launch::before{animation:none}.rsg-nudging .rsg-launch::before{box-shadow:0 0 0 4px rgba(2,105,237,.35)}}'
  ].join('\n');

  var ICON_SPARK = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" opacity=".7"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  // ── DOM ───────────────────────────────────────────────────────────────────
  var style = document.createElement('style');
  style.id = 'rsGuideStyle';
  style.textContent = css;
  document.body.appendChild(style);

  var root = document.createElement('div');
  root.id = 'rsGuide';
  root.innerHTML =
    '<button class="rsg-launch" type="button" aria-haspopup="dialog" aria-controls="rsgPanel">' +
      '<span class="rsg-launch-ico">' + ICON_SPARK + '</span><span class="rsg-launch-txt">Ask the Guide</span>' +
    '</button>' +
    '<div class="rsg-panel" id="rsgPanel" role="dialog" aria-label="Site guide">' +
      '<div class="rsg-head">' +
        '<span class="rsg-launch-ico">' + ICON_SPARK + '</span>' +
        '<div class="rsg-title"><b>Site Guide</b><span>Tell me what you want to see</span></div>' +
        '<button class="rsg-x" type="button" aria-label="Close guide">' + ICON_X + '</button>' +
      '</div>' +
      '<div class="rsg-log" role="log" aria-live="polite"></div>' +
      '<form class="rsg-form" autocomplete="off">' +
        '<input class="rsg-input" type="text" placeholder="Try &quot;show me AI work&quot;" aria-label="Message the guide" maxlength="200">' +
        '<button class="rsg-send" type="submit" aria-label="Send">' + ICON_SEND + '</button>' +
      '</form>' +
    '</div>';
  document.body.appendChild(root);

  var launch = root.querySelector('.rsg-launch');
  var closeBtn = root.querySelector('.rsg-x');
  var log = root.querySelector('.rsg-log');
  var form = root.querySelector('.rsg-form');
  var input = root.querySelector('.rsg-input');
  var started = false;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Open / close ──────────────────────────────────────────────────────────
  function open() {
    root.classList.add('rsg-open');
    try { sessionStorage.setItem('rs-guide-open', '1'); } catch (e) {}
    if (!started) { started = true; greet(); }
    setTimeout(function () { input.focus(); }, 60);
  }
  function close() {
    root.classList.remove('rsg-open');
    try { sessionStorage.removeItem('rs-guide-open'); } catch (e) {}
    launch.focus();
  }
  launch.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('rsg-open')) {
      var lb = document.getElementById('lightbox');
      if (lb && lb.classList.contains('open')) return; // let the lightbox close first
      close();
    }
  }, true); // capture: runs before the lightbox handler, so one Escape closes only the lightbox

  // ── Rendering ─────────────────────────────────────────────────────────────
  function scrollDown() { log.scrollTop = log.scrollHeight; }
  function addMsg(text, who) {
    var d = document.createElement('div');
    d.className = 'rsg-msg ' + (who === 'user' ? 'rsg-user' : 'rsg-bot');
    d.textContent = text;
    log.appendChild(d);
    scrollDown();
  }
  // chips: [{ label, note?, run: fn }]
  function addChips(chips) {
    if (!chips || !chips.length) return;
    var wrap = document.createElement('div');
    wrap.className = 'rsg-chips';
    chips.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'rsg-chip';
      b.textContent = c.label;
      if (c.note) { var s = document.createElement('small'); s.textContent = c.note; b.appendChild(s); }
      b.addEventListener('click', function () { addMsg(c.label, 'user'); c.run(); });
      wrap.appendChild(b);
    });
    log.appendChild(wrap);
    scrollDown();
  }
  // Bot reply with a short typing pause so it reads like a conversation.
  function say(text, chips, then) {
    var t = document.createElement('div');
    t.className = 'rsg-typing';
    t.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(t);
    scrollDown();
    setTimeout(function () {
      t.remove();
      addMsg(text, 'bot');
      addChips(chips);
      if (then) then();
    }, reduced ? 0 : 420);
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  function go(url) {
    if (window._rsGo) return window._rsGo(url);
    location.href = url;
    return Promise.resolve();
  }
  function goProject(p) {
    say('Taking you to ' + p.title + ', ' + p.blurb + '.', afterProjectChips(p), function () { go(p.url); });
  }
  function goSection(key) {
    var s = SECTIONS[key];
    say(s.say, mainChips(key), function () { go(s.url); });
  }
  function goCategory(cat) {
    var list = inCat(cat);
    say('Here is the ' + CATEGORIES[cat].label + ' work. Pick one and I will take you there.', projectChips(list), function () {
      go('index.html#work').then(function () { setTimeout(function () { filterWork(cat); }, 80); });
    });
  }
  function goAllWork() {
    say('Here is all of Raymond\'s work. You can also narrow it down by type.', categoryChips(), function () {
      go('index.html#work').then(function () { setTimeout(function () { filterWork('all'); }, 80); });
    });
  }
  // Click the matching filter tab on the homepage work section.
  function filterWork(cat) {
    var tab = document.querySelector('.work-tab[data-filter="' + cat + '"]');
    if (tab) tab.click();
    var w = document.getElementById('work');
    if (w) w.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }

  // ── Music ─────────────────────────────────────────────────────────────────
  // Drives the existing audio player (#audioEl). Its own listeners keep the
  // play/pause icon and saved state in sync, so we only call play/pause.
  function audioEl() { return document.getElementById('audioEl'); }
  function AP() { return window._rsAP && window._rsAP.tracks ? window._rsAP : null; }
  function track() {
    var p = AP();
    if (p) return p.current();
    var shown = document.querySelector('.ap-title');
    return { title: shown ? shown.textContent.trim() : 'this track', artist: '' };
  }
  function nameOf(t) { return t.title + (t.artist ? ' by ' + t.artist : ''); }
  function songName() { return nameOf(track()); }
  function position() {
    var p = AP();
    return p ? ' (song ' + (p.index() + 1) + ' of ' + p.tracks.length + ')' : '';
  }
  // Which playlist song a message names, or -1. 'storyline' needs music context.
  function findSong(t, musicContext) {
    var p = AP();
    if (!p) return -1;
    for (var i = 0; i < p.tracks.length; i++) {
      var words = (SONG_WORDS[i] || []).concat([p.tracks[i].title]);
      for (var j = 0; j < words.length; j++) {
        if (!has(t, words[j])) continue;
        if (norm(words[j]).trim() === 'storyline' && !musicContext) continue;
        return i;
      }
    }
    return -1;
  }
  // Must run directly inside the click/submit handler: browsers only allow
  // audio to start from a user action, so this cannot wait for the typing delay.
  function playMusic(fromStart) {
    var a = audioEl();
    if (!a) return Promise.reject(new Error('no audio'));
    if (fromStart) a.currentTime = 0;
    return a.play();
  }
  function musicChips() {
    var a = audioEl();
    if (!a) return mainChips('music');
    var playing = !a.paused;
    var c = [playing ? { label: 'Pause music', run: musicPause } : { label: 'Play music', run: musicPlay }];
    if (AP()) c.push({ label: 'Next song', run: musicNext });
    c.push({ label: "What's playing?", run: musicInfo });
    if (AP()) c.push({ label: 'See the playlist', run: musicList });
    return c;
  }
  function blocked() {
    say("Your browser blocked the music from starting. Press the play button on the player in the bottom right corner and it'll start.", musicChips());
  }
  function musicPlaySong(i) {
    var p = AP();
    if (!p) return musicPlay();
    if (p.index() === i && !audioEl().paused) return say("That's the one playing right now: " + nameOf(p.tracks[i]) + '. Enjoy!', musicChips());
    var go = p.index() === i ? playMusic(false) : p.playTrack(i); // same song, paused: resume instead of restarting
    go.then(function () {
      say('Now playing ' + nameOf(p.tracks[i]) + position() + '.', musicChips());
    }, blocked);
  }
  function musicNext() {
    var p = AP();
    if (!p) return say("There's only one song on this page.", musicChips());
    p.playTrack(p.index() + 1).then(function () {
      say('Skipping ahead. Now playing ' + songName() + position() + '.', musicChips());
    }, blocked);
  }
  function musicPrev() {
    var p = AP();
    if (!p) return musicRestart();
    p.playTrack(p.index() - 1).then(function () {
      say('Going back. Now playing ' + songName() + position() + '.', musicChips());
    }, blocked);
  }
  function musicList() {
    var p = AP();
    if (!p) return musicInfo();
    var cur = p.index(), playing = !audioEl().paused;
    say('Here is the playlist. It plays in this order and loops back to the start. Pick a song to play it.',
      p.tracks.map(function (t, i) {
        return { label: (i + 1) + '. ' + t.title, note: t.artist + (i === cur && playing ? ', playing' : ''), run: function () { musicPlaySong(i); } };
      }));
  }
  function musicPlay() {
    var a = audioEl();
    if (!a) return say("This page doesn't have a music player, sorry.", mainChips('music'));
    if (!a.paused) return say("It's already playing: " + songName() + '. Enjoy!', musicChips());
    playMusic(false).then(function () {
      say('Now playing ' + songName() + position() + '. You can pause or skip anytime from the player in the corner, or just ask me.', musicChips());
    }, blocked);
  }
  function musicPause() {
    var a = audioEl();
    if (!a) return say("This page doesn't have a music player, sorry.", mainChips('music'));
    if (a.paused) return say("The music is already paused. Want me to start it?", musicChips());
    a.pause();
    say('Paused ' + track().title + '.', musicChips());
  }
  function musicRestart() {
    var a = audioEl();
    if (!a) return say("This page doesn't have a music player, sorry.", mainChips('music'));
    playMusic(true).then(function () {
      say('Starting ' + songName() + ' from the beginning.', musicChips());
    }, function () {
      say("I rewound it, but your browser needs you to press play on the player in the bottom right corner.", musicChips());
    });
  }
  function musicInfo() {
    var a = audioEl();
    if (!a) return say("This page doesn't have a music player, sorry.", mainChips('music'));
    var t = track();
    var when = t.year ? ', released in ' + t.year : '';
    if (!a.paused) say("You're listening to " + nameOf(t) + when + position() + '.', musicChips());
    else say('Up next is ' + nameOf(t) + when + position() + ". The music is paused right now. Want to hear it?", musicChips());
  }
  function musicMenu() {
    var a = audioEl(), p = AP();
    if (!a) return say("This page doesn't have a music player, sorry.", mainChips('music'));
    var count = p ? 'a ' + p.tracks.length + ' song playlist' : 'a soundtrack';
    if (!a.paused) say('This site has ' + count + '. Now playing ' + songName() + position() + '. Want to skip, pause, or see the playlist?', musicChips());
    else say('This site has ' + count + ', starting with ' + songName() + '. Want me to start it?', musicChips());
  }
  function isMusicRequest(t) {
    if (hasAny(t, MUSIC_NOUNS)) return true;
    var words = t.trim().split(' ');
    if (words.length <= 3 && hasAny(t, MUSIC_SOLO) && !hasAny(t, ['video', 'trailer', 'course', 'demo', 'project', 'projects', 'case study', 'work', 'page', 'one'])) return true;
    // A song name on its own ("squeeze", "play goat"). 'storyline' alone stays a tool search.
    return findSong(t, has(t, 'play') || has(t, 'listen')) !== -1;
  }
  function handleMusic(t) {
    if (hasAny(t, MUSIC_LIST) && !has(t, 'next') && !has(t, 'song by')) return musicList();
    var song = findSong(t, true);
    if (song !== -1 && !(hasAny(t, MUSIC_PAUSE) && !has(t, 'unmute'))) return musicPlaySong(song);
    if (hasAny(t, MUSIC_PREV)) return musicPrev();
    if (hasAny(t, MUSIC_NEXT)) return musicNext();
    if (hasAny(t, MUSIC_RESTART)) return musicRestart();
    if (hasAny(t, MUSIC_PAUSE) && !has(t, 'unmute')) return musicPause();
    if (hasAny(t, MUSIC_INFO)) return musicInfo();
    if (hasAny(t, MUSIC_PLAY)) return musicPlay();
    say('I can play, pause or skip songs, show you the playlist, or tell you what song is on. What would you like?', musicChips());
  }

  // ── Chip sets ─────────────────────────────────────────────────────────────
  function mainChips(skip) {
    var c = [
      { key: 'work', label: 'Show me the work', run: goAllWork },
      { key: 'about', label: 'About Raymond', run: function () { goSection('about'); } },
      { key: 'awards', label: 'Awards', run: function () { goSection('awards'); } },
      { key: 'capabilities', label: 'Capabilities', run: function () { goSection('capabilities'); } },
      { key: 'contact', label: 'Contact', run: function () { goSection('contact'); } },
      { key: 'music', label: 'Music', run: function () { musicMenu(); } },
      { key: 'random', label: 'Surprise me', run: goRandom }
    ];
    return c.filter(function (x) { return x.key !== skip; });
  }
  function categoryChips() {
    return Object.keys(CATEGORIES).map(function (k) {
      return { label: CATEGORIES[k].label, note: String(inCat(k).length), run: function () { goCategory(k); } };
    });
  }
  function projectChips(list) {
    return list.map(function (p) {
      return { label: p.title, note: String(p.year), run: function () { goProject(p); } };
    });
  }
  function afterProjectChips(p) {
    return [
      { label: 'More like this', run: function () { moreLike(p); } },
      { label: 'Show all work', run: goAllWork },
      { label: 'Contact Raymond', run: function () { goSection('contact'); } }
    ];
  }
  function moreLike(p) {
    var others = inCat(p.cat).filter(function (x) { return x.id !== p.id; });
    say('More ' + CATEGORIES[p.cat].label + ' work like ' + p.title + ':', projectChips(others));
  }
  function goRandom() {
    var cur = currentProject();
    var pool = PROJECTS.filter(function (p) { return !cur || p.id !== cur.id; });
    goProject(pool[Math.floor(Math.random() * pool.length)]);
  }

  // ── Greeting ──────────────────────────────────────────────────────────────
  function greet() {
    var cur = currentProject();
    if (cur) {
      say("Hi! I'm Raymond's site guide. You're looking at " + cur.title + '. Want to see more like it, or go somewhere else?',
        [{ label: 'More like this', run: function () { moreLike(cur); } }].concat(mainChips()));
    } else {
      say("Hi! I'm Raymond's site guide. I can take you anywhere on the site. Pick an option or just type what you're looking for, like \"Cox projects\", \"After Effects\", or \"play some music\".",
        mainChips());
    }
  }

  // ── Understanding typed messages ──────────────────────────────────────────
  function respond(raw) {
    var t = norm(raw);
    if (!t.trim()) return;

    // 0. Music requests come first: "play" must start the song inside this
    //    submit handler, before any typing delay.
    if (isMusicRequest(t)) return handleMusic(t);

    // 1. Score projects by name, client, keywords and tools.
    var scored = PROJECTS.map(function (p) {
      var s = 0;
      p.names.forEach(function (w) { if (has(t, w)) s += 4; });
      if (has(t, p.client)) s += 3;
      p.words.forEach(function (w) { if (has(t, w)) s += 1; });
      return { p: p, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });

    // 2. Client groups ("cox", "veeam").
    var group = null;
    CLIENT_GROUPS.forEach(function (g) { if (!group && hasAny(t, g.words)) group = g; });

    // 3. Tools.
    var tool = null;
    Object.keys(TOOL_ALIASES).forEach(function (a) { if (!tool && has(t, a)) tool = TOOL_ALIASES[a]; });
    Object.keys(TOOL_NAMES).forEach(function (k) { if (!tool && has(t, k)) tool = k; });

    // 4. Categories.
    var cat = null;
    Object.keys(CATEGORIES).forEach(function (k) { if (!cat && hasAny(t, CATEGORIES[k].words)) cat = k; });

    // 5. Sections.
    var section = null;
    ['contact', 'awards', 'capabilities', 'about', 'home'].forEach(function (k) { if (!section && hasAny(t, SECTIONS[k].words)) section = k; });

    var top = scored[0];
    var strong = top && top.s >= 4 && (!scored[1] || scored[1].s < top.s);

    // A clear single project wins, unless the name is also a tool and they asked about the tool.
    if (strong && !(tool && /\b(use|uses|used|using|with|built in|made in|tool|tools)\b/.test(t))) return goProject(top.p);

    if (group) {
      var gl = group.ids.map(byId);
      return say("Raymond has done " + gl.length + ' projects for ' + group.label + '. Which one?', projectChips(gl));
    }

    if (tool) {
      var tl = PROJECTS.filter(function (p) { return p.tools.indexOf(tool) !== -1; });
      if (tl.length === 1) return goProject(tl[0]);
      if (tl.length) return say('Raymond used ' + TOOL_NAMES[tool] + ' on ' + tl.length + ' projects:', projectChips(tl));
    }

    if (cat) return goCategory(cat);

    if (scored.length >= 2 && top.s === scored[1].s) {
      return say('A few projects match that. Which one?', projectChips(scored.slice(0, 5).map(function (x) { return x.p; })));
    }
    if (top) return goProject(top.p);

    if (section) return goSection(section);
    if (hasAny(t, RANDOM_WORDS)) return goRandom();
    if (hasAny(t, WORK_WORDS)) return goAllWork();
    if (hasAny(t, THANKS_WORDS)) return say("Happy to help! Anything else you'd like to see?", mainChips());
    if (hasAny(t, HELP_WORDS) || hasAny(t, GREET_WORDS)) {
      return say('I can take you to any project, a type of work like AI or Motion Graphics, or a part of the homepage. Try one of these:', mainChips());
    }
    if (/\b(more like this|similar|next)\b/.test(t) && currentProject()) return moreLike(currentProject());

    say("I'm not sure where that is yet. I'm a simple guide, so short requests work best, like \"motion graphics\", \"Veeam\", or \"contact\". Here are some places I can take you:", mainChips());
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim();
    if (!v) return;
    addMsg(v, 'user');
    input.value = '';
    respond(v);
  });

  // Reopen if it was open before a full page load.
  try { if (sessionStorage.getItem('rs-guide-open') === '1') open(); } catch (e) {}

  // ── Landing nudge ─────────────────────────────────────────────────────────
  // Once per browser session: after the intro loader finishes, a callout pops
  // up with an arrow pointing at the launcher, which pulses. It goes away after
  // NUDGE_MS, or when the visitor opens the guide or dismisses it.
  var NUDGE_DELAY = 1200, NUDGE_MS = 10000;
  var nudge = document.createElement('div');
  nudge.className = 'rsg-nudge';
  nudge.setAttribute('role', 'status');
  nudge.innerHTML =
    '<span class="rsg-nudge-tag"><i></i>New</span>' +
    '<h4>Meet your tour guide</h4>' +
    '<p>Not sure where to start? I can show you projects, find work by skill or client, and even play some music.</p>' +
    '<div class="rsg-nudge-actions">' +
      '<button class="rsg-nudge-go" type="button">Show me around</button>' +
      '<button class="rsg-nudge-later" type="button">Maybe later</button>' +
    '</div>' +
    '<svg class="rsg-nudge-arrow" viewBox="0 0 24 36" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v30M4 24l8 8 8-8"/></svg>';
  root.appendChild(nudge);

  var nudgeTimer = null;
  function hideNudge() {
    clearTimeout(nudgeTimer);
    nudge.classList.remove('show');
    root.classList.remove('rsg-nudging');
  }
  function showNudge() {
    if (root.classList.contains('rsg-open')) return;
    try { sessionStorage.setItem('rs-guide-nudged', '1'); } catch (e) {}
    nudge.classList.add('show');
    root.classList.add('rsg-nudging');
    nudgeTimer = setTimeout(hideNudge, NUDGE_MS);
  }
  nudge.querySelector('.rsg-nudge-go').addEventListener('click', function () { hideNudge(); open(); });
  nudge.querySelector('.rsg-nudge-later').addEventListener('click', hideNudge);
  launch.addEventListener('click', hideNudge);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideNudge(); });

  // Wait for the homepage intro loader to finish so the nudge isn't hidden under it.
  function loaderVisible() {
    var l = document.getElementById('loader');
    if (!l || l.classList.contains('hide')) return false;
    return window.getComputedStyle(l).display !== 'none';
  }
  var alreadyNudged = false;
  try { alreadyNudged = sessionStorage.getItem('rs-guide-nudged') === '1'; } catch (e) {}
  if (!alreadyNudged) {
    var waited = 0;
    (function waitForLoader() {
      if (loaderVisible() && waited < 10000) { waited += 250; return setTimeout(waitForLoader, 250); }
      setTimeout(showNudge, NUDGE_DELAY);
    })();
  }
})();

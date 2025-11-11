const ideaForm = document.querySelector('#idea-form');
const ideaList = document.querySelector('#idea-list');
const filterCategory = document.querySelector('#filter-category');
const filterSort = document.querySelector('#filter-sort');
const filterSearch = document.querySelector('#filter-search');
const statIdeas = document.querySelector('#stat-ideas');
const statCreators = document.querySelector('#stat-creators');
const statInvested = document.querySelector('#stat-invested');
const leaderboardBody = document.querySelector('#leaderboard-body');
const yearElement = document.querySelector('#year');
const voiceBtn = document.querySelector('#voice-btn');
const voiceHint = document.querySelector('#voice-hint');

const sampleIdeas = [
  {
    id: crypto.randomUUID(),
    title: 'AI-driven wildfire prediction network',
    description:
      'Deploy mesh sensors, satellite feeds, and predictive AI to detect wildfire ignition within minutes and auto-dispatch response drones.',
    category: 'Climate',
    visibility: 'public',
    stage: 'Prototype',
    tags: ['AI', 'ClimateTech', 'Sustainability'],
    monetization: 'Equity partnership',
    valuation: 250000,
    votes: 482,
    pledged: 180000,
    creator: 'Skyline Labs',
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Community micro-scholarships',
    description:
      'Allow local businesses to sponsor student skill-building projects via blockchain tracked micro-grants redeemable for tuition or certifications.',
    category: 'Education',
    visibility: 'public',
    stage: 'Concept',
    tags: ['Web3', 'Education', 'Civic'],
    monetization: 'Royalties',
    valuation: 60000,
    votes: 365,
    pledged: 42000,
    creator: 'OpenCampus Collective',
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Zero-waste smart kitchens',
    description:
      'Restaurants install AI vision to track food waste, auto-adjust purchasing, and divert surplus into community fridges via gig delivery.',
    category: 'Business',
    visibility: 'public',
    stage: 'Ready to launch',
    tags: ['AI', 'FoodTech'],
    monetization: 'Upfront sale',
    valuation: 420000,
    votes: 691,
    pledged: 310000,
    creator: 'Circular Eats',
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Storyverse co-creation platform',
    description:
      'Fans collaboratively expand story worlds with AI-assisted lore tools. Creators license the best contributions back into film and games.',
    category: 'Creative',
    visibility: 'locked',
    stage: 'Concept',
    tags: ['Web3', 'Media'],
    monetization: 'Looking for collaborators',
    valuation: 150000,
    votes: 278,
    pledged: 85000,
    creator: 'Mythic Forge Studios',
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Biome-friendly probiotics',
    description:
      'Personalized supplements engineered from soil microbiome samples to regenerate depleted ecosystems and increase crop yields.',
    category: 'Science',
    visibility: 'public',
    stage: 'Prototype',
    tags: ['Biotech', 'Agriculture'],
    monetization: 'Equity partnership',
    valuation: 520000,
    votes: 512,
    pledged: 460000,
    creator: 'EarthPulse Labs',
    createdAt: new Date().toISOString(),
  },
];

const STORAGE_KEY = 'idea-board-ideas';

function loadIdeas() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (error) {
      console.error('Failed to parse stored ideas', error);
    }
  }
  return sampleIdeas;
}

function saveIdeas(ideas) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
}

let ideas = loadIdeas();

function updateStats() {
  const creatorCount = new Set(ideas.map((idea) => idea.creator || 'Anonymous')).size;
  const totalPledged = ideas.reduce((sum, idea) => sum + (idea.pledged || 0), 0);
  statIdeas.textContent = ideas.length.toLocaleString();
  statCreators.textContent = creatorCount.toLocaleString();
  statInvested.textContent = `$${totalPledged.toLocaleString()}`;
}

function updateFilters() {
  const categories = ['all', ...new Set(ideas.map((idea) => idea.category))];
  filterCategory.innerHTML = categories
    .map((category) => `<option value="${category}">${category === 'all' ? 'All categories' : category}</option>`)
    .join('');
}

function formatCurrency(value) {
  if (!value) return '$0';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact' }).format(value);
}

function renderIdeas() {
  const searchTerm = filterSearch.value.trim().toLowerCase();
  const selectedCategory = filterCategory.value;
  const sortBy = filterSort.value;

  const filtered = ideas
    .filter((idea) => (selectedCategory === 'all' ? true : idea.category === selectedCategory))
    .filter((idea) => {
      if (!searchTerm) return true;
      const haystack = [idea.title, idea.description, (idea.tags || []).join(', ')].join(' ').toLowerCase();
      return haystack.includes(searchTerm);
    })
    .sort((a, b) => {
      if (sortBy === 'top') {
        return b.votes - a.votes;
      }
      if (sortBy === 'funding') {
        return (b.pledged || 0) - (a.pledged || 0);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  ideaList.innerHTML = filtered
    .map((idea) => {
      const visibilityBadge = idea.visibility === 'locked' ? 'badge badge--locked' : 'badge badge--open';
      const visibilityLabel = idea.visibility === 'locked' ? 'Locked teaser' : 'Open';
      const tags = (idea.tags || []).map((tag) => `<span class="badge">${tag}</span>`).join('');
      return `
        <article class="idea-card idea-card--interactive" data-id="${idea.id}">
          <div class="idea-card__header">
            <h3>${idea.title}</h3>
            <span class="${visibilityBadge}">${visibilityLabel}</span>
          </div>
          <p>${idea.description}</p>
          <div class="idea-card__meta-row">
            <span>${idea.category} · ${idea.stage}</span>
            <span>${formatCurrency(idea.pledged)} pledged</span>
          </div>
          <div class="idea-card__meta-row">
            <div class="vote-controls" role="group" aria-label="Vote controls">
              <button class="vote-btn" data-direction="up" aria-label="Upvote idea">▲</button>
              <span>${idea.votes.toLocaleString()}</span>
              <button class="vote-btn" data-direction="down" aria-label="Downvote idea">▼</button>
            </div>
            <span>${idea.monetization}</span>
          </div>
          <div class="idea-card__meta-row">
            <span>Creator: ${idea.creator || 'Anonymous'}</span>
            <span>${tags}</span>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderLeaderboard() {
  const ranked = [...ideas]
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 8);

  leaderboardBody.innerHTML = ranked
    .map(
      (idea, index) => `
        <div class="leaderboard__row">
          <span>${index + 1}</span>
          <span>${idea.title}</span>
          <span>${idea.creator || 'Anonymous'}</span>
          <span>${idea.votes.toLocaleString()}</span>
          <span>${formatCurrency(idea.pledged)}</span>
          <span>${idea.stage}</span>
        </div>
      `
    )
    .join('');
}

function handleVotes(event) {
  const button = event.target.closest('.vote-btn');
  if (!button) return;

  const card = button.closest('.idea-card--interactive');
  if (!card) return;
  const id = card.dataset.id;
  const direction = button.dataset.direction;

  ideas = ideas.map((idea) => {
    if (idea.id !== id) return idea;
    const delta = direction === 'up' ? 1 : -1;
    return { ...idea, votes: Math.max(0, idea.votes + delta) };
  });

  saveIdeas(ideas);
  renderIdeas();
  renderLeaderboard();
  updateStats();
}

function handleSubmit(event) {
  event.preventDefault();
  const formData = new FormData(ideaForm);
  const newIdea = {
    id: crypto.randomUUID(),
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category'),
    visibility: formData.get('visibility'),
    stage: formData.get('stage'),
    tags: formData
      .get('tags')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    monetization: formData.get('monetization'),
    valuation: Number(formData.get('valuation')) || 0,
    votes: 1,
    pledged: Number(formData.get('valuation')) * 0.1,
    creator: 'You',
    createdAt: new Date().toISOString(),
  };

  ideas = [newIdea, ...ideas];
  saveIdeas(ideas);
  renderIdeas();
  renderLeaderboard();
  updateStats();
  ideaForm.reset();
}

function setupVoiceCapture() {
  if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
    voiceBtn.disabled = true;
    voiceHint.textContent = 'Voice capture is not supported in this browser.';
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.addEventListener('result', (event) => {
    const transcript = Array.from(event.results)
      .map((result) => result[0].transcript)
      .join(' ');
    const textarea = document.querySelector('#idea-description');
    textarea.value = textarea.value ? `${textarea.value}\n${transcript}` : transcript;
    voiceHint.textContent = 'Transcript captured. Review and edit before publishing.';
  });

  recognition.addEventListener('speechend', () => {
    recognition.stop();
  });

  recognition.addEventListener('error', (event) => {
    voiceHint.textContent = `Voice capture error: ${event.error}`;
  });

  voiceBtn.addEventListener('click', () => {
    voiceHint.textContent = 'Listening... describe your idea.';
    recognition.start();
  });
}

function bootstrap() {
  yearElement.textContent = new Date().getFullYear();
  updateFilters();
  renderIdeas();
  renderLeaderboard();
  updateStats();
  setupVoiceCapture();

  ideaList.addEventListener('click', handleVotes);
  ideaForm.addEventListener('submit', handleSubmit);
  filterCategory.addEventListener('change', renderIdeas);
  filterSort.addEventListener('change', renderIdeas);
  filterSearch.addEventListener('input', () => {
    window.requestAnimationFrame(renderIdeas);
  });
}

document.addEventListener('DOMContentLoaded', bootstrap);

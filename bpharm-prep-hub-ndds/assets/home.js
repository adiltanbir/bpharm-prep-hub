const subjects = [
  { id: 'ima', code: 'BP 701 T', name: 'Instrumental Methods of Analysis', short: 'IMA', icon: 'flask', tone: 'teal',
    description: 'Spectroscopy, chromatography, and pharmaceutical analysis.',
    mcq: { url: 'ima-mcq.html', count: 150, sets: 15, key: 'bp701t_ima_mcq_state_v2_150' } },
  { id: 'ip2', code: 'BP 702 T', name: 'Industrial Pharmacy II', short: 'IP II', icon: 'factory', tone: 'blue',
    description: 'Scale-up, technology transfer, quality systems, and drug regulation.',
    mcq: { url: 'ip2-mcq.html', count: 119, sets: 12, key: 'bp702t_ip2_mcq_state_v1' },
    pyq: { url: 'ip2-pyq.html', count: 87, sets: 5, topics: 17, key: 'bp702t_ip2_pyq_done_v1' } },
  { id: 'pp', code: 'BP 703 T', name: 'Pharmacy Practice', short: 'PP', icon: 'cross', tone: 'green',
    description: 'Hospital and clinical pharmacy, patient care, and safe medicine use.',
    mcq: { url: 'pp-mcq.html', count: 80, sets: 8, key: 'bp703t_pp_mcq_state_v1' },
    cards: { url: 'pp-cards.html', count: 43, sets: 5, key: 'bp703t_pp_cards_state_v1' },
    pyq: { url: 'pp-pyq.html', count: 125, sets: 5, topics: 21, key: 'bp703t_pp_pyq_done_v1' } },
  { id: 'ndds', code: 'BP 704 T', name: 'Novel Drug Delivery System', short: 'NDDS', icon: 'pill', tone: 'amber',
    description: 'Controlled release, targeted delivery, and novel dosage forms.',
    mcq: { url: 'ndds-mcq.html', count: 170, sets: 17, key: 'bp704t_ndds_mcq_state_v1' },
    pyq: { url: 'ndds-pyq.html', count: 100, sets: 5, topics: 14, key: 'bp704t_ndds_pyq_done_v1' } }
];

const modes = {
  mcq: { title: 'MCQ practice', icon: 'target', tone: 'blue', unit: 'batches', action: 'Open practice' },
  pyq: { title: 'Previous-year questions', icon: 'file', tone: 'teal', unit: 'units', action: 'Browse topics' },
  cards: { title: '2-mark flashcards', icon: 'layers', tone: 'amber', unit: 'units', action: 'Start revising', noun: 'cards' }
};
const localSubject = subjects.find(subject => subject.id === 'ip2');
const subjectCards = document.querySelector('#subject-cards');
const modePanel = document.querySelector('#study-modes');
const navigation = [...document.querySelectorAll('.main-nav a')];
const icon = name => `<svg aria-hidden="true" focusable="false"><use href="assets/icons.svg#${name}"/></svg>`;
const iconBox = (name, tone) => `<span class="icon-box ${tone}">${icon(name)}</span>`;

document.querySelector('#overview-stats').innerHTML = [
  { value: subjects.length, label: 'Subjects', icon: 'book', tone: 'blue', detail: `${subjects.filter(subject => subject.mcq || subject.pyq).length} with study materials` },
  { value: subjects.reduce((total, subject) => total + (subject.mcq?.count ?? 0), 0), label: 'Practice MCQs', icon: 'target', tone: 'teal', detail: `Across ${subjects.filter(subject => subject.mcq).length} subjects` },
  { value: subjects.reduce((total, subject) => total + (subject.pyq?.count ?? 0), 0), label: 'Previous-year questions', icon: 'file', tone: 'amber', detail: `Across ${subjects.filter(subject => subject.pyq).length} subjects` },
  { value: subjects.reduce((total, subject) => total + (subject.pyq?.topics ?? 0), 0), label: 'PYQ topics', icon: 'layers', tone: 'green', detail: 'Mapped to syllabus units' }
].map(stat => `<div class="metric">${iconBox(stat.icon, stat.tone)}<div><strong>${stat.value}</strong><h3>${stat.label}</h3><p>${stat.detail}</p></div></div>`).join('');
document.querySelector('#subject-count').textContent = `${subjects.length} SUBJECTS`;

subjectCards.innerHTML = subjects.map(subject => {
  const available = Boolean(subject.mcq || subject.pyq);
  const counts = [subject.mcq && `${subject.mcq.count} MCQs`, subject.pyq && `${subject.pyq.topics} PYQ topics`].filter(Boolean);
  return `<article class="subject-card" id="${subject.id}">
    <div class="subject-top">${iconBox(subject.icon, subject.tone)}<span class="status ${available ? 'available' : 'upcoming'}">${available ? 'Available' : 'Coming soon'}</span></div>
    <p class="course-code">${subject.code}${subject.short ? ` · ${subject.short}` : ''}</p>
    <h3>${subject.name}</h3><p class="subject-description">${subject.description}</p>
    <div class="subject-bottom"><span>${counts.join(' · ') || 'Materials not yet available'}</span>
    <button type="button" class="text-action" data-subject="${subject.id}" aria-controls="study-modes" aria-label="${available ? 'View study options for' : 'View availability for'} ${subject.name}">${available ? 'Study options' : 'View status'} ${icon('arrow')}</button></div>
  </article>`;
}).join('');

function showSubject(id) {
  const subject = subjects.find(item => item.id === id) || localSubject;
  for (const button of subjectCards.querySelectorAll('button')) {
    const selected = button.dataset.subject === subject.id;
    button.setAttribute('aria-pressed', selected);
    button.closest('article').classList.toggle('selected', selected);
  }
  document.querySelector('#mode-title').textContent = subject.name;
  document.querySelector('#mode-cards').innerHTML = Object.entries(modes).filter(([key]) => key !== 'cards' || subject.cards).map(([key, mode]) => {
    const resource = subject[key];
    if (!resource) return `<div class="mode-card unavailable">${iconBox(mode.icon, mode.tone)}<div><h4>${mode.title}</h4><p>Coming soon</p></div></div>`;
    const summary = `${resource.count} ${mode.noun || 'questions'} · ${resource.sets} ${mode.unit}${resource.external ? ' · Separate site' : ''}`;
    return `<a class="mode-card" href="${resource.url}">${iconBox(mode.icon, mode.tone)}<div><h4>${mode.title}</h4><p>${summary}</p></div><span class="mode-action">${mode.action} ${icon(resource.external ? 'external' : 'arrow')}</span></a>`;
  }).join('');
}

function syncNavigation() {
  const section = ['#subjects', '#progress'].includes(location.hash) ? location.hash : location.hash === '#study-modes' || subjects.some(subject => `#${subject.id}` === location.hash) ? '#subjects' : './';
  for (const link of navigation) {
    const current = link.getAttribute('href') === section;
    link.classList.toggle('active', current);
    if (current) link.setAttribute('aria-current', section === './' ? 'page' : 'location');
    else link.removeAttribute('aria-current');
  }
  const subjectId = location.hash.slice(1);
  if (subjects.some(subject => subject.id === subjectId)) showSubject(subjectId);
}

function renderProgress() {
  const cards = [];
  for (const subject of subjects) for (const [key, mode] of Object.entries(modes)) {
    const resource = subject[key];
    if (!resource) continue;
    let completed = null;
    try {
      const saved = JSON.parse(localStorage.getItem(resource.key) || '{}');
      if (key === 'cards') completed = Math.min(resource.count, Object.values(saved?.status || {}).filter(value => value === 'KNOWN').length);
      else {
        const entries = key === 'mcq' ? Object.entries(saved?.answers || {}) : Object.entries(saved || {});
        completed = Math.min(resource.count, entries.filter(([id, value]) => key === 'mcq' ? /^\d+$/.test(id) && Number(id) >= 1 && Number(id) <= resource.count && Number.isInteger(value) && value >= 0 && value < 4 : /^\d+-\d+-\d+$/.test(id) && value).length);
      }
    } catch {}
    const verb = key === 'mcq' ? 'attempted' : key === 'cards' ? 'mastered' : 'marked prepared';
    const percent = completed === null ? 0 : Math.round(completed / resource.count * 100);
    cards.push(`<article class="progress-card"><div class="progress-top">${iconBox(mode.icon, mode.tone)}<h3>${subject.short || subject.code} · ${mode.title}</h3></div>
      ${completed === null ? '<p>Saved progress is unavailable in this browser.</p>' : `<div class="progress-label"><span><strong>${completed} / ${resource.count}</strong> ${verb}</span><span>${percent}%</span></div><progress value="${completed}" max="${resource.count}" aria-label="${subject.name} ${mode.title}: ${verb}"></progress>`}
      <a href="${resource.url}" class="text-action">${completed ? 'Continue studying' : mode.action} ${icon('arrow')}</a></article>`);
  }
  document.querySelector('#progress-cards').innerHTML = cards.join('');
}

subjectCards.addEventListener('click', event => {
  const button = event.target.closest('[data-subject]');
  if (!button) return;
  history.replaceState(null, '', `#${button.dataset.subject}`);
  syncNavigation();
  modePanel.focus({ preventScroll: true });
  modePanel.scrollIntoView({ block: 'nearest' });
});
window.addEventListener('hashchange', syncNavigation);
window.addEventListener('pageshow', renderProgress);
window.addEventListener('storage', renderProgress);
showSubject(localSubject.id);
syncNavigation();
renderProgress();

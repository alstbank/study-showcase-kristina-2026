const backToTop = document.querySelector('#back-to-top');
const updateBackToTop = () => {
  backToTop.hidden = scrollY < 240;
};
addEventListener('scroll', updateBackToTop, { passive: true });
addEventListener('pageshow', updateBackToTop);
updateBackToTop();

const data = JSON.parse(document.getElementById('data').textContent);
const cards = [...document.querySelectorAll('#cases .case')];
const demoLinks = new Map();
const goal = document.querySelector('#demo-goal');
const viewer = document.querySelector('#demo-viewer');
const frame = viewer.querySelector('iframe');
let previousCard;

function refreshMessage() {
  document.querySelector('#demo-advice').hidden = !goal.value;
  const draft = [
    data.message,
    goal.value ? 'Задача сайта: ' + goal.selectedOptions[0].textContent + '.' : '',
  ].filter(Boolean).join('\n\n');
  document.querySelector('#bubble').textContent = draft;
}
goal.addEventListener('change', refreshMessage);

for (const card of cards) {
  const link = card.querySelector('.open');
  const demoUrl = link?.getAttribute('href');
  const project = data.cases.find(item => item.url === demoUrl);
  if (!project) continue;
  demoLinks.set(demoUrl, link);
  card.classList.add('with-preview');
  link.className = 'btn btn-main open';
  link.textContent = 'Посмотреть демо-сайт';
  link.removeAttribute('target');
  link.removeAttribute('rel');
  const actions = document.createElement('div');
  actions.className = 'case-actions';
  card.append(actions);
  actions.append(link);
  card.querySelector('.browser .bar span').textContent = '';
}

function showDemo() {
  const project = data.cases.find(item => item.url === location.hash);
  if (!project) {
    if (viewer.open) viewer.close();
    return;
  }
  const link = demoLinks.get(project.url);
  previousCard = link;
  viewer.querySelector('#demo-name').textContent = project.title;
  frame.title = 'Демо-сайт «' + project.title + '»';
  frame.src = 'assets/' + project.folder + '/index.html';
  if (!viewer.open) viewer.showModal();
  refreshMessage();
}

viewer.addEventListener('close', () => {
  frame.removeAttribute('src');
  if (location.hash.startsWith('#demo-')) {
    history.replaceState(null, '', location.pathname + '#works');
    previousCard?.focus();
  }
});

window.addEventListener('hashchange', showDemo);
refreshMessage();
showDemo();

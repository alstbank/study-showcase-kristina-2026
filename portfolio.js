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
const order = document.querySelector('#write');
const messageLinks = [...order.querySelectorAll('[data-cta] a:not([href^="tel:"])')];
const consent = document.querySelector('#order-consent');
consent.addEventListener('change', () => consent.setCustomValidity(''));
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
  for (const link of messageLinks) {
    const url = new URL(link.href);
    url.searchParams.set('text', draft + '\n\nДаю согласие на обработку персональных данных для ответа на заявку.');
    link.href = url.href;
  }
}
goal.addEventListener('change', refreshMessage);

const copyMessage = document.createElement('button');
copyMessage.type = 'button';
copyMessage.className = 'btn btn-ghost';
copyMessage.textContent = 'Скопировать сообщение';
const copyStatus = document.createElement('p');
copyStatus.setAttribute('role', 'status');
copyStatus.hidden = true;
const manualCopy = document.createElement('textarea');
manualCopy.setAttribute('aria-label', 'Текст сообщения для Telegram');
manualCopy.readOnly = true;
manualCopy.rows = 5;
manualCopy.style.width = '100%';
manualCopy.hidden = true;
const contactActions = order.querySelector('[data-cta]');
contactActions.append(copyMessage);
contactActions.after(copyStatus, manualCopy);

copyMessage.addEventListener('click', async () => {
  if (!consent.checked) {
    consent.setCustomValidity('Поставьте галочку согласия.');
    consent.reportValidity();
    return;
  }
  const draft = new URL(messageLinks[0].href).searchParams.get('text');
  copyStatus.hidden = false;
  try {
    await navigator.clipboard.writeText(draft);
    manualCopy.hidden = true;
    copyStatus.textContent = 'Сообщение скопировано. Откройте Telegram и вставьте текст в чат.';
  } catch {
    manualCopy.value = draft;
    manualCopy.hidden = false;
    copyStatus.textContent = 'Скопируйте текст из поля и вставьте его в Telegram.';
    manualCopy.focus();
    manualCopy.select();
  }
});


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
for (const link of messageLinks) {
  link.addEventListener('click', event => {
    if (consent.checked) return;
    event.preventDefault();
    consent.setCustomValidity('Поставьте галочку согласия.');
    consent.reportValidity();
  });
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

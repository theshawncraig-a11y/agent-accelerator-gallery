const grid = document.querySelector('.grid');
const search = document.querySelector('.search');
const filters = [...document.querySelectorAll('.filters button')];
const status = document.querySelector('.results');
const dialog = document.querySelector('dialog');
let group = 'customer';

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function card([domain, parent, customer, screenshot, previewStatus], index) {
  const article = node('article', 'card');
  const url = 'https://' + domain;
  const missing = () => node('div', 'preview missing', previewStatus || 'Screenshot unavailable');
  if (screenshot) {
    const preview = node('button', 'preview');
    preview.type = 'button';
    preview.setAttribute('aria-label', 'Enlarge screenshot of ' + domain);
    const image = node('img');
    image.alt = domain + ' homepage';
    image.loading = index < 3 ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => preview.replaceWith(missing()), {once:true});
    image.src = screenshot;
    preview.append(image);
    preview.addEventListener('click', () => {
      dialog.querySelector('strong').textContent = domain;
      dialog.querySelector('a').href = url;
      const enlarged = dialog.querySelector('img');
      enlarged.src = screenshot;
      enlarged.alt = image.alt;
      dialog.showModal();
    });
    article.append(preview);
  } else {
    article.append(missing());
  }
  const meta = node('div', 'meta');
  const heading = node('h2');
  const link = node('a', '', domain);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  heading.append(link);
  const label = [parent, customer ? '' : 'Internal / demo'].filter(Boolean).join(' · ');
  meta.append(heading);
  if (label) meta.append(node('p', '', label));
  article.append(meta);
  return article;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const matches = gallerySites.filter(([domain, parent, customer]) =>
    (group === 'all' || customer === (group === 'customer')) &&
    (domain.includes(query) || parent.includes(query))
  );
  status.textContent = matches.length + (matches.length === 1 ? ' website' : ' websites');
  grid.replaceChildren(...matches.map(card));
  if (!matches.length) grid.append(node('p', 'empty', 'No websites match your search.'));
}

for (const button of filters) {
  button.addEventListener('click', () => {
    group = button.dataset.group;
    for (const filter of filters) filter.setAttribute('aria-pressed', filter === button);
    render();
  });
}
search.addEventListener('input', render);
render();

// Enhance authored catalog cards; ordinary links remain available without JS.
const instances = new WeakMap();
export function initCatalog(doc = document, pageSize = 12) {
  if (instances.has(doc)) return instances.get(doc);
  const main = doc.querySelector('main');
  const cards = [...(main?.querySelectorAll('.catalog-card') || [])];
  if (!cards.length) return null;
  const entries = cards.map(card => ({card,
    text: card.textContent.toLocaleLowerCase(),
    subject: card.querySelector('.eyebrow')?.textContent.split('·')[0].trim() || 'Lessons',
  }));
  const controls = doc.createElement('section');
  controls.className = 'catalog-controls';
  controls.setAttribute('aria-label','Find lessons');
  controls.innerHTML = '<label>Search lessons<input type="search" placeholder="Title, topic, or keyword"></label><label>Subject<select><option value="">All subjects</option></select></label><p role="status" aria-live="polite"></p>';
  const search = controls.querySelector('input'), select = controls.querySelector('select');
  for (const subject of [...new Set(entries.map(entry => entry.subject))]) {
    const option = doc.createElement('option'); option.value = subject; option.textContent = subject; select.append(option);
  }
  const pager = doc.createElement('nav');
  pager.className = 'catalog-pagination'; pager.setAttribute('aria-label','Lesson results pages');
  pager.innerHTML = '<button type="button">Previous page</button><span></span><button type="button">Next page</button>';
  const [previous,next] = pager.querySelectorAll('button');
  const status = controls.querySelector('[role="status"]');
  let page = 0;
  cards[0].before(controls); cards.at(-1).after(pager);
  const update = () => {
    const words = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matches = entries.filter(entry => (!select.value || entry.subject === select.value) && words.every(word => entry.text.includes(word)));
    const pages = Math.ceil(matches.length/pageSize);
    page = Math.max(0,Math.min(page,pages-1));
    cards.forEach(card => {card.hidden = true;});
    matches.slice(page*pageSize,(page+1)*pageSize).forEach(({card}) => {card.hidden = false;});
    status.textContent = matches.length ? `${matches.length} lessons found. Showing ${page*pageSize+1}–${Math.min((page+1)*pageSize,matches.length)}.` : 'No lessons found. Try another keyword or subject.';
    pager.hidden = pages <= 1;
    previous.disabled = page === 0; next.disabled = page >= pages-1;
    pager.querySelector('span').textContent = pages ? `Page ${page+1} of ${pages}` : '';
  };
  search.addEventListener('input',() => {page=0;update();});
  select.addEventListener('change',() => {page=0;update();});
  const move = delta => {page += delta; update(); controls.scrollIntoView?.({block:'start'});};
  previous.onclick = () => move(-1); next.onclick = () => move(1);
  const api = {update}; instances.set(doc,api); update(); return api;
}

const dialog = document.querySelector('dialog');
const query = dialog.querySelector('input');
const matches = [...dialog.querySelectorAll('.result')];
const count = dialog.querySelector('.results-count');
function search() {
  const words = query.value.trim().toLowerCase().split(/\s+/);
  let total = 0;
  for (const match of matches) {
    match.hidden = !words.every(word => match.dataset.search.includes(word));
    if (!match.hidden) total++;
  }
  count.textContent = total ? '포스팅 ' + total + '편' : '검색 결과가 없습니다. 다른 검색어를 입력해 주세요.';
}
document.querySelector('.search-trigger').addEventListener('click', () => {
  query.value = '';
  search();
  dialog.showModal();
  query.focus();
});
dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
});
query.addEventListener('input',search);

const archive = document.querySelector('.archive');
if (archive) {
  const list = archive.querySelector('.cards');
  const buttons = [...archive.querySelectorAll('[data-filter]')];
  const entries = [...list.querySelectorAll('.card')];
  const sort = archive.querySelector('select');
  // The home page already presents the featured article above the full collection.
  function filter() {
    const category = buttons.find(button => button.getAttribute('aria-pressed') === 'true').dataset.filter;
    for (const entry of entries) {
      entry.hidden = category === '전체' ? entry.dataset.featured === 'true' : category !== entry.dataset.category;
    }
    entries.sort((a,b) => (sort.value==='new' ? -1 : 1) * a.dataset.date.localeCompare(b.dataset.date));
    list.append(...entries);
  }
  for (const button of buttons) button.addEventListener('click', () => {
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    filter();
  });
  sort.addEventListener('change',filter);
  filter();
}

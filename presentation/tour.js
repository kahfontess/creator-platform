const viewButtons = [...document.querySelectorAll('[data-view]')];
viewButtons.forEach((button) => button.addEventListener('click', () => {
  viewButtons.forEach((item) => {
    const active = item === button;
    item.setAttribute('aria-pressed', String(active));
    document.getElementById(`${item.dataset.view}-view`).hidden = !active;
  });
}));

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab) {
  tabs.forEach((item) => {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    let next;
    if (event.key === 'ArrowDown') next = tabs[(index + 1) % tabs.length];
    if (event.key === 'ArrowUp') next = tabs[(index + tabs.length - 1) % tabs.length];
    if (event.key === 'Home') next = tabs[0];
    if (event.key === 'End') next = tabs.at(-1);
    if (!next) return;
    event.preventDefault();
    selectTab(next);
    next.focus();
  });
});

const screenDialog = document.getElementById('screen-dialog');
const fullScreen = document.getElementById('full-screen');
document.querySelectorAll('[data-screen]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (typeof screenDialog.showModal !== 'function') return;
    event.preventDefault();
    fullScreen.src = link.href;
    fullScreen.alt = link.querySelector('img').alt;
    fullScreen.style.width = link.dataset.screen === 'mobile' ? '375px' : '100%';
    document.getElementById('screen-title').textContent = `Captura ${link.dataset.screen} do MVP`;
    screenDialog.showModal();
    screenDialog.scrollTop = 0;
  });
});
document.getElementById('close-screen').addEventListener('click', () => screenDialog.close());
screenDialog.addEventListener('click', (event) => {
  const rect = screenDialog.getBoundingClientRect();
  if (event.target === screenDialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) screenDialog.close();
});

(() => {
  const body = document.body;
  const menu = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#site-nav');
  const header = document.querySelector('.site-header');
  const palette = document.querySelector('.palette-bar');
  const note = document.querySelector('.note-yellow');
  const task = document.querySelector('.demo-check');

  if (menu && nav && header) {
    const setMenu = (open) => {
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
      header.classList.toggle('nav-open', open);
    };
    menu.hidden = false;
    body.classList.add('js-enabled');
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menu.focus();
      }
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 800) setMenu(false); });
  }

  if (palette && note) {
    palette.hidden = false;
    palette.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-colour]');
      if (!button || !palette.contains(button)) return;
      note.dataset.tone = button.dataset.colour;
      palette.querySelectorAll('button[data-colour]').forEach((item) => {
        item.setAttribute('aria-pressed', String(item === button));
      });
    });
  }

  const archive = document.querySelector('.hero-archive');
  const restore = document.querySelector('.hero-restore');

  if (task) {
    task.hidden = false;
    body.classList.add('demo-ready');
    task.addEventListener('click', () => {
      const completed = task.getAttribute('aria-pressed') !== 'true';
      task.setAttribute('aria-pressed', String(completed));
      task.setAttribute('aria-label', completed ? '标记示例事项为未完成' : '标记示例事项为已完成');
      task.textContent = completed ? '✓' : '';
      task.closest('.demo-line')?.classList.toggle('is-complete', completed);
      if (archive) archive.hidden = !completed;
    });
  }

  if (archive && restore && task) {
    const row = task.closest('.demo-line');
    archive.addEventListener('click', () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) {
        const fragments = document.createElement('span');
        fragments.className = 'archive-fragments';
        fragments.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < 28; i++) {
          const fragment = row.cloneNode(true);
          fragment.removeAttribute('id');
          fragment.querySelectorAll('button').forEach((button) => { button.tabIndex = -1; });
          fragment.style.clipPath = `inset(0 ${100 - (i + 1) * 100 / 28}% 0 ${i * 100 / 28}%)`;
          fragment.style.setProperty('--dx', `${((i * 17) % 37) - 18}px`);
          fragment.style.setProperty('--dy', `${((i * 23) % 37) - 22}px`);
          fragments.append(fragment);
        }
        row.parentElement.append(fragments);
        fragments.style.top = `${row.offsetTop}px`;
        fragments.style.left = `${row.offsetLeft}px`;
        fragments.style.width = `${row.offsetWidth}px`;
        setTimeout(() => fragments.remove(), 500);
      }
      row.hidden = true;
      restore.hidden = false;
      restore.focus({ preventScroll: true });
    });
    restore.addEventListener('click', () => { row.hidden = false; restore.hidden = true; task.focus({ preventScroll: true }); });
  }

  document.querySelectorAll('.js-task').forEach((button) => button.addEventListener('click', () => {
    if (button.closest('.todo-demo-row')?.classList.contains('is-paragraph')) return;
    const checked = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(checked));
  }));
  document.querySelectorAll('.block-demo-menu').forEach((menu) => {
    let openTimer, closeTimer;
    menu.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(closeTimer);
      openTimer = setTimeout(() => { menu.open = true; }, 280);
    });
    menu.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(openTimer);
      closeTimer = setTimeout(() => { menu.open = false; }, 350);
    });
    menu.querySelectorAll('[data-kind]').forEach((button) => button.addEventListener('click', () => {
      const row = menu.closest('.todo-demo-row');
      row.classList.toggle('is-paragraph', button.dataset.kind === 'paragraph');
      if (button.dataset.kind === 'paragraph') row.querySelector('.js-task').setAttribute('aria-pressed', 'false');
      menu.open = false;
      menu.querySelector('summary').focus({ preventScroll: true });
    }));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') document.querySelectorAll('.block-demo-menu[open], .note-demo-menu[open], .priority-picker[open]').forEach(menu => { menu.open = false; menu.querySelector('summary').focus({ preventScroll: true }); });
  });
  const sort = document.querySelector('.mini-sort');
  if (sort) {
    const list = document.querySelector('.priority-list');
    const original = Array.from(list.children);
    sort.addEventListener('click', () => {
      const sorted = sort.getAttribute('aria-pressed') !== 'true';
      sort.setAttribute('aria-pressed', String(sorted));
      sort.textContent = sorted ? '✓ 按优先级排序' : '按优先级排序';
      sort.closest('.note-demo-menu').open = false;
      (sorted ? [...original].sort((a,b) => Number(a.dataset.rank) - Number(b.dataset.rank)) : original).forEach(row => list.append(row));
    });
  }
  const priorityNames = { '1': '紧急', '2': '高', '3': '中', '4': '低' };
  const priorityColors = { '1': 'red', '2': 'orange', '3': 'blue', '4': 'gray' };
  document.querySelectorAll('.priority-picker').forEach((picker) => {
    picker.querySelectorAll('[data-priority]').forEach((button) => button.addEventListener('click', () => {
      const row = picker.closest('.task-row');
      const rank = button.dataset.priority;
      row.dataset.rank = rank;
      const marker = picker.querySelector('summary .priority-mark');
      marker.className = `priority-mark ${priorityColors[rank]}`;
      picker.querySelectorAll('[data-priority]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      const summary = picker.querySelector('summary');
      summary.setAttribute('aria-label', `设置${row.lastElementChild.textContent}的优先级，当前${priorityNames[rank]}`);
      picker.open = false;
      if (sort?.getAttribute('aria-pressed') === 'true') {
        sort.setAttribute('aria-pressed', 'false');
        sort.textContent = '按优先级排序';
      }
      summary.focus({ preventScroll: true });
    }));
  });
  const file = document.querySelector('.demo-file-item');
  const drop = document.querySelector('.file-drop');
  if (file && drop) {
    const store = () => { drop.classList.add('is-stored'); drop.querySelector('.drop-text').textContent = '已暂存 · 仅网页演示'; };
    file.addEventListener('click', store);
    file.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', 'example'); e.dataTransfer.effectAllowed = 'move'; });
    drop.addEventListener('dragover', e => e.preventDefault());
    drop.addEventListener('drop', e => { e.preventDefault(); store(); });
    drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); store(); } });
  }
  document.querySelectorAll('.reminder-choices button').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.reminder-choices button').forEach(item => { item.classList.toggle('is-selected', item === button); item.setAttribute('aria-pressed', String(item === button)); });
    document.querySelector('.reminder-choice-label').textContent = `提醒时间：${button.textContent}`;
    document.querySelector('.demo-save-reminder').textContent = '保存提醒';
  }));
  document.querySelector('.demo-save-reminder')?.addEventListener('click', e => { e.currentTarget.textContent = '已保存（网页演示）'; });
  document.querySelector('.group-toggle')?.addEventListener('click', e => {
    const button = e.currentTarget;
    const joined = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(joined));
    button.textContent = joined ? '分开便笺' : '组合便笺';
    button.closest('.group-demo').classList.toggle('is-separated', !joined);
  });
  const search = document.querySelector('.demo-search input');
  search?.addEventListener('input', () => {
    document.querySelectorAll('.search-results span').forEach(item => { item.hidden = !item.textContent.includes(search.value.trim()); });
  });
})();

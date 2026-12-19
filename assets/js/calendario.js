(() => {
  const buttons = [...document.querySelectorAll('.calendar-heart')];
  const preview = document.querySelector('#calendar-preview');
  if (!preview || !buttons.length) return;
  // Move outside the calendar so its border cannot clip the photograph.
  document.body.append(preview);
  const photo = preview.querySelector('img');
  const close = preview.querySelector('.calendar-close');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let active = null, pinned = false, timer;
  function position() {
    if (!active || preview.hidden) return;
    const rect = active.getBoundingClientRect(), w = preview.offsetWidth, h = preview.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    let x = rect.left - w - 12, y = rect.top + rect.height / 2 - h / 2;
    if (!finePointer.matches || vw < 700) {
      x = (vw - w) / 2; y = (vh - h) / 2;
    } else if (x < 12 && rect.right + 12 + w < vw) {
      x = rect.right + 12;
    }
    preview.style.left = Math.max(12, Math.min(x, vw - w - 12)) + 'px';
    preview.style.top = Math.max(12, Math.min(y, vh - h - 12)) + 'px';
  }
  function show(button, keep = false) {
    clearTimeout(timer);
    if (active && active !== button) active.setAttribute('aria-expanded','false');
    active = button;
    pinned = keep;
    photo.src = button.dataset.poster;
    photo.alt = button.dataset.title;
    button.setAttribute('aria-expanded','true');
    preview.hidden = false;
    position();
  }
  function hide(restoreFocus = false) {
    clearTimeout(timer);
    const previous = active;
    if (previous) previous.setAttribute('aria-expanded','false');
    active = null;
    pinned = false;
    preview.hidden = true;
    if (restoreFocus && previous) previous.focus({preventScroll:true});
  }
  function deferHide() {
    clearTimeout(timer);
    if (!pinned) timer = setTimeout(() => hide(), 180);
  }
  buttons.forEach(button => {
    button.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse' && finePointer.matches && !pinned) show(button);
    });
    button.addEventListener('pointerleave', deferHide);
    button.addEventListener('click', () => {
      if (active === button && pinned) hide();
      else show(button, true);
    });
  });
  preview.addEventListener('pointerenter', () => clearTimeout(timer));
  preview.addEventListener('pointerleave', deferHide);
  close.addEventListener('click', () => hide(true));
  document.addEventListener('pointerdown', e => {
    if (active && !preview.contains(e.target) && !buttons.some(b => b.contains(e.target))) hide();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && active) hide(pinned); });
  window.addEventListener('resize', position);
  window.addEventListener('scroll', () => {if(active && !pinned) hide(); else position();}, {passive:true});
  photo.addEventListener('load', position);
})();

const commands = Array.from(document.querySelectorAll('.cmd'));
const panel = document.querySelector('.panel');
const shade = document.querySelector('.panel-shade');
const panelTitle = document.getElementById('panel-title');
const panelBody = document.querySelector('.panel-body');
const closeBtn = document.querySelector('.panel-close');
const swipe = document.querySelector('.swipe');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let selected = 0;
let openFrom = null;
let closeTimer = null;
let openTimer = null;

// Move the paint splash to a menu item
function select(index) {
    selected = (index + commands.length) % commands.length;
    commands.forEach((cmd, i) => cmd.classList.toggle('is-selected', i === selected));
}

// Fill the panel from a <template> and slide it in
function openPanel(cmd) {
    const name = cmd.dataset.panel;
    panelTitle.textContent = cmd.querySelector('.cmd-word').textContent;
    panelBody.replaceChildren(document.getElementById('tpl-' + name).content.cloneNode(true));
    clearTimeout(closeTimer);
    clearTimeout(openTimer);
    panel.scrollTop = 0;
    openFrom = cmd;
    panel.hidden = false;
    fitTitle();
    panel.hidden = false;
    shade.hidden = false;

    if (reduceMotion.matches) {
        requestAnimationFrame(showPanel);
        return;
    }
    // Paint swipe sweeps across, panel appears behind it
    swipe.classList.remove('run');
    void swipe.offsetWidth;
    swipe.classList.add('run');
    openTimer = setTimeout(showPanel, 230);
}

// Shrink long titles (like "Adventures") so they fit the panel
function fitTitle() {
    panelTitle.style.fontSize = '';
    const max = panel.querySelector('.panel-inner').clientWidth * 0.86;
    let size = parseFloat(getComputedStyle(panelTitle).fontSize);
    while (panelTitle.offsetWidth > max && size > 24) {
        size -= 2;
        panelTitle.style.fontSize = size + 'px';
    }
}

function showPanel() {
    document.body.classList.add('panel-open');
    closeBtn.focus({ preventScroll: true });
}

swipe.addEventListener('animationend', (e) => {
    if (e.target.classList.contains('swipe-ink')) swipe.classList.remove('run');
});

// Adventures filter buttons
panelBody.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter');
    if (!btn) return;
    const cat = btn.dataset.filter;
    panelBody.querySelectorAll('.filter').forEach(f => f.classList.toggle('is-on', f === btn));
    panelBody.querySelectorAll('.entries li').forEach(li => {
        li.hidden = cat !== 'all' && li.dataset.cat !== cat;
    });
});

function closePanel() {
    if (!document.body.classList.contains('panel-open')) return;
    document.body.classList.remove('panel-open');
    closeTimer = setTimeout(() => {
        if (!document.body.classList.contains('panel-open')) {
            panel.hidden = true;
            shade.hidden = true;
        }
    }, 450);
    if (openFrom) openFrom.focus({ preventScroll: true });
}

commands.forEach((cmd, i) => {
    cmd.addEventListener('mouseenter', () => select(i));
    cmd.addEventListener('focus', () => select(i));
    cmd.addEventListener('click', () => { select(i); openPanel(cmd); });
});

closeBtn.addEventListener('click', closePanel);
shade.addEventListener('click', closePanel);

// Keyboard controls: arrows move, Enter opens, Esc goes back
document.addEventListener('keydown', (e) => {
    const isOpen = document.body.classList.contains('panel-open');

    if (e.key === 'Escape' || e.key === 'Backspace') {
        if (isOpen) { e.preventDefault(); closePanel(); }
        return;
    }
    if (isOpen) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        select(selected + 1);
        commands[selected].focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        select(selected - 1);
        commands[selected].focus();
    }
});

select(0);

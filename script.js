const commands = Array.from(document.querySelectorAll('.cmd'));
const panel = document.querySelector('.panel');
const shade = document.querySelector('.panel-shade');
const panelTitle = document.getElementById('panel-title');
const panelBody = document.querySelector('.panel-body');
const closeBtn = document.querySelector('.panel-close');

let selected = 0;
let openFrom = null;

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
    openFrom = cmd;
    panel.hidden = false;
    shade.hidden = false;
    requestAnimationFrame(() => {
        document.body.classList.add('panel-open');
        closeBtn.focus({ preventScroll: true });
    });
}

function closePanel() {
    if (!document.body.classList.contains('panel-open')) return;
    document.body.classList.remove('panel-open');
    setTimeout(() => {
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

const menu = document.getElementById('navbarResponsive');
const toggle = document.querySelector('#mainNav .navbar-toggler');

function showMenu(open) {
    menu.classList.toggle('show', open);
    toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => showMenu(!menu.classList.contains('show')));
document.getElementById('mainNav').addEventListener('click', event => {
    if (event.target.closest('a')) showMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('show')) {
        showMenu(false);
        toggle.focus();
    }
});

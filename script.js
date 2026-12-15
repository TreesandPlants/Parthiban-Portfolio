const landing = document.getElementById('landing');
const earth   = document.getElementById('earth');
const hero    = document.getElementById('hero');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Split the two sentences into letters so they can dissolve one by one */
let n = 0;
document.querySelectorAll('[data-split]').forEach(el => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    [...text].forEach(ch => {
        const s = document.createElement('span');
        s.className = 'ch';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = ch === ' ' ? '\u00A0' : ch;
        s.style.setProperty('--i', n++);
        el.appendChild(s);
    });
});

/* Zoom needed so the Earth covers the whole screen */
function setZoom() {
    const size = earth.offsetWidth;
    const diag = Math.hypot(window.innerWidth, window.innerHeight);
    landing.style.setProperty('--zoom', ((diag / size) * 1.15).toFixed(2));
}
setZoom();
window.addEventListener('resize', setZoom);

let entered = false;

earth.addEventListener('click', () => {
    if (entered) return;
    entered = true;
    setZoom();
    landing.classList.add('leaving');                 // earth zooms in + words dissolve

    // when the zoom is nearly through, the camera dives into the clouds
    setTimeout(() => {
        window.cloudEntry.start(() => {               // called when the screen is full of cloud
            hero.classList.add('visible');
            hero.setAttribute('aria-hidden', 'false');
            landing.classList.add('gone');
            document.body.classList.add('entered');
        });
    }, reduced ? 300 : 1800);
});

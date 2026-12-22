if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
 const observer = new IntersectionObserver(items => {
  for (const item of items) {
   if (!item.isIntersecting) continue;
   item.target.classList.add("is-visible");
   observer.unobserve(item.target);
  }
 }, {threshold: 0.45});
 document.querySelectorAll(".review-meter").forEach(m => observer.observe(m));
}

const progressBar = document.querySelector(".reading-progress span");
const siteHeader = document.querySelector(".site-header");
const sectionLinks = [...document.querySelectorAll(".section-links a[href^='#']")].map(link => ({
 link,
 target: document.getElementById(link.hash.slice(1))
})).filter(item => item.target);
let framePending = false;
let activeLink = null;
function updateReadingState() {
 framePending = false;
 const root = document.scrollingElement || document.documentElement;
 const remaining = root.scrollHeight - window.innerHeight;
 const ratio = remaining > 0 ? Math.min(1, Math.max(0, window.scrollY / remaining)) : 0;
 if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
 const edge = Math.max(0, siteHeader?.getBoundingClientRect().bottom || 0) + 28;
 let current = null;
 for (const item of sectionLinks) {
  if (item.target.getBoundingClientRect().top <= edge) current = item.link;
 }
 if (ratio >= .995 && sectionLinks.length) current = sectionLinks.at(-1).link;
 if (current !== activeLink) {
  activeLink?.removeAttribute("aria-current");
  current?.setAttribute("aria-current", "location");
  activeLink = current;
 }
}
function requestReadingState() {
 if (!framePending) {
  framePending = true;
  requestAnimationFrame(updateReadingState);
 }
}
window.addEventListener("scroll", requestReadingState, {passive:true});
window.addEventListener("resize", requestReadingState);
window.addEventListener("hashchange", requestReadingState);
window.addEventListener("load", requestReadingState);
requestReadingState();

// Preserve useful links into the former recruitment page without republishing it.
const previousSectionAliases = {approach:"evidence",sessions:"evidence",included:"evidence",facilitators:"main",community:"voices",join:"next",future:"next",faq:"next","session-1":"evidence","session-2":"evidence","session-3":"evidence","session-4":"evidence","session-5":"evidence"};
function followPreviousSection() {
 const oldId = location.hash.slice(1);
 const alias = previousSectionAliases[oldId];
 if (!alias || document.getElementById(oldId)) return;
 const target = document.getElementById(alias);
 if (target) target.scrollIntoView({block:"start",behavior:"auto"});
}
window.addEventListener("hashchange",followPreviousSection);
window.addEventListener("load",followPreviousSection);
followPreviousSection();

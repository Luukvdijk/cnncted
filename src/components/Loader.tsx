/**
 * First-visit loader: lime, the wordmark and a counter that follows real loading
 * (the fonts), at least 0.7 s and at most 1.4 s. Only on a first visit that lands on the home page:
 * deep links (a case, about, contact) go straight to their content.
 * The inline script builds the element itself and removes it afterwards, so React never owns it
 * (React resets <html> attributes on hydration and would fight a node it rendered) and pages
 * without a loader carry no hidden loader markup. Skipped without JS and under reduced motion.
 * When it leaves it fires `loader:done`, which the hero intro waits for.
 */
const markup =
  '<div class="wrap flex h-full flex-col justify-between py-6 md:py-8">' +
  '<div class="flex items-start justify-between text-[0.95rem] font-semibold tracking-[-0.01em]">' +
  '<span>connecting</span><span class="tabular-nums"><span id="loader-n">0</span>%</span></div>' +
  '<p class="pb-[0.06em] text-[23.4vw] leading-[0.8] font-extrabold tracking-[-0.075em] 2xl:text-[23.4rem]">' +
  'cnncted<span class="dot loader-dot"></span></p></div>';

const script = `(function(){
try{if(location.pathname.split('/').filter(Boolean).length>1||sessionStorage.getItem('cn-loaded')||matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){return}
var l=document.createElement('div');l.id='loader';l.className='on-lime';l.setAttribute('aria-hidden','true');
l.innerHTML=${JSON.stringify(markup)};l.dataset.state='loading';document.body.appendChild(l);
var n=document.getElementById('loader-n');
var t0=performance.now(),ready=false,shown=0,ended=false;
function markReady(){ready=true}
(document.fonts?document.fonts.ready:Promise.resolve()).then(markReady);
setTimeout(markReady,1400);
function frame(now){
  var t=now-t0,goal=ready&&t>700?100:Math.min(90,t/8);
  shown+=(goal-shown)*0.2;if(goal===100&&shown>99.4)shown=100;
  n.textContent=Math.round(shown);
  if(shown<100){requestAnimationFrame(frame);return}
  if(ended)return;ended=true;
  try{sessionStorage.setItem('cn-loaded','1')}catch(e){}
  l.dataset.state='done';window.__loaderDone=true;
  dispatchEvent(new Event('loader:done'));
  setTimeout(function(){l.remove()},900);
}
requestAnimationFrame(frame);
})();`;

export function Loader() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

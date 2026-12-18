/**
 * First-visit loader: lime, the wordmark and a counter that follows real loading
 * (fonts and the window load event), at least 0.8 s and at most 2.2 s. Plain HTML and an
 * inline script, so it is there on the first paint and never waits for the app bundle.
 * State lives on the loader element itself: React resets the attributes of <html> when it hydrates.
 * Skipped on later pages in the same session, without JS and under reduced motion.
 * When it leaves it fires `loader:done`, which the hero intro waits for.
 */
const script = `(function(){
var l=document.getElementById('loader'),n=document.getElementById('loader-n');
function skip(){window.__loaderDone=true}
try{if(sessionStorage.getItem('cn-loaded')||matchMedia('(prefers-reduced-motion: reduce)').matches){skip();return}}catch(e){skip();return}
l.dataset.state='loading';
var t0=performance.now(),ready=false,shown=0,ended=false;
function markReady(){ready=true}
Promise.all([document.fonts?document.fonts.ready:0,new Promise(function(r){document.readyState==='complete'?r():addEventListener('load',r,{once:true})})]).then(markReady);
setTimeout(markReady,2200);
function frame(now){
  var t=now-t0,goal=ready&&t>800?100:Math.min(88,t/14);
  shown+=(goal-shown)*0.14;if(goal===100&&shown>99.4)shown=100;
  n.textContent=Math.round(shown);
  if(shown<100){requestAnimationFrame(frame);return}
  if(ended)return;ended=true;
  try{sessionStorage.setItem('cn-loaded','1')}catch(e){}
  l.dataset.state='done';window.__loaderDone=true;
  dispatchEvent(new Event('loader:done'));
}
requestAnimationFrame(frame);
})();`;

export function Loader() {
  return (
    <>
      <div id="loader" aria-hidden="true" className="on-lime" suppressHydrationWarning>
        <div className="wrap flex h-full flex-col justify-between py-6 md:py-8">
          <div className="flex items-start justify-between text-[0.95rem] font-semibold tracking-[-0.01em]">
            <span>connecting</span>
            <span className="tabular-nums">
              <span id="loader-n" suppressHydrationWarning>
                0
              </span>%
            </span>
          </div>
          <p className="pb-[0.06em] text-[23.4vw] leading-[0.8] font-extrabold tracking-[-0.075em] 2xl:text-[23.4rem]">
            cnncted<span className="dot loader-dot" />
          </p>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  );
}

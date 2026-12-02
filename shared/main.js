/* 页面动画、相册、期数导航。由 shared/render.js 在页面排好后调用 initPage()。 */
function initPage(){
const bar = document.getElementById('progress');
  function updateProgress(){
    const h = document.documentElement;
    const scrolled = h.scrollTop;
    const height = h.scrollHeight - h.clientHeight;
    bar.style.width = (height>0 ? (scrolled/height*100) : 0) + '%';
  }
  document.addEventListener('scroll', updateProgress, {passive:true});
  updateProgress();

  document.querySelectorAll('.photo-gallery').forEach(gal=>{
    const slides = gal.querySelectorAll('.pg-slide');
    const dots = gal.querySelectorAll('.pg-dot');
    const caption = gal.querySelector('.pg-caption');
    let idx = 0;
    function show(i){
      idx = (i + slides.length) % slides.length;
      slides.forEach((s,j)=>s.classList.toggle('active', j===idx));
      dots.forEach((d,j)=>d.classList.toggle('active', j===idx));
      if(caption) caption.textContent = slides[idx].dataset.caption || '';
    }
    const prevBtn = gal.querySelector('.pg-prev');
    const nextBtn = gal.querySelector('.pg-next');
    if(prevBtn) prevBtn.addEventListener('click', ()=>show(idx-1));
    if(nextBtn) nextBtn.addEventListener('click', ()=>show(idx+1));
    dots.forEach((d,j)=>d.addEventListener('click', ()=>show(j)));
    const vp = gal.querySelector('.pg-viewport');
    let touchStartX = null;
    if(vp){
      vp.addEventListener('touchstart', e=>{ touchStartX = e.touches[0].clientX; }, {passive:true});
      vp.addEventListener('touchend', e=>{
        if(touchStartX===null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if(Math.abs(dx) > 40){ dx > 0 ? show(idx-1) : show(idx+1); }
        touchStartX = null;
      }, {passive:true});
    }
    show(0);
  });

  const revealEls = document.querySelectorAll('.reveal');
  function countUp(el){
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals||'0');
    const duration = 2500;
    const start = performance.now();
    function frame(now){
      const p = Math.min((now-start)/duration,1);
      const eased = 1-Math.pow(1-p,3);
      const val = target*eased;
      el.textContent = val.toLocaleString('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
      if(p<1) requestAnimationFrame(frame);
      else el.textContent = target.toLocaleString('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
    }
    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          e.target.classList.add('in');
          e.target.querySelectorAll('.countup').forEach(countUp);
          e.target.querySelectorAll('.progress-fill').forEach(pf=>{ pf.style.width = pf.dataset.targetPct + '%'; });
          io.unobserve(e.target);
        }
      });
    }, {threshold:0.12, rootMargin:'0px 0px -40px 0px'});
    revealEls.forEach(el=>io.observe(el));
  } else {
    revealEls.forEach(el=>{
      el.classList.add('in');
      el.querySelectorAll('.countup').forEach(countUp);
      el.querySelectorAll('.progress-fill').forEach(pf=>{ pf.style.width = pf.dataset.targetPct + '%'; });
    });
  }

/* ---- 期数导航（由 shared/issues.js 的清单自动生成）---- */
(function(){
  const list = window.ISSUES || [];
  const cur = document.body.dataset.issue;
  const i = list.findIndex(x=>x.n===cur);
  if(i<0) return;
  const latest = list[list.length-1];
  const nav = document.getElementById('issue-nav');
  if(nav){
    const prev = list[i-1], next = list[i+1];
    nav.innerHTML =
      (prev ? `<a href="../${prev.n}/">← 上一期 ISSUE ${prev.n}</a>` : `<a class="ghost">·</a>`) +
      `<span class="mid"><a href="../../">全部期数</a></span>` +
      (next ? `<a href="../${next.n}/">下一期 ISSUE ${next.n} →</a>` : `<a class="ghost">·</a>`);
  }
  const note = document.getElementById('archive-note');
  if(note && latest.n!==cur){
    note.hidden = false;
    note.innerHTML = `您正在阅读往期内容（ISSUE ${cur}）。<a href="../${latest.n}/">阅读最新一期 ISSUE ${latest.n} →</a>`;
  }
})();

}
window.initPage = initPage;
if(!document.getElementById('app')) initPage();

/* 《宣教呼声》期刊渲染器：读取本期的 content.txt，自动排成完整页面。
   一般情况下不需要改这个文件。 */
(function(){
  const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const rich = (s, tag) => esc(s).replace(/\*\*(.+?)\*\*/g, tag==='hl' ? '<span class="highlight">$1</span>' : '<strong>$1</strong>');
  const warn = m => { try{ console.warn('[内容档] '+m); }catch(e){} };

  /* ---------- 解析 content.txt ---------- */
  function parse(text){
    const secs = {}; let cur = null;
    text.replace(/^﻿/,'').split(/\r?\n/).forEach((raw,i)=>{
      const line = raw.trim();
      if(!line || line[0]==='#') return;
      let m = line.match(/^【(.+?)】$/);
      if(m){ cur = secs[m[1].trim()] = []; return; }
      m = line.match(/^([^:：]{1,12}?)\s*[:：]\s*(.*)$/);
      if(m && cur){ cur.push([m[1].trim(), m[2].trim()]); return; }
      warn('第 '+(i+1)+' 行看不懂，已略过：'+line.slice(0,30));
    });
    return secs;
  }
  const one = (s,k,d='') => { const f=(s||[]).find(p=>p[0]===k); return f?f[1]:d; };
  const all = (s,k) => (s||[]).filter(p=>p[0]===k).map(p=>p[1]);
  const split2 = v => { const i=v.search(/[|｜]/); return i<0 ? [v.trim(),''] : [v.slice(0,i).trim(), v.slice(i+1).trim()]; };
  const cells = v => v.split(/[|｜]/).map(x=>x.trim());

  /* ---------- 卡片 ---------- */
  const FAM = ['navy','rust','coral','gold','sage'];
  const FAMKEY = {'深蓝':'navy','蓝':'navy','赭红':'rust','红':'rust','珊瑚':'coral','金':'gold','金色':'gold','绿':'sage'};
  function cardsOf(sec){
    const cards=[]; let c=null;
    (sec||[]).forEach(([k,v])=>{
      if(k==='卡片'){ c={title:v,sub:'',color:'',photos:[],points:[],prayers:[]}; cards.push(c); return; }
      if(!c) return;
      if(k==='副标题') c.sub=v;
      else if(k==='颜色') c.color=v;
      else if(k==='照片') c.photos.push(split2(v));
      else if(k==='要点') c.points.push(split2(v));
      else if(k==='代祷') c.prayers.push(v);
    });
    return cards;
  }
  function cardHtml(c,idx){
    const fam = FAMKEY[c.color] || (FAM.includes(c.color)?c.color:FAM[idx%FAM.length]);
    let g='';
    if(c.photos.length){
      const slides = c.photos.map(([src,cap],j)=>
        `<div class="pg-slide pg-slide-wrap${j===0?' active':''}" data-caption="${esc(cap)}"><img class="bg" src="photos/${esc(src)}" alt="" aria-hidden="true" loading="lazy"><img class="fg" src="photos/${esc(src)}" alt="${esc(cap)}" loading="lazy"></div>`).join('');
      const multi = c.photos.length>1;
      g = `<div class="photo-gallery"><div class="pg-viewport">${slides}`+
        (multi?`<button class="pg-arrow pg-prev" aria-label="上一张">&#8249;</button><button class="pg-arrow pg-next" aria-label="下一张">&#8250;</button>`:'')+
        `</div>`+
        (multi?`<div class="pg-dots">${c.photos.map(([s,cap],j)=>`<button class="pg-dot${j===0?' active':''}" aria-label="${esc(cap)}"></button>`).join('')}</div>`:'')+
        `<div class="pg-caption">${esc(c.photos[0][1])}</div></div>`;
    }
    const pts = c.points.map(([h,p])=>`<div class="card-section"><h4>${rich(h)}</h4><p>${rich(p)}</p></div>`).join('');
    const pray = c.prayers.length ? `<div class="pray-box"><div class="pray-label">🙏 让我们一起祷告</div><ul>${c.prayers.map(x=>`<li>${rich(x)}</li>`).join('')}</ul></div>` : '';
    return `<article class="card fam-${fam} reveal"><div class="card-num">${String(idx+1).padStart(2,'0')}</div><div class="card-head"><h3>${esc(c.title)}</h3>${c.sub?`<div class="subtitle">${esc(c.sub)}</div>`:''}</div>${g}${pts}${pray}</article>`;
  }

  /* ---------- 概览表 ---------- */
  const COLORKEY = [[/泰/,'thailand'],[/缅/,'myanmar'],[/印/,'india'],[/本地|马来|马/,'malaysia']];
  function overviewHtml(sec){
    if(!sec) return '';
    let html = `<div class="overview"><p class="overview-sub">${esc(one(sec,'小标题','各区基本资料'))}</p>`, open=false;
    sec.forEach(([k,v])=>{
      if(k==='分组'){ if(open) html+='</div></div>'; html+=`<div class="ov-major"><p class="ov-major-title">${esc(v)}</p><div class="ov-table">`; open=true; }
      else if(k==='行'){
        if(!open){ html+='<div class="ov-major"><div class="ov-table">'; open=true; }
        const a=cells(v); const key=(COLORKEY.find(x=>x[0].test(a[0]))||[0,'malaysia'])[1];
        const num = t => { if(!t||t==='-'||t==='－'||t==='—') return '<div class="ov-num"></div>'; const m=t.match(/^(\S+)\s*(.*)$/); return `<div class="ov-num"><span class="n num">${esc(m[1])}</span><span class="l">${esc(m[2])}</span></div>`; };
        html+=`<div class="ov-row" style="--gc:var(--map-${key})"><div class="ov-row-id"><span class="tag">${esc(a[0])}</span><span class="yr">${esc(a[1]||'')}</span></div><div class="ov-row-name">${esc(a[2]||'')}</div>${num(a[3])}${num(a[4])}${num(a[5])}</div>`;
      }
    });
    if(open) html+='</div></div>';
    return html+'</div>';
  }

  /* ---------- 筹款 ---------- */
  function fundHtml(f){
    if(!f) return '';
    const goal = parseFloat(String(one(f,'目标金额','0')).replace(/[^\d.]/g,''))||0;
    const raised = parseFloat(String(one(f,'已筹集','0')).replace(/[^\d.]/g,''))||0;
    const pct = goal>0 ? Math.min(raised/goal*100,100) : 0;
    const fmt = n => n.toLocaleString('en-US');
    return `<div class="cta reveal"><div class="eyebrow">${esc(one(f,'小标'))}</div><h3>${esc(one(f,'标题'))}</h3><div class="subtitle">${esc(one(f,'副标题'))}</div><p class="body">${rich(one(f,'说明'))}</p>
      <div class="fund-goal"><span class="l">${esc(one(f,'目标标签','每年额外筹募目标'))}</span><span class="amt-big num">RM ${fmt(goal)}</span></div>
      <div class="fund-divider"></div><div class="fund-label">截至目前</div>
      <div class="fund-numbers">
        <div class="fund-amt"><span class="l">已筹集</span><span class="amt num">RM <span class="countup" data-target="${raised}" data-decimals="2">0</span></span></div>
        <div class="fund-amt"><span class="l">目前筹募进度</span><span class="amt num"><span class="countup" data-target="${pct.toFixed(1)}" data-decimals="1">0</span>%</span></div>
      </div>
      <div class="progress-track"><div class="progress-fill" data-target-pct="${pct.toFixed(2)}"></div></div>
      <p class="closing">${rich(one(f,'结语'))}</p></div>
      ${one(f,'按钮文字')?`<div class="pdf-fab-wrap reveal"><a class="pdf-fab" href="${esc(one(f,'按钮链接'))}" target="_blank" rel="noopener">${esc(one(f,'按钮文字'))}</a></div>`:''}`;
  }

  /* ---------- 整页 ---------- */
  function build(S, mapFrag){
    const H=S['刊头']||[], n=one(H,'期数'), date=one(H,'日期'), year=(date.match(/\d{4}/)||[''])[0];
    const intro = all(H,'引言').map(p=>`<p>${rich(p)}</p>`).join('');
    let html = `<header class="masthead"><a class="masthead-back" href="../../">← 全部期数</a>
      <div class="masthead-bg"><svg width="100%" height="100%" viewBox="0 0 1000 900" preserveAspectRatio="none" style="position:absolute;inset:0;">
        <path d="M-50,120 C150,60 350,180 550,110 C750,40 850,140 1050,90" fill="none" stroke="#2a3d2c" stroke-width="1.4" opacity="0.6"/>
        <path d="M-50,220 C180,160 320,280 560,210 C760,150 880,240 1050,190" fill="none" stroke="#2a3d2c" stroke-width="1.4" opacity="0.5"/>
        <path d="M-50,320 C220,260 420,380 620,300 C800,230 900,340 1050,280" fill="none" stroke="#233426" stroke-width="1" opacity="0.4"/>
        <path d="M-50,700 C170,780 340,650 560,720 C760,780 880,680 1050,740" fill="none" stroke="#2a3d2c" stroke-width="1.4" opacity="0.55"/>
        <path d="M-50,800 C200,850 360,750 580,820 C770,870 900,780 1050,830" fill="none" stroke="#2a3d2c" stroke-width="1.4" opacity="0.5"/></svg></div>
      <div class="masthead-inner"><div class="masthead-eyebrow reveal">CAC BOARD OF MISSION &nbsp;·&nbsp; 季刊 NEWSLETTER</div><h1 class="reveal">宣教呼声</h1>
        <p class="tagline reveal">赢人福音运动 · 万民作主门徒 · 筑成代代相传</p>
        <div class="issue-row reveal"><span class="issue-badge">ISSUE ${esc(n)} · ${esc(date)}</span><span class="issue-headline">${esc(one(H,'标题'))}</span></div>
        <div class="intro reveal">${intro}</div></div>
      <div class="scroll-hint reveal"><span class="txt">向下滑动，同行代祷 ↓</span><span class="line"></span></div></header>`;
    html += `<section class="section"><div class="wrap"><div class="map-panel reveal">${mapFrag}${overviewHtml(S['概览'])}</div></div></section>`;
    const sect = (name, cls, headCls, extra) => {
      const s=S[name]; if(!s) return '';
      return `<section class="section${cls}"><div class="wrap"><div class="section-head${headCls} reveal"><span class="tag">${esc(one(s,'标签',name))}</span><span class="section-en">${esc(one(s,'英文'))}</span></div>
        <div class="section-intro reveal">${all(s,'引言').map(p=>`<p>${rich(p)}</p>`).join('')}</div>
        <div class="cards">${cardsOf(s).map(cardHtml).join('')}</div>${extra||''}</div></section>`;
    };
    html += sect('海外宣教最前线','','');
    html += sect('本地门前宣教',' local-section',' local', fundHtml(S['筹款']));
    const F=S['页尾']||[]; const sig=split2(one(F,'署名'));
    html += `<footer><div class="wrap reveal"><h3>${esc(one(F,'标题'))}</h3>${all(F,'段落').map(p=>`<p>${rich(p,'hl')}</p>`).join('')}
      <div class="closing-line">${rich(one(F,'结语'))}</div><div class="signature">${esc(sig[0])}${sig[1]?'<br>'+esc(sig[1]):''}</div>
      <nav class="issue-nav" id="issue-nav" aria-label="期数导航"></nav>
      <div class="meta">《宣教呼声》· ${esc(year)} · ISSUE ${esc(n)} · 刊登日期 ${esc(date)}${one(F,'备注')?' · '+esc(one(F,'备注')):''}</div></div></footer>`;
    return html;
  }

  /* ---------- 图片自动判断：竖图／超宽图用「模糊底 + 完整显示」---------- */
  function classifyPhotos(){
    document.querySelectorAll('.pg-slide-wrap .fg').forEach(img=>{
      const check = ()=>{ const r=img.naturalWidth/img.naturalHeight; if(r && (r<1.2 || r>1.9)) img.parentNode.classList.add('pg-slide-portrait'); };
      if(img.complete && img.naturalWidth) check(); else img.addEventListener('load',check,{once:true});
    });
  }

  const app = document.getElementById('app');
  if(!app) return;
  Promise.all([
    fetch('content.txt',{cache:'no-cache'}).then(r=>{ if(!r.ok) throw new Error('content.txt '+r.status); return r.text(); }),
    fetch('../../shared/map-panel.html').then(r=>{ if(!r.ok) throw new Error('map '+r.status); return r.text(); })
  ]).then(([txt,mapFrag])=>{
    app.innerHTML = build(parse(txt), mapFrag);
    classifyPhotos();
    if(window.initPage) window.initPage();
  }).catch(err=>{
    app.innerHTML = '<p style="text-align:center;padding:90px 24px;color:#7c3c2a;line-height:1.9">页面内容读取失败，请稍后刷新再试。<br><small style="color:#5c5546">'+esc(err.message)+'</small></p>';
  });
})();

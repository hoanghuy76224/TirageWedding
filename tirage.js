const isTg=k=>!!(TPL[k]&&TPL[k].tg);
function tgDefault(){return {open:'tap',games:'on',secret:'',thanks:''};}
function tgNorm(x){
  const o=Object.assign(tgDefault(),x&&typeof x==='object'?x:{});
  o.open=o.open==='auto'?'auto':'tap';o.games=o.games==='off'?'off':'on';
  o.secret=String(o.secret||'').slice(0,240);o.thanks=String(o.thanks||'').slice(0,300);return o;
}
const TG_SAMPLE={
  story:'Tụi mình quen nhau ở một tiệm in ảnh nhỏ. Anh ra lấy cuộn phim đầu tiên, cô ngồi chờ in mấy tấm ảnh đi chơi. Hai xấp ảnh bị đưa nhầm cho nhau.\n\nĐổi lại ảnh xong, tụi mình đổi luôn số điện thoại. Từ đó, cuộn phim nào cũng có mặt cả hai.\n\nSau bao nhiêu kiểu ảnh, tụi mình quyết định in thêm một tấm thật đặc biệt: tấm ảnh cưới. Và tụi mình muốn có bạn trong khung hình ấy.',
  timeline:[{time:'17:30',title:'Đón khách'},{time:'18:15',title:'Làm lễ'},{time:'19:00',title:'Khai tiệc'},{time:'20:00',title:'Cắt bánh, nâng ly'},{time:'21:30',title:'Tiễn khách'}],
  dress:{note:'Không cần cầu kỳ, tụi mình chỉ gợi ý vài gam màu để ảnh chung thật đẹp.',colors:['#6E1022','#EFE4CF','#D8BF94','#7E8F6E','#D9A6A8']},
  invitation:'tới chung vui trong ngày tụi mình về chung một nhà. Có bạn, tấm ảnh ngày cưới mới thật sự đủ đầy.',
  events:[{name:'Lễ Thành Hôn',date:'2027-05-16',time:'11:00',venue:'Tư gia nhà trai',address:'25 phố Hàng Bông, Hoàn Kiếm, Hà Nội',mapUrl:''},{name:'Tiệc Cưới',date:'2027-05-16',time:'17:30',venue:'Trung tâm tiệc cưới',address:'Phố Phan Đình Phùng, Ba Đình, Hà Nội',mapUrl:''}],
  groomIntro:'Người giữ máy ảnh, lúc nào cũng đòi chụp thêm một kiểu.',brideIntro:'Người chọn ảnh, tấm nào cũng bảo “in cái này nha”.',
  tg:{open:'tap',games:'on',secret:'',thanks:''}
};
const Tirage=(()=>{
  const S='assets/tg-',IM=n=>S+n+'.webp';
  /* art with words drawn in (printer, film canister, tin lid and label) has an English twin; CSS shows the one that matches the card's language */
  const IMB=(n,cls,rest)=>'<img class="'+cls+' tg-vi" src="'+IM(n)+'"'+rest+'><img class="'+cls+' tg-en" src="'+S+n+'-en.webp"'+rest+'>';
  const MON=['Một','Hai','Ba','Tư','Năm','Sáu','Bảy','Tám','Chín','Mười','Mười Một','Mười Hai'];
  const dmy=p=>pad(p.d)+' · '+pad(p.m)+' · '+p.y;
  const sh=n=>String(n||'').trim().split(/\s+/).pop()||'';
  const ini=n=>{const w=sh(n);return w?w.charAt(0).toUpperCase():'';};
  let FT=0;
  function fonts(){if(FT||typeof document==='undefined')return;FT=1;try{if(document.querySelector('link[data-tg-font]'))return;const l=document.createElement('link');l.rel='stylesheet';l.setAttribute('data-tg-font','1');
    l.href='https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Ms+Madi&family=Montserrat:wght@500;600&display=swap';document.head.appendChild(l);}catch(e){}}
  function data(c,o){
    const sample=o.mode==='sample'||o.mode==='demo';const A=tgNorm(c.tg||(sample?TG_SAMPLE.tg:null));
    const e0=(c.events||[])[0]||{};const pv=o.mode==='preview';const fill=pv||sample||o.mode==='wizard'||o.mode==='trial';
    const P=Array.isArray(c.photos)?c.photos:[];const V=[];P.forEach((id,i)=>{if(validAsset(id))V.push(i);});
    return {A,e0,fill,sample,pv,p0:parseD(e0.date),target:evStart(e0),evs:(c.events||[]).filter(e=>e&&(e.date||e.venue||e.address||e.name)),
      g:nm(c.groom,'Tên chú rể'),b:nm(c.bride,'Tên cô dâu'),P,V,lk:((c.theme||{}).pal)||'',secph:(typeof CUR_SECPH==='object'&&CUR_SECPH)||{},games:A.games==='on'};
  }
  const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/></svg>';
  const img=(id,alt,lazy)=>'<img src="'+phSrc(id)+'" alt="'+esc(alt||'Ảnh cưới')+'"'+(lazy===false?'':' loading="lazy"')+' decoding="async" draggable="false" style="'+phStyle(id)+'">';
  /* photo i of the couple, or another of theirs when that one is missing */
  function pick(d,i){if(validAsset(d.P[i]))return i;if(d.pv)return -1;return d.V.length?d.V[i%d.V.length]:-1;}
  function spot(d,i,alt,cls,lazy){const k=pick(d,i);
    if(k>=0)return '<span class="tg-ph'+(cls?' '+cls:'')+'"'+SL('p'+k)+'>'+img(d.P[k],alt,lazy)+'</span>';
    if(d.pv)return '<span class="tg-ph tg-ph0'+(cls?' '+cls:'')+'"'+SL('p'+i)+'>'+CAM+'</span>';return '';}
  function pspot(d,id,slot,alt,cls){if(validAsset(id))return '<span class="tg-ph'+(cls?' '+cls:'')+'"'+SL(slot)+'>'+img(id,alt)+'</span>';
    if(d.pv)return '<span class="tg-ph tg-ph0'+(cls?' '+cls:'')+'"'+SL(slot)+'>'+CAM+'</span>';return '';}
  const SPARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2V7M12 17V22M2 12H7M17 12H22M5 5L8 8M16 16L19 19M19 5L16 8M8 16L5 19"/></svg>';
  const HP='M12 21C5 16 2 12 2 8.5 2 5.5 4.4 3.5 7 3.5c2 0 3.8 1.1 5 2.9 1.2-1.8 3-2.9 5-2.9 2.6 0 5 2 5 5 0 3.5-3 7.5-10 12.5z';
  const STP='M12 2l3 6.4 7 .8-5.2 4.8 1.4 7-6.2-3.6-6.2 3.6 1.4-7L2 9.2l7-.8z';
  const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+HP+'"/></svg>';
  const ARROW='<svg viewBox="0 0 20 10" aria-hidden="true"><path d="M0 5h18M14 1l4 4-4 4"/></svg>';
  const BOW='<svg viewBox="0 0 60 50" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M30 20C22 8 6 6 6 16s14 10 24 4z"/><path d="M30 20c8-12 24-14 24-4S40 26 30 20z"/><path d="M11 15c5-1 11 1 15 4M49 15c-5-1-11 1-15 4"/><path d="M28 22c-4 8-8 16-14 24M32 22c4 8 10 16 14 24"/><path d="M14 46l4-2-1 4zM46 46l-4-2 1 4z"/><ellipse cx="30" cy="20.5" rx="3.6" ry="3"/></g></svg>';
  /* the keepsake tin of lì xì (Vowé original, painted offline): layer boxes in % of its canvas */
  const TIN={"tShadow": [0.0, 63.889, 98.611, 26.25], "tLid": [37.5, 25.972, 54.722, 57.778], "tBack": [5.972, 37.639, 63.472, 20.694], "tEnvL": [7.5, 43.611, 30.139, 28.75], "tHero": [28.75, 40.972, 17.222, 31.111], "tEnvR": [38.611, 43.333, 30.278, 29.028], "tFill": [9.028, 49.444, 56.667, 13.333], "tBody": [5.694, 48.333, 63.889, 37.222]};
  const lay=(P,n,b,cls)=>'<img class="tgl'+(cls?' '+cls:'')+'" src="'+IM(P+n.toLowerCase())+'" alt="" loading="lazy" decoding="async" style="left:'+b[0]+'%;top:'+b[1]+'%;width:'+b[2]+'%">';
  const TIN_EN={tLid:[37.5,25.972,54.722,57.778],tBody:[5.556,48.472,64.167,37.083]};
  const tnl=(n,cls)=>TIN_EN[n]?lay('tn-',n,TIN[n],(cls?cls+' ':'')+'tg-vi')+lay('tn-',n+'-en',TIN_EN[n],(cls?cls+' ':'')+'tg-en'):lay('tn-',n,TIN[n],cls);
  /* sparkles around the glass frame of the finished jigsaw: left %, top %, size px, delay s */
  const PZSPK=[[-4,-8,30,0],[97,4,22,.45],[94,92,34,.95],[1,90,20,1.35],[46,-9,18,.7],[102,48,22,1.7],[27,101,16,1.15],[73,-7,24,2],[18,12,14,.3],[84,78,16,1.5],[60,104,14,.85],[-3,45,16,1.9]].map(a=>'<i class="tg-pzs" style="left:'+a[0]+'%;top:'+a[1]+'%;width:'+a[2]+'px;height:'+a[2]+'px;--d:'+a[3]+'s"><b></b></i>').join('')+[0,32,70,108,145,180,215,250,288,325].map((a,k)=>'<i class="tg-pzp" style="--a:'+a+'deg;--r:'+(118+(k%3)*18)+'px"></i>').join('');
  const seal=d=>'<span class="tg-seal" aria-hidden="true"><img src="'+IM('seal')+'" alt=""><b>'+esc(ini(d.g))+'<i>&amp;</i>'+esc(ini(d.b))+'</b></span>';
  const DOO='<svg class="tg-doo tg-doo-t" data-px=".07" viewBox="0 0 390 110" aria-hidden="true"><g><g transform="translate(18 26) rotate(-10)"><rect x="0" y="0" width="50" height="34" rx="3"/><path d="M1 2L25 21 49 2M1 33l18-17M49 33L31 16"/><circle cx="25" cy="21" r="6"/></g><g transform="translate(318 30)"><circle cx="16" cy="20" r="13"/><circle cx="33" cy="24" r="13"/><path d="M12 7l4-6 4 6zM46 4v8M42 8h8"/></g></g></svg>'
    +'<svg class="tg-doo tg-doo-b" data-px=".05" viewBox="0 0 390 110" aria-hidden="true"><g><g transform="translate(18 26)"><circle cx="30" cy="30" r="24"/><path d="M10 18c14 8 30 8 42-2M7 30c15 10 35 10 47-2M12 44c14 6 28 6 38-2M18 9c-4 15-2 33 6 44M34 6c-6 16-4 36 6 47"/><path d="M-4 4l66 46M70 6L6 58"/></g><g transform="translate(318 18)"><path d="M14 72C8 56 12 48 18 44h16c6 4 10 12 4 28z"/><path d="M18 44h16M26 44c0-14-2-22 0-34M26 30c-10-4-14-12-12-18 6 4 11 10 12 18M26 24c8-4 14-2 16-8-6-2-12 0-16 8"/></g></g></svg>';
  const TAIL='<svg class="tg-tail" viewBox="0 0 20 60" aria-hidden="true"><path d="M10 0C4 14 16 24 10 36 6 46 12 52 10 60"/><path class="tg-tl2" d="M10 0C4 14 16 24 10 36 6 46 12 52 10 60"/></svg>';
  /* soft wool fuzz drifting a little slower than the page */
  function fuzz(seed,n){let s=seed*977+13;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};let h='';
    for(let i=0;i<(n||12);i++){const z=(1.4+r()*4).toFixed(1);h+='<i style="left:'+(r()*100).toFixed(1)+'%;top:'+(r()*100).toFixed(1)+'%;--z:'+z+';opacity:'+(.25+r()*.5).toFixed(2)+'"></i>';}
    return '<span class="tg-fz" data-px=".1" aria-hidden="true">'+h+'</span>';}
  let SEQ=0;
  const RIB='<i class="tg-rib tg-rib-t" aria-hidden="true"></i><i class="tg-rib tg-rib-b" aria-hidden="true"></i>';
  const sec=(id,bg,label,inner,o2)=>'<!--§'+id+'--><section class="isec tg-sec tg-'+bg+' tg-'+id+'" aria-label="'+label+'">'+(bg==='red'&&!(o2&&o2.norib)?RIB:'')+fuzz(++SEQ,bg==='red'?14:10)+'<div class="tg-in">'+inner+'</div>'+((o2&&o2.tail)||'')+'</section>';
  const head=(lab,ttl,sub)=>'<header class="tg-hd rv"><p class="tg-lab">'+lab+'</p><h2 class="tg-ttl">'+ttl+'</h2>'+(sub?'<p class="tg-sub">'+sub+'</p>':'')+'</header>';
  /* ---- cover: the printer on red knit, the print hangs from the slot ---- */
  function cover(c,d,o){
    const p=d.p0;const ph=spot(d,0,'Ảnh cưới của '+d.g+' và '+d.b,'tg-pp',false);
    const none='<span class="tg-ph tg-pp tg-pnone" aria-hidden="true"><b>'+esc(ini(d.g))+'<i>&amp;</i>'+esc(ini(d.b))+'</b>'+(p?'<small>'+dmy(p)+'</small>':'')+'</span>';
    return '<!--§cover--><section class="isec tg-sec tg-red tg-cv" aria-label="Bìa thiệp"><i class="tg-rib tg-rib-b" aria-hidden="true"></i>'+fuzz(1,16)+DOO
      +'<div class="tg-cvin"><p class="tg-lab tg-cvl">Save the date</p><p class="tg-mono" aria-hidden="true">'+esc(ini(d.g))+'<b>&amp;</b>'+esc(ini(d.b))+'</p>'
      +'<div class="tg-prw"><div class="tg-feed"><div class="tg-print"><figure class="tg-psh">'+(ph||none)
      +'<span class="tg-ptab"><small>TIRAGE · 10×15'+(p?' · '+pad(p.d)+'.'+pad(p.m):'')+'</small></span><i class="tg-gloss" aria-hidden="true"></i></figure></div></div>'
      +''+IMB('printer','tg-prn',' alt="" aria-hidden="true" decoding="async"')+'<i class="tg-led" aria-hidden="true"></i>'
      +'<span class="tg-spk" aria-hidden="true">'+SPARK+'</span><span class="tg-spk tg-spk2" aria-hidden="true">'+SPARK+'</span></div>'
      +'<h1 class="tg-nm"><span class="tg-n1">'+esc(d.g)+'</span><i>&amp;</i><span class="tg-n2">'+esc(d.b)+'</span></h1>'
      +(p?'<p class="tg-lab tg-cvd">'+dmy(p)+'</p>':'')+'<p class="tg-cue">cuộn xuống nha</p>'+TAIL+'</div></section>';
  }
  /* ---- the letter: stamp-edged card with a wax seal ---- */
  function invite(c,d,o){
    const gp=c.groomParents||{},bp=c.brideParents||{},p=d.p0,e=d.e0;
    const fam=(lbl,q)=>(q.father||q.mother)?'<div class="tg-fam"><span class="tg-lab">'+lbl+'</span>'+(q.father?'<p>Ông '+esc(q.father)+'</p>':'')+(q.mother?'<p>Bà '+esc(q.mother)+'</p>':'')+'</div>':'';
    const hasF=gp.father||gp.mother||bp.father||bp.mother;
    const inv=String(c.invitation||'').trim()||(d.fill?TG_SAMPLE.invitation:DEFAULT_INVITE);
    return sec('invite','cream','Lời mời','<div class="tg-card tg-stamp tg-invc rv">'+seal(d)
      +'<p class="tg-lab">Thư mời</p><p class="tg-k">'+esc(o.invHead||'Trân trọng kính mời')+'</p><p class="tg-guest">'+esc(o.guestLabel||'Quý khách')+'</p>'
      +'<p class="tg-lead">'+esc(inv)+'</p><p class="tg-pair"><span>'+esc(d.g)+'</span><i>&amp;</i><span>'+esc(d.b)+'</span></p>'
      +(hasF?'<div class="tg-fams">'+fam('Nhà trai',gp)+fam('Nhà gái',bp)+'</div>':'')
      +(p?'<p class="tg-when"><b>'+esc(WD[p.wd])+'</b><span>'+dmy(p)+'</span>'+(e.time?'<b>'+esc(e.time)+'</b>':'')+'<small>'+esc(lunarText(e.date))+'</small></p>':'')
      +((e.venue||e.address)?'<p class="tg-where">'+esc(e.venue||e.address)+(e.venue&&e.address?'<small>'+esc(e.address)+'</small>':'')+'</p>':'')
      +'<p class="tg-hand tg-invh">hẹn gặp bạn ở tiệc nha ♥</p></div>');
  }
  /* ---- the desk calendar: the week before and the wedding week; tap the wedding day ---- */
  function coils(n){let h='';for(let i=0;i<n;i++){const x=6+i*22.6,a=x.toFixed(1),b=(x+11).toFixed(1);
      h+='<ellipse cx="'+(x+4.5).toFixed(1)+'" cy="25" rx="3.2" ry="2.4"/><path d="M'+a+' 25C'+a+' 4 '+b+' 2 '+b+' 17L'+b+' 24"/>';}
    return '<svg class="tg-coils" viewBox="0 0 298 30" aria-hidden="true"><defs><linearGradient id="tgcl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6A6C70"/><stop offset=".45" stop-color="#F4F4F2"/><stop offset="1" stop-color="#5E6064"/></linearGradient></defs>'+h+'</svg>';}
  function cal(c,d){
    const p=d.p0;if(!p)return '';const play=d.games&&!d.pv;
    const W=new Date(p.y,p.m-1,p.d),day=k=>{const x=new Date(W);x.setDate(W.getDate()+k);return x;};
    const pol=(i,cls)=>{const sp=spot(d,i,'Ảnh của '+d.g+' và '+d.b,'');return sp?'<span class="tg-pol '+cls+'">'+sp+'</span>':'<span class="tg-nt tg-ntx">♥</span>';};
    const star=(cls,fill)=>'<svg class="tg-st '+cls+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+STP+'"'+(fill?'':' fill="none"')+'/></svg>';
    const W0=WD[W.getDay()];
    const C=[[pol(1,'tg-pol1')+'<i class="tg-tp" aria-hidden="true"></i>','<span class="tg-nt tg-nt1">đếm từng<br>ngày</span>'+star('tg-st1'),pol(2,'tg-pol2')+'<i class="tg-pin" aria-hidden="true"></i>'],
      ['<span class="tg-nt tg-nt2">còn 2 ngày</span>'+star('tg-st2',1),'<span class="tg-nt tg-nt3">còn 1 đêm<br>nữa thôi</span>',
       '<span class="tg-box" aria-hidden="true"><b>'+p.d+'</b><small>'+esc(W0)+'</small><em>ngày cưới ♥</em></span><svg class="tg-gst" viewBox="0 0 24 24" aria-hidden="true"><path d="'+STP+'"/></svg><svg class="tg-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M54 9C80 8 95 28 92 54 89 80 64 94 42 91 18 88 5 66 9 42 12 22 30 8 60 12"/></svg>']];
    const rows=[-7,0].map((r,ri)=>'<div class="tg-rw">'+[-2,-1,0].map((k,ci)=>{const x=day(r+k),wed=ri===1&&ci===2;
      return (play?'<button type="button"':'<div')+' class="tg-cell'+(wed?' tg-wed':'')+'"'+(play?' data-tg-day="'+(wed?1:0)+'" aria-label="Ngày '+x.getDate()+' tháng '+(x.getMonth()+1)+'"':'')+'><span class="tg-n">'+x.getDate()+'</span>'+C[ri][ci]+(play?'</button>':'</div>');}).join('')+'</div>').join('');
    return sec('cal','cream','Lịch ngày cưới',head('Thông tin lễ cưới','Ngày vui của tụi mình')
      +'<div class="tg-calc tg-stamp rv'+(play?'':' tg-solved')+'"'+(play?' data-tg-cal':'')+'>'+coils(13)
      +'<p class="tg-mh">Tháng '+MON[p.m-1]+' <i>'+p.y+'</i></p><p class="tg-hand tg-mh2">lịch nhà tụi mình</p>'
      +'<div class="tg-grid"><div class="tg-wh">'+[-2,-1,0].map(k=>'<span>'+WD[day(k).getDay()]+'</span>').join('')+'</div>'+rows+'</div>'
      +'<p class="tg-g2">'+(play?'<span class="tg-chip tg-yes">Đúng rồi ✓</span><span class="tg-hand tg-q" aria-live="polite">đố bạn chạm đúng ngày cưới đó</span>':'<span class="tg-hand tg-q">nhớ khoanh ngày này giúp tụi mình nha</span>')+'</p></div>');
  }
  /* ---- countdown on woven labels, then the save-the-date plaque ---- */
  function count(c,d){
    if(!(d.target>Date.now()))return '';const p=d.p0,gc=gcal(c,d.e0);
    return sec('count','cream','Đếm ngược',head('Đếm ngược','Còn bao lâu nữa nhỉ?')
      +'<div class="cd tg-cd rv" data-cd="'+d.target+'">'+cdCells(d.target)+'</div>'
      +(p?'<div class="tg-plq rv"><small>Save the date</small><b>'+dmy(p)+'</b></div>':'')
      +(gc?'<p class="tg-cta rv"><a class="tg-btn tg-btn-l" href="'+esc(gc)+'" target="_blank" rel="noopener">＋ Lưu vào lịch điện thoại</a></p>':''));
  }
  /* ---- the couple: two polaroids pegged on a yarn line ---- */
  function couple(c,d){
    const any=validAsset(c.groomPhoto)||validAsset(c.bridePhoto)||String(c.groomIntro||'').trim()||String(c.brideIntro||'').trim();if(!any&&!d.sample&&!d.pv)return '';
    const gi=String(c.groomIntro||'').trim()||(d.sample?TG_SAMPLE.groomIntro:''),bi=String(c.brideIntro||'').trim()||(d.sample?TG_SAMPLE.brideIntro:'');
    const par=q=>(q.father||q.mother)?'<span class="tg-par">'+(q.father?'Con ông '+esc(q.father):'')+(q.father&&q.mother?'<br>':'')+(q.mother?(q.father?'và bà ':'Con bà ')+esc(q.mother):'')+'</span>':'';
    const fig=(side,id,slot,role,name,q,intro)=>'<figure class="tg-hang tg-hang-'+side+' rv"><i class="tg-peg" aria-hidden="true"></i><span class="tg-pol tg-polb">'
      +(pspot(d,id,slot,'Ảnh '+role.toLowerCase()+' '+name,'')||'<span class="tg-ph tg-pnone"><b>'+esc(ini(name))+'</b></span>')+'<small class="tg-hand">'+(side==='l'?'chú rể nè':'cô dâu nè')+'</small></span>'
      +'<figcaption><span class="tg-lab">'+role+'</span><b class="tg-cn">'+esc(name)+'</b>'+par(q)+(intro?'<span class="tg-intro">'+esc(intro)+'</span>':'')+'</figcaption></figure>';
    return sec('couple','red','Cô dâu và chú rể',head('Cô dâu &amp; chú rể','Hai đứa tụi mình')
      +'<div class="tg-cpl"><svg class="tg-yarn" viewBox="0 0 390 40" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 6C90 34 300 34 400 6"/><path class="tg-tl2" d="M-10 6C90 34 300 34 400 6"/></svg>'
      +fig('l',c.groomPhoto,'g','Chú rể',d.g,c.groomParents||{},gi)+fig('r',c.bridePhoto,'b','Cô dâu',d.b,c.brideParents||{},bi)+'</div>');
  }
  /* ---- untangle the red thread: drag the buttons until no thread crosses another; the thread then forms a heart ---- */
  const HN=[[175,330],[95,250],[60,165],[115,90],[175,135],[235,90],[290,165],[255,250]];
  const HE=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[1,3],[5,7],[0,4]];
  const TN=[[80,96],[262,96],[110,190],[200,190],[296,180],[86,300],[176,330],[276,292]];
  function xpt(p,q,r,s){const d=(q[0]-p[0])*(s[1]-r[1])-(q[1]-p[1])*(s[0]-r[0]);if(Math.abs(d)<1e-9)return null;
    const t=((r[0]-p[0])*(s[1]-r[1])-(r[1]-p[1])*(s[0]-r[0]))/d,u=((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]))/d;
    return t>.02&&t<.98&&u>.02&&u<.98?[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]:null;}
  function crosses(P){const out=[];for(let i=0;i<HE.length;i++)for(let j=i+1;j<HE.length;j++){const a=HE[i],b=HE[j];if(a[0]===b[0]||a[0]===b[1]||a[1]===b[0]||a[1]===b[1])continue;const x=xpt(P[a[0]],P[a[1]],P[b[0]],P[b[1]]);if(x)out.push(x);}return out;}
  function tangle(){let s=5;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};let best=null,bn=0;
    for(let t=0;t<40;t++){const idx=TN.map((x,i)=>i);for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]];}
      const P=idx.map(k=>TN[k].slice());const n=crosses(P).length;if(n>=6&&n<=9){return P;}if(n>bn){bn=n;best=P;}}return best;}
  const FORT=[['Duyên tới rồi, mở cửa đi!','Bạn gỡ tơ hồng nhanh như ông Tơ. Năm nay chắc chắn có người làm bạn cười suốt.'],
    ['Hỷ sự đầy nhà','Sợi chỉ đỏ của bạn đang dẫn tới một bữa tiệc thật vui. Nhớ đến sớm để nhận thêm may mắn nha.'],
    ['Tình duyên viên mãn','Ai đang thương bạn sẽ thương nhiều hơn. Ai chưa gặp thì sắp gặp rồi.'],
    ['Lộc cưới gõ cửa','Ăn cỗ cưới xong, may mắn theo về tận nhà. Giữ lá số này làm bùa nha.'],
    ['Nhân duyên tiền định','Có những người sinh ra để gặp nhau. Tụi mình là một ví dụ, và bạn cũng sẽ vậy.']];
  const hash=s=>{let h=7;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h;};
  function board(d){
    const P=tangle(),X=crosses(P),L=esc(ini(d.g)),A=esc(ini(d.b));
    const lines=HE.map(([a,b],i)=>'<g class="tg-e" data-e="'+i+'"><line class="tg-es" transform="translate(1.5 3)" x1="'+P[a][0]+'" y1="'+P[a][1]+'" x2="'+P[b][0]+'" y2="'+P[b][1]+'"/><line class="tg-e1" x1="'+P[a][0]+'" y1="'+P[a][1]+'" x2="'+P[b][0]+'" y2="'+P[b][1]+'"/><line class="tg-e2" x1="'+P[a][0]+'" y1="'+P[a][1]+'" x2="'+P[b][0]+'" y2="'+P[b][1]+'"/></g>').join('');
    const node=(i)=>{const [x,y]=P[i],m=i===3||i===5;
      return '<g class="tg-nd'+(m?' tg-md':'')+'" data-n="'+i+'" transform="translate('+x+' '+y+')">'+(m
        ?'<circle class="tg-ndh" r="30"/><circle cx="2" cy="4" r="24" class="tg-nds"/><circle r="23" fill="url(#tgmd)"/><circle r="18.5" fill="none" stroke="#E6C987" stroke-width="1"/><text y="8" text-anchor="middle" font-size="24">'+(i===3?L:A)+'</text>'
        :'<circle class="tg-ndh" r="26"/><circle cx="1.5" cy="3" r="15" class="tg-nds"/><circle r="14" fill="url(#tgbt)"/><circle r="10.5" fill="none" stroke="#8A5E2E" stroke-width="1" opacity=".7"/><circle cx="-3.4" cy="-3.4" r="1.8" fill="#4A2A10"/><circle cx="3.4" cy="-3.4" r="1.8" fill="#4A2A10"/><circle cx="-3.4" cy="3.4" r="1.8" fill="#4A2A10"/><circle cx="3.4" cy="3.4" r="1.8" fill="#4A2A10"/><ellipse cx="-4" cy="-6" rx="4" ry="2" fill="#FFF4DE" opacity=".5"/>')+'</g>';};
    const hp='M'+HN.map(p=>p.join(' ')).join('L')+'Z';
    return '<svg class="tg-bsvg" viewBox="0 0 350 380" role="img" aria-label="Bảng gỡ rối tơ hồng: kéo các chiếc cúc để sợi chỉ đỏ không còn chéo nhau" data-p="'+esc(JSON.stringify(P))+'">'
      +'<defs><radialGradient id="tgbt" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#F4DDB8"/><stop offset=".6" stop-color="#C79A62"/><stop offset="1" stop-color="#7E5428"/></radialGradient><radialGradient id="tgmd" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#C2384E"/><stop offset=".55" stop-color="#8E1529"/><stop offset="1" stop-color="#4E0612"/></radialGradient></defs>'
      +'<path class="tg-hfill" d="'+hp+'"/><g class="tg-edges">'+lines+'</g><g class="tg-xs">'+X.map(x=>'<circle cx="'+x[0].toFixed(1)+'" cy="'+x[1].toFixed(1)+'" r="7"/>').join('')+'</g>'
      +'<g class="tg-nodes">'+P.map((x,i)=>node(i)).join('')+'</g>'
      +'<g class="tg-hint" transform="translate('+(P[2][0]+6)+' '+(P[2][1]+6)+')"><g class="tg-hinta"><path d="M0 0C-2-10 6-12 8-4l2 10c2-4 8-4 8 2 2-4 8-2 7 4 3-3 8 0 6 7l-3 15c-2 8-10 12-18 10-8-2-14-8-16-16l-6-14c-2-6 4-10 8-4z"/></g></g></svg>';
  }
  function thread(d){
    const play=!d.pv;const f=FORT[hash(d.g+d.b)%FORT.length],no=1000+hash(d.b+d.g)%9000;const P=tangle();
    return '<div class="tg-game tg-thr"'+(play?' data-tg-thread':'')+'>'+head('Trạm trò chơi','Gỡ rối tơ hồng','Kéo những chiếc cúc để sợi chỉ đỏ không còn chéo nhau. Gỡ xong là duyên nối liền!')
      +'<div class="tg-board rv">'+board(d)+'</div>'
      +'<div class="tg-bhud rv"><span class="tg-chip tg-chip-l" data-tg-x>Còn '+crosses(P).length+' chỗ chéo</span><span class="tg-chip tg-chip-l" data-tg-mv>Lượt kéo 0</span>'+(play?'<button type="button" class="tg-chip" data-tg-hint>Gợi ý</button>':'')+'</div>'
      +'<div class="tg-slipw">'+IMB('printer','tg-mprn',' alt="" aria-hidden="true" loading="lazy"')+'<div class="tg-slipf"><div class="tg-slip" aria-live="polite"><p class="tg-slk"><span>Lá số tình duyên</span><span>No.'+no+'</span></p><h4>'+f[0]+'</h4><p>'+f[1]+'</p><p class="tg-hand tg-slsg">'+esc(sh(d.g))+' &amp; '+esc(sh(d.b))+'</p></div></div></div></div>';
  }
  /* ---- the story, taped photo, then the thread game ---- */
  function story(c,d){
    const txt=String(c.story||'').trim()||(d.fill?TG_SAMPLE.story:'');const game=d.games?thread(d):'';if(!txt&&!game)return '';
    let body='';
    if(txt){const paras=txt.split(/\n+/).map(s=>s.trim()).filter(Boolean);const sid=d.secph.story;
      const ph=validAsset(sid)?pspot(d,sid,'s:story','Ảnh của '+d.g+' và '+d.b,''):d.pv&&!validAsset(d.P[9])&&!validAsset(sid)?pspot(d,'','s:story','',''):spot(d,9,'Ảnh của '+d.g+' và '+d.b,'');
      body=head('Chuyện tụi mình','Từ một tấm ảnh in nhầm')+'<div class="tg-stc tg-stamp rv">'+(ph?'<figure class="tg-stph">'+ph+'<i class="tg-tp" aria-hidden="true"></i><figcaption class="tg-hand">tấm đầu tiên</figcaption></figure>':'')
        +'<div class="tg-paras">'+paras.map((s,i)=>'<p class="tg-para'+(i?'':' tg-drop')+'">'+esc(s)+'</p>').join('')+'</div><p class="tg-hand tg-stsg">'+esc(sh(d.g))+' &amp; '+esc(sh(d.b))+'</p></div>';}
    return sec('story','cream','Câu chuyện tình yêu',body+game);
  }
  /* ---- time & place: an admission ticket for every event ---- */
  function events(c,d){
    if(!d.evs.length)return '';
    const card=(e,i)=>{const q=parseD(e.date),gc=gcal(c,e);
      return '<article class="tg-tkt rv"><div class="tg-tks"><small>Vé mời</small><b>'+esc(e.time||'♥')+'</b><em>No.'+pad(i+1)+'</em></div><div class="tg-tkm"><h3>'+esc(e.name||('Sự kiện '+(i+1)))+'</h3>'
        +(q?'<p class="tg-tkd"><b>'+esc(WD[q.wd])+'</b> · '+pad(q.d)+'.'+pad(q.m)+'.'+q.y+'<small>'+esc(lunarText(e.date))+'</small></p>':'')
        +(e.venue?'<p class="tg-tkv">'+esc(e.venue)+'</p>':'')+(e.address?'<p class="tg-tka">'+esc(e.address)+'</p>':'')
        +(((e.venue||e.address)||gc)?'<p class="tg-tkb">'+((e.venue||e.address)?'<a class="tg-btn tg-btn-s" href="'+esc(mapLink(e))+'" target="_blank" rel="noopener">Chỉ đường'+ARROW+'</a>':'')+(gc?'<a class="tg-btn tg-btn-s tg-btn-o" href="'+esc(gc)+'" target="_blank" rel="noopener">Lưu lịch'+ARROW+'</a>':'')+'</p>':'')+'</div></article>';};
    return sec('events','red','Thời gian và địa điểm',head('Thời gian &amp; địa điểm','Hẹn bạn ở đây nha')+'<div class="tg-tkts">'+d.evs.map(card).join('')+'</div>');
  }
  /* ---- the evening's programme: a glass panel with swipeable photo cards ---- */
  const CAPS=[[/đón khách|đón tiếp/i,'Chụp hình cùng tụi mình'],[/gia đình/i,'Ảnh chung cả nhà'],[/vu quy|thành hôn|làm lễ|lễ cưới|tuyên thệ|trao nhẫn|nghi lễ|rước dâu/i,'Trao nhẫn, tuyên thệ'],
    [/bánh|nâng ly|rót rượu/i,'Ngọt ngào một chút'],[/khai tiệc|nhập tiệc|tiệc/i,'Nâng ly chúc mừng'],[/nhảy|văn nghệ|âm nhạc|hát/i,'Cùng nhảy một bài'],[/chụp|ảnh/i,'Lưu lại khoảnh khắc'],[/tiễn|kết thúc|cảm ơn/i,'Hẹn gặp lại nha']];
  function timeline(c,d){
    const Lt=(c.timeline||[]).filter(x=>x&&(x.time||x.title));const list=Lt.length?Lt:(d.fill?TG_SAMPLE.timeline:[]);if(!list.length)return '';
    const mins=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?(+m[1])*60+(+m[2]):null;};const f=v=>pad(Math.floor(v/60))+':'+pad(v%60);
    const ts=list.map(x=>mins(x.time)).filter(x=>x!=null);let hd='';
    if(ts.length){const a=Math.min.apply(null,ts),b=Math.max.apply(null,ts);hd='<b>'+(b>a?f(a)+' – '+f(b):f(a))+'</b>'+(b-a>=60?'<span>khoảng '+Math.round((b-a)/60)+' tiếng bên nhau</span>':'');}
    const cards=list.slice(0,12).map((x,i)=>{const sp=spot(d,3+(i%7),esc(x.title||'Khoảnh khắc'),'');const cap=(CAPS.find(r=>r[0].test(x.title||''))||[])[1]||'';
      return '<figure class="tg-ev"><div class="tg-evi'+(sp?'':' tg-evn')+'">'+(sp||'<b>'+esc(x.time||'')+'</b>')+(x.time?'<i class="tg-evt">'+esc(x.time)+'</i>':'')
        +(d.pv?'':'<button type="button" class="tg-hb" data-tg-heart aria-pressed="false" aria-label="Thả tim cho '+esc(x.title||'khoảnh khắc này')+'">'+HEART+'</button>')+'</div>'
        +'<figcaption><b>'+esc(x.title||'')+'</b>'+(cap?'<small>'+cap+'</small>':'')+'</figcaption></figure>';}).join('');
    const tail='<i class="tg-scal" aria-hidden="true"></i><span class="tg-bowc" aria-hidden="true">'+BOW+'</span>';
    return sec('timeline','red','Lịch trình',head('Lịch trình','Buổi tối hôm ấy<br>sẽ diễn ra thế này')
      +'<div class="tg-glass rv"><span class="tg-grab" aria-hidden="true"></span>'+(hd?'<p class="tg-ghd">'+hd+'</p>':'')
      +'<div class="tg-rail" tabindex="0" aria-label="Các mốc trong ngày, vuốt ngang để xem">'+cards+'</div>'
      +(list.length>2?'<p class="tg-hand tg-gh1">vuốt sang phải để xem tiếp →</p>':'')+(d.pv?'':'<p class="tg-hand tg-gh2">♥ chạm vào trái tim để thả tim</p>')+'</div>',{norib:false,tail});
  }
  /* ---- album: the film roll (develop the negatives) and the colour-mixing game ---- */
  function dial(k,a,lbl,col){
    let t='';for(let i=0;i<=18;i++){const g=(135+i*15)*Math.PI/180,r1=38,r2=i%3?35:33;t+='<path d="M'+(50+r1*Math.cos(g)).toFixed(1)+' '+(50+r1*Math.sin(g)).toFixed(1)+'L'+(50+r2*Math.cos(g)).toFixed(1)+' '+(50+r2*Math.sin(g)).toFixed(1)+'" stroke-width="'+(i%3?.7:1.4)+'"/>';}
    const g1=135*Math.PI/180,g2=45*Math.PI/180;
    return '<div class="tg-dw"><span class="tg-dial" role="slider" tabindex="0" aria-label="Núm '+lbl+'" aria-valuemin="-135" aria-valuemax="135" aria-valuenow="'+a+'" data-k="'+k+'" style="--a:'+a+'deg">'
      +'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M'+(50+40*Math.cos(g1)).toFixed(1)+' '+(50+40*Math.sin(g1)).toFixed(1)+'A40 40 0 1 1 '+(50+40*Math.cos(g2)).toFixed(1)+' '+(50+40*Math.sin(g2)).toFixed(1)+'" fill="none" stroke="'+col+'" stroke-width="4" stroke-linecap="round" opacity=".85"/>'
      +'<g class="tg-tick" stroke="#7A5717">'+t+'</g><circle cx="52" cy="55" r="30" fill="#3A1A06" opacity=".28"/><g class="tg-knob"><circle cx="50" cy="50" r="28" fill="#6A4914"/><circle cx="50" cy="50" r="27" fill="url(#tgdb)"/><circle cx="50" cy="50" r="24.5" fill="none" stroke="#6A4914" stroke-width="2.4" stroke-dasharray="1.6 2" opacity=".75"/><circle cx="50" cy="50" r="17" fill="url(#tgdb)" stroke="#8C6420" stroke-width=".8"/><path d="M50 36V26" stroke="#3A0610" stroke-width="3.2" stroke-linecap="round"/><circle cx="50" cy="40" r="2.6" fill="'+col+'"/></g>'
      +'<ellipse cx="44" cy="42" rx="6" ry="3.4" fill="#FFF6DA" opacity=".5" transform="rotate(-30 44 42)"/></svg></span><b data-plainvi>'+lbl+'</b></div>';
  }
  function album(c,d){
    const idx=d.pv?[0,1,2,3,4,5,6,7,8,9].filter(i=>validAsset(d.P[i])):d.V.slice(0,12);if(!idx.length)return '';
    const play=d.games&&!d.pv,p=d.p0;
    const fr=(i,k,dup)=>'<span class="tg-fx"'+(dup?' aria-hidden="true"':d.pv?'':' data-tg-fx="'+k+'" role="button" tabindex="0" aria-label="Xem ảnh '+(k+1)+'"')+'>'
      +(dup?'<span class="tg-ph">'+img(d.P[i],'')+'</span>':'<span class="tg-ph"'+SL('p'+i)+'>'+img(d.P[i],'Ảnh cưới '+(k+1))+'</span>')+'</span>';
    const frames=idx.map((i,k)=>fr(i,k,false)).join('')+(d.pv?'':idx.map((i,k)=>fr(i,k,true)).join(''));
    const list=d.pv?'':esc(JSON.stringify(d.V.map((i,k)=>[phSrc(d.P[i]),'Ảnh cưới '+(k+1)])));
    /* the jigsaw: one photo cut in two; the right piece waits off to the side */
    const pk=pick(d,3),pz=d.games&&pk>=0?'<div class="tg-puz rv"'+(play?' data-tg-puz':'')+'><p class="tg-lab">Trò ghép ảnh</p><h3 class="tg-h3">Ghép tụi mình lại nha</h3>'
      +'<div class="tg-pzb"><div class="tg-pzw tg-pzl" aria-hidden="true"><span class="tg-pzi">'+img(d.P[pk],'')+'</span></div>'
      +'<div class="tg-pzw tg-pzr"'+(play?' role="button" tabindex="0" aria-label="Mảnh ghép bên phải, kéo vào chỗ trống bên trái"':'')+'><span class="tg-pzi"'+SL('p'+pk)+'>'+img(d.P[pk],'Ảnh của '+d.g+' và '+d.b)+'</span></div>'
      +'<span class="tg-pzf" aria-hidden="true"><span class="tg-pzgl"></span>'+PZSPK+'</span></div>'
      +'<p class="tg-hand tg-pzh" aria-live="polite">kéo mảnh bên phải ghép vào cho đủ đôi nha</p></div>':'';
    const mixPh=spot(d,7,'Ảnh của '+d.g+' và '+d.b,'tg-mph');
    const mix=d.games&&mixPh?'<div class="tg-mix tg-stamp rv'+(play?'':' tg-ok')+'"'+(play?' data-tg-mix':'')+'><p class="tg-lab">Trò của thợ in</p><h3 class="tg-h3">Pha màu cho tấm ảnh</h3>'
      +'<p class="tg-sub">Ảnh vừa in bị lệch màu. Xoay 3 núm vàng, hồng, xanh để đưa ảnh về đúng màu gốc.</p>'
      +'<figure class="tg-mpic"><span class="tg-mpw">'+mixPh+'<i class="tg-cy" aria-hidden="true"></i><i class="tg-cm" aria-hidden="true"></i><i class="tg-cc" aria-hidden="true"></i></span><figcaption class="tg-hand" aria-live="polite">'+(play?'còn hơi ngả vàng…':'đúng màu rồi nè ♥')+'</figcaption></figure>'
      +'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="tgdb" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#FFF4CF"/><stop offset=".3" stop-color="#E9C579"/><stop offset=".72" stop-color="#A47A2C"/><stop offset="1" stop-color="#5E400E"/></radialGradient></defs></svg>'
      +'<div class="tg-dials">'+dial('Y',play?55:0,'Vàng','#E9B23A')+dial('M',play?-40:0,'Hồng','#D1407A')+dial('C',play?24:0,'Xanh','#2E8FB0')+'</div>'
      +'<div class="tg-meter"><i style="width:'+(play?71:100)+'%"></i><em>khớp màu '+(play?71:100)+'%</em></div></div>':'';
    return sec('album','cream','Album ảnh',head('Album','Cuộn phim của tụi mình','Cả cuộn ba mươi sáu kiểu, tụi mình giữ lại những tấm cười tươi nhất.')
      +'<div class="tg-film rv"><span class="tg-can" aria-hidden="true">'+IMB('can','tg-cani',' alt="" loading="lazy" decoding="async"')+'<b>'+(p?'rửa trước '+pad(p.d)+'.'+pad(p.m)+'.'+p.y:'phim màu kỷ niệm')+'</b></span>'
      +'<div class="tg-strip"'+(list?' data-tg-list="'+list+'"':'')+(d.pv?'':' data-tg-roll')+'><div class="tg-sti">'+frames+'</div></div></div>'
      +'<p class="tg-hand tg-fh rv">vuốt sang hai bên để xem tiếp →</p>'
      +(d.V.length&&!d.pv?'<p class="tg-cta rv"><button type="button" class="tg-btn tg-btn-l" data-tg-album="0">Xem cả album · '+d.V.length+' ảnh</button></p>':'')+pz+mix);
  }
  const RCOL=[['#6E1022','Đỏ rượu'],['#EFE4CF','Kem'],['#D8BF94','Sâm panh'],['#7E8F6E','Xanh rêu'],['#D9A6A8','Hồng phấn'],['#E8B4B8','Hồng sen'],['#F3E3C8','Vàng ngà'],['#A9C5A3','Xanh lá'],['#FFFFFF','Trắng'],['#A9844C','Vàng đồng'],['#C6B9E8','Tím oải hương'],['#A3CDEF','Xanh trời'],['#F2A5A0','Hồng đào'],['#D8C3A5','Be'],['#2B2B2B','Đen'],['#4A3328','Nâu'],['#1F2A44','Xanh đêm'],['#B22234','Đỏ'],['#E9B23A','Vàng nghệ'],['#9A9A9A','Xám']];
  function colName(hex){const h=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16));const a=h(hex);let best='',bd=1e9;for(const [v,n] of RCOL){const b=h(v);const dd=2*(a[0]-b[0])**2+4*(a[1]-b[1])**2+3*(a[2]-b[2])**2;if(dd<bd){bd=dd;best=n;}}return best||hex;}
  /* ---- dress code: stamp-edged card, wax seal, bows, a photo and knitted swatches ---- */
  function dress(c,d){
    const D=c.dress||{};let note=String(D.note||'').trim(),cols=(D.colors||[]).filter(x=>/^#[0-9a-f]{6}$/i.test(x));
    if(!note&&!cols.length){if(!d.fill)return '';note=TG_SAMPLE.dress.note;cols=TG_SAMPLE.dress.colors;}
    const ph=spot(d,6,'Trang phục của '+d.g+' và '+d.b,'');
    return sec('dress','cream','Dress code','<div class="tg-dc tg-stamp rv">'+seal(d)+'<span class="tg-bow tg-bow1" aria-hidden="true">'+BOW+'</span><span class="tg-bow tg-bow2" aria-hidden="true">'+BOW+'</span>'
      +'<p class="tg-lab">Dress code</p><h2 class="tg-ttl">Mặc gì cũng xinh,<br>miễn là cười thật tươi</h2>'+(note?'<p class="tg-sub">'+esc(note)+'</p>':'')
      +(ph?'<figure class="tg-dpic">'+ph+'<figcaption class="tg-hand">tụi mình mặc thế này nè</figcaption></figure>':'')
      +(cols.length?'<div class="tg-sws">'+cols.slice(0,6).map(x=>'<span class="tg-sw"><i style="--sc:'+esc(x)+'"></i><b data-plainvi>'+esc(colName(x))+'</b></span>').join('')+'</div>':'')
      +'<p class="tg-hand tg-dno">nhớ mang theo nụ cười nha ♥</p></div>');
  }
  /* ---- reply card; when it is sent the printer prints the guest a ticket ---- */
  function rsvp(c,d,o){
    if(!c.rsvpOn)return '';const by=c.rsvpBy&&parseD(c.rsvpBy),cfg=o.rsvpCfg||c.rsvpCfg||{},p=d.p0,e=d.e0;
    const tk='<div class="tg-qt"><div class="tg-qtl"><small>Vé vào tiệc</small><b class="tg-qn">'+esc(o.guestLabel||'Bạn')+'</b><span>'+(p?esc(WD[p.wd])+' · '+pad(p.d)+'.'+pad(p.m)+'.'+p.y+(e.time?' · '+esc(e.time):''):'Ngày vui của tụi mình')+'</span>'+((e.venue||e.address)?'<span>'+esc(e.venue||e.address)+'</span>':'')+'</div>'
      +'<div class="tg-qtr"><em>No.</em><b>'+(1000+hash((o.guestLabel||'')+d.g)%9000)+'</b><i>♥</i></div></div>';
    return sec('rsvp','red','Xác nhận tham dự',head('Hồi âm','Bạn sẽ đến chứ?')
      +'<div class="tg-prq rv">'+IMB('printer','tg-mprn',' alt="" aria-hidden="true" loading="lazy"')+'<div class="tg-qfeed">'+tk+'</div><p class="tg-hand tg-qh">gửi hồi âm xong, máy sẽ in vé cho bạn</p></div>'
      +'<div class="tg-card tg-stamp tg-rsc rv" id="tg-rsvp">'+(by?'<p class="tg-by">Xin hồi âm trước ngày '+pad(by.d)+'.'+pad(by.m)+'.'+by.y+'</p>':'<p class="tg-by">Hồi âm giúp tụi mình chuẩn bị thật chu đáo</p>')
      +''+rsvpShared(Object.assign({},o,{rsvpCfg:o.rsvpCfg||c.rsvpCfg||{}}),RSVP_SKIN.tg)+'</div>');
  }
  /* ---- gift: a keepsake cookie-tin full of red envelopes, painted on a little burgundy print ---- */
  function gift(c,d,o){
    if(!hasGift(c,o))return '';
    return sec('gift','cream','Mừng cưới',head('Mừng cưới','Gửi chút yêu thương')
      +'<div class="tg-gwrap rv"><div class="tg-gcard"><button type="button" class="tg-gbox"'+(d.pv?' tabindex="-1"':' data-tg-gift')+' aria-label="Mở hộp lì xì mừng cưới">'
        +tnl('tShadow')+tnl('tBack')
        +'<span class="tg-gw tg-tclip"><span class="tg-gw tg-tel">'+tnl('tEnvL','tg-bob1')+'</span><span class="tg-gw tg-ter">'+tnl('tEnvR','tg-bob2')+'</span>'
        +'<span class="tg-gw tg-the"><span class="tg-gw tg-hro">'+tnl('tHero','tg-bob3')+'</span></span></span>'
        +tnl('tFill')+tnl('tBody')+'<span class="tg-gw tg-tlid">'+tnl('tLid')+'</span>'+'<i class="tg-spk tg-spk1"></i><i class="tg-spk tg-spk2"></i><i class="tg-spk tg-spk3"></i></button>'
        +'<p class="tg-hand tg-ghint">'+(d.pv?'một hộp lì xì nhỏ':'chạm vào hộp để mở lì xì')+'</p><span class="tg-gtag" aria-hidden="true">gửi '+esc(ini(d.g))+' &amp; '+esc(ini(d.b))+'</span></div></div>'
      +'<p class="tg-lead rv">Sự có mặt của bạn đã là món quà quý nhất. Nếu muốn gửi thêm lời chúc phúc, bạn có thể dùng mã QR mừng cưới của tụi mình.</p>'
      +'<p class="tg-cta rv"><button class="tg-btn" type="button" data-gift aria-label="Mở hộp lì xì mừng cưới">Mở hộp lì xì'+ARROW+'</button></p>');
  }
  function wishes(c,d,o){
    if(!c.wishesOn)return '';
    return sec('wishes','cream','Lời chúc',head('Lời chúc','Sổ lưu bút của tiệm')+'<div class="tg-ww rv"><div class="tg-wl" id="wishes-list">'+wishesHTML(o.wishes||[])+'</div></div>');
  }
  /* ---- thanks, the stamp card and the secret photo ---- */
  const ICO={print:'<path d="M6 9V4h12v5M6 17H4v-6a2 2 0 012-2h12a2 2 0 012 2v6h-2"/><path d="M7 14h10v6H7z"/>',date:'<rect x="4" y="5.5" width="16" height="14" rx="1.5"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/><path d="M10.5 14.5l1.5 1.5 3-3"/>',
    puzzle:'<path d="M5 5h5a2.2 2.2 0 1 1 4 0h5v5a2.2 2.2 0 1 0 0 4v5h-5a2.2 2.2 0 1 0-4 0H5v-5a2.2 2.2 0 1 1 0-4z"/>',mix:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/><path d="M12 4.5V8"/>',
    thread:'<path d="'+HP+'" transform="translate(2.4 2.6) scale(.8)"/>',rsvp:'<rect x="3.5" y="6" width="17" height="12" rx="1.5"/><path d="M4 7l8 6 8-6"/>'};
  const STAMPS=[['print','In ảnh','Mở thiệp, máy in tấm ảnh đầu tiên'],['date','Ngày cưới','Chạm đúng ngày cưới trên tờ lịch'],['puzzle','Ghép ảnh','Kéo mảnh ảnh vào cho tụi mình đủ đôi'],['mix','Pha màu','Xoay 3 núm cho ảnh về đúng màu'],['thread','Tơ hồng','Gỡ rối sợi chỉ đỏ cho hết chỗ chéo'],['rsvp','Hồi âm','Gửi hồi âm cho tụi mình']];
  const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICO[k]+'</svg>';
  function thanks(c,d,o){
    const p=d.p0;const sp=spot(d,8,'Ảnh bí mật của '+d.g+' và '+d.b,'tg-sph');
    const msg=d.A.secret||'Cảm ơn bạn đã chơi hết các trò của tụi mình. Tấm ảnh này tụi mình giữ riêng cho những vị khách chịu chơi nhất ♥';
    const card=d.games?'<div class="tg-stcard tg-stamp rv" data-tg-final><p class="tg-lab">Thẻ tem của bạn</p><div class="tg-st6">'+STAMPS.map(s=>'<span class="tg-stp" data-st="'+s[0]+'"><i>'+ico(s[0])+'</i><b>'+s[1]+'</b></span>').join('')+'</div>'
      +'<p class="tg-stm" aria-live="polite">Sưu tầm đủ tem để in tấm ảnh bí mật</p>'+(d.pv?'':'<button type="button" class="tg-btn" data-tg-secret disabled>In ảnh bí mật</button>')
      +(sp?'<div class="tg-secw">'+IMB('printer','tg-mprn',' alt="" aria-hidden="true" loading="lazy"')+'<div class="tg-secf"><figure class="tg-secp">'+sp+'<figcaption>'+esc(msg)+'<span class="tg-hand">'+esc(sh(d.g))+' &amp; '+esc(sh(d.b))+'</span></figcaption></figure></div></div>':'')+'</div>':'';
    return sec('thanks','red','Lời cảm ơn',head('Lời cảm ơn','Cảm ơn bạn đã ghé tiệm')
      +'<p class="tg-thx rv">'+esc(d.A.thanks||'Cảm ơn bạn đã đọc tới tấm ảnh cuối cùng. Tụi mình mong được chụp chung với bạn một kiểu thật đẹp trong ngày vui.')+'</p>'
      +'<p class="tg-sig rv"><span>'+esc(d.g)+'</span><i>&amp;</i><span>'+esc(d.b)+'</span></p>'+(p?'<p class="tg-lab tg-thd rv">'+dmy(p)+'</p>':'')+card);
  }
  function article(c,o){
    fonts();SEQ=0;const t=TPL[c.template]||TPL.tirage;const d=data(c,o);const V=x=>typeof vidSection==='function'?vidSection(c,o,x):'';
    return layoutFinish(c,o,'<article class="inv inv-tg'+(d.pv?' is-preview':'')+(o.tgIntro?' tg-sealed':'')+'" data-open="'+d.A.open+'" data-games="'+(d.games&&!d.pv?'on':'off')+'" data-key="'+esc(c.id||c.slug||'')+'" data-look="'+esc(d.lk)+'" style="'+tplVars(t)+'">'
      +cover(c,d,o)+V('top')+invite(c,d,o)+cal(c,d)+count(c,d)+couple(c,d)+story(c,d)+V('story')+events(c,d)+timeline(c,d)+album(c,d)+dress(c,d)+rsvp(c,d,o)+gift(c,d,o)+wishes(c,d,o)+V('end')+thanks(c,d,o)
      +'<!--§foot--><footer class="inv-foot tg-foot">Thiệp mời tạo bởi Vowé</footer></article>');
  }
  /* ---- the opener: the guest's name and a paper ticket under the printer ---- */
  function env(c,o){
    const d=data(c,o);fonts();
    return '<div class="tg-stage" id="env-stage" role="dialog" data-look="'+esc(d.lk)+'" aria-label="Thiệp mời của '+esc(d.g)+' và '+esc(d.b)+'">'
      +'<div class="tg-sgw"><p class="tg-sk">Kính gửi</p><p class="tg-sg">'+esc(o.guestLabel||'Quý khách')+'</p>'
      +'<button class="tg-tk" type="button" id="env-seal" aria-label="Bấm để in ảnh và mở thiệp"><span>★ &nbsp;In ảnh&nbsp; ★</span></button>'
      +'<p class="tg-sh">Bấm để in tấm hình của tụi mình</p></div></div>';
  }
  /* library card: the printer on red knit with a print hanging from it */
  function mini(c){
    fonts();const d=data(c,{mode:'sample'});let id=d.V.length?d.P[d.V[0]]:'';
    if(!id&&typeof smpPhotos==='function'){const s=smpPhotos('tirage');if(s&&s[0])id=s[0];}
    const ad=!c||c===SAMPLE||(c.groom==='Hoàng Long'&&c.bride==='Minh Anh'&&!c.id);
    return '<div class="tgm"><p class="tgm-l">Save the date</p><span class="tgm-pw"><span class="tgm-feed"><span class="tgm-pr">'+(id?'<img src="'+esc(phSrc(id))+'" alt="" loading="lazy" decoding="async">':'<i></i>')+'</span></span><img class="tgm-prn" src="'+IM('printer')+'" alt="" loading="lazy"></span>'
      +'<p class="tgm-nm"><span>'+esc(d.g)+'</span><i>&amp;</i><span>'+esc(d.b)+'</span></p><p class="tgm-tag">'+(ad?'In ảnh · 6 trò chơi · Thẻ tem':'Tiệm in kỷ niệm')+'</p></div>';
  }
  /* the album opened full screen: swipe or tap the arrows */
  function viewer(list,i0,title){
    if(!list.length)return;const N=list.length,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;let i=Math.max(0,Math.min(N-1,i0|0));
    const ov=document.createElement('div');ov.className='tg-av';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Album ảnh');
    ov.innerHTML='<div class="tg-avtop"><p>Cuộn phim<span>'+esc(title||'')+'</span></p><button type="button" class="tg-avx" aria-label="Đóng album">×</button></div>'
      +'<div class="tg-avst"><div class="tg-avtr">'+list.map(x=>'<figure><img alt="'+esc(x[1])+'" decoding="async" draggable="false"></figure>').join('')+'</div>'
      +(N>1?'<button type="button" class="tg-avb tg-avp" aria-label="Ảnh trước"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="tg-avb tg-avn" aria-label="Ảnh sau"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>':'')+'</div>'
      +'<p class="tg-avc" aria-live="polite"><b>'+(i+1)+'</b> / '+N+'</p>';
    document.body.appendChild(ov);document.documentElement.classList.add('tg-avlock');
    const tr=$('.tg-avtr',ov),F=$$('.tg-avtr img',ov),cnt=$('.tg-avc b',ov);
    const load=k=>{if(k>=0&&k<N&&!F[k].src)F[k].src=list[k][0];};
    const go=(k,inst)=>{i=Math.max(0,Math.min(N-1,k));[i-1,i,i+1].forEach(load);tr.style.transition=inst||reduce?'none':'';tr.style.transform='translateX('+(-i*100)+'%)';cnt.textContent=i+1;
      const pv=$('.tg-avp',ov),nx=$('.tg-avn',ov);if(pv)pv.disabled=i===0;if(nx)nx.disabled=i===N-1;};
    go(i,true);requestAnimationFrame(()=>ov.classList.add('on'));
    const close=()=>{document.removeEventListener('keydown',key);document.documentElement.classList.remove('tg-avlock');ov.classList.remove('on');setTimeout(()=>ov.remove(),reduce?0:260);};
    const key=e=>{if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(i+1);else if(e.key==='ArrowLeft')go(i-1);};document.addEventListener('keydown',key);
    ov.addEventListener('click',e=>{if(e.target.closest('.tg-avx'))return close();if(e.target.closest('.tg-avp'))return go(i-1);if(e.target.closest('.tg-avn'))return go(i+1);});
    const st=$('.tg-avst',ov);let x0=0,y0=0,t0=0,drag=false,dx=0;
    st.addEventListener('touchstart',e=>{if(e.touches.length>1)return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();drag=true;dx=0;tr.style.transition='none';},{passive:true});
    st.addEventListener('touchmove',e=>{if(!drag)return;dx=e.touches[0].clientX-x0;const dy=e.touches[0].clientY-y0;if(Math.abs(dy)>Math.abs(dx)*1.2&&Math.abs(dx)<12)return;
      const edge=(i===0&&dx>0)||(i===N-1&&dx<0)?.35:1;tr.style.transform='translateX(calc('+(-i*100)+'% + '+(dx*edge)+'px))';},{passive:true});
    st.addEventListener('touchend',()=>{if(!drag)return;drag=false;tr.style.transition='';const fast=Math.abs(dx)>30&&Date.now()-t0<260;if(dx<-60||(fast&&dx<0))go(i+1);else if(dx>60||(fast&&dx>0))go(i-1);else go(i);},{passive:true});
    try{$('.tg-avx',ov).focus({preventScroll:true});}catch(e){}
  }
  function start(root,o){
    const art=root&&$('.inv-tg',root);if(!art)return null;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;const games=art.dataset.games==='on';
    let io=null,done=false,opened=false,stopped=false,printing=false,T=[],ac=null,hud=null,toastEl=null,mo=null,pxOn=false;
    const lock=v=>document.documentElement.classList.toggle('tg-lock',v);
    const later=(f,ms)=>{T.push(setTimeout(()=>{if(!stopped)f();},ms));};
    /* ---- sound: a soft printer whir, made on the spot (no file to load) ---- */
    function audio(){if(ac)return ac;try{const C=window.AudioContext||window.webkitAudioContext;if(C)ac=new C();}catch(e){}return ac;}
    function whir(segs,vol){const a=audio();if(!a)return;try{if(a.state==='suspended')a.resume();const t0=a.currentTime+.02,end=segs[segs.length-1][1];
      const len=Math.ceil(a.sampleRate*(end+.3)),buf=a.createBuffer(1,len,a.sampleRate),ch=buf.getChannelData(0);let last=0;for(let i=0;i<len;i++){last=last*.6+(Math.random()*2-1)*.4;ch[i]=last;}
      const src=a.createBufferSource();src.buffer=buf;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=.7;const g=a.createGain();g.gain.value=0;
      const os=a.createOscillator();os.type='square';os.frequency.value=34;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;const og=a.createGain();og.gain.value=0;
      src.connect(bp);bp.connect(g);g.connect(a.destination);os.connect(lp);lp.connect(og);og.connect(a.destination);
      const v=vol||.05;segs.forEach(([s,e])=>{g.gain.setTargetAtTime(v,t0+s,.03);g.gain.setTargetAtTime(0,t0+e,.05);og.gain.setTargetAtTime(v*.9,t0+s,.03);og.gain.setTargetAtTime(0,t0+e,.05);});
      src.start(t0);os.start(t0);src.stop(t0+end+.3);os.stop(t0+end+.3);}catch(e){}}
    function thunk(){const a=audio();if(!a)return;try{const t=a.currentTime,os=a.createOscillator(),g=a.createGain();os.type='sine';os.frequency.setValueAtTime(180,t);os.frequency.exponentialRampToValueAtTime(70,t+.12);
      g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);os.connect(g);g.connect(a.destination);os.start(t);os.stop(t+.2);}catch(e){}}
    /* ---- stamps ---- */
    const SEL={print:'.tg-cv',date:'[data-tg-cal]',puzzle:'[data-tg-puz]',mix:'[data-tg-mix]',thread:'[data-tg-thread]',rsvp:'#rsvp-form'};
    const avail=games?STAMPS.filter(s=>$(SEL[s[0]],art)):[];
    const KEY='tg_st_'+(o.cardId||art.dataset.key||'demo')+(o.guestId?'_'+o.guestId:'');
    let got=[];try{got=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(got))got=[];got=got.filter(k=>avail.some(s=>s[0]===k));}catch(e){got=[];}
    const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(got));}catch(e){}};
    const fin=$('[data-tg-final]',art);
    if(fin)$$('.tg-stp',fin).forEach(el=>{if(!avail.some(s=>s[0]===el.dataset.st))el.remove();});
    function paint(){
      const n=got.length,N=avail.length;
      if(hud){$('.tg-hc',hud).textContent=n+'/'+N;$$('i[data-k]',hud).forEach(el=>el.classList.toggle('on',got.includes(el.dataset.k)));}
      if(fin){$$('.tg-stp',fin).forEach(el=>el.classList.toggle('on',got.includes(el.dataset.st)));const m=$('.tg-stm',fin),b=$('[data-tg-secret]',fin);
        if(m&&!fin.classList.contains('tg-secret-on'))m.textContent=n>=N?'Đủ '+N+' tem rồi! Bấm để in tấm ảnh bí mật':'Còn '+(N-n)+' tem nữa là in được tấm ảnh bí mật';if(b)b.disabled=n<N;}
    }
    function toast(t){if(!toastEl){toastEl=document.createElement('div');toastEl.className='tg-toast';toastEl.setAttribute('role','status');toastEl.dataset.look=art.dataset.look||'';root.appendChild(toastEl);}
      toastEl.innerHTML=t;toastEl.classList.remove('on');void toastEl.offsetWidth;toastEl.classList.add('on');clearTimeout(toastEl._t);toastEl._t=setTimeout(()=>{if(toastEl)toastEl.classList.remove('on');},2600);}
    function award(k,quiet){
      if(!games||got.includes(k)||!avail.some(s=>s[0]===k))return;got.push(k);save();paint();
      if(quiet)return;const s=STAMPS.find(x=>x[0]===k);thunk();
      if(hud){hud.classList.remove('bump');void hud.offsetWidth;hud.classList.add('bump');}
      toast('<i>'+ico(k)+'</i><span>Bạn nhận tem <b>'+s[1]+'</b> · '+got.length+'/'+avail.length+(got.length>=avail.length?'<br><small>Đủ tem rồi! Xuống cuối thiệp để in ảnh bí mật nha</small>':'')+'</span>');
    }
    function sheet(){
      const ov=document.createElement('div');ov.className='tg-sheet';ov.dataset.look=art.dataset.look||'';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Thẻ tem');
      ov.innerHTML='<div class="tg-shc tg-stamp"><button type="button" class="tg-shx" aria-label="Đóng">×</button><p class="tg-lab">Thẻ tem</p><h3>Sưu tầm '+avail.length+' tem</h3><p class="tg-shs">Mỗi trò chơi trong thiệp tặng bạn một con tem. Đủ tem sẽ in được tấm ảnh bí mật ở cuối thiệp.</p><ul>'
        +avail.map(s=>'<li class="'+(got.includes(s[0])?'on':'')+'"><i>'+ico(s[0])+'</i><span><b>'+s[1]+'</b><small>'+s[2]+'</small></span>'+(got.includes(s[0])?'<em>✓</em>':'<button type="button" data-go="'+s[0]+'">Tới chơi</button>')+'</li>').join('')+'</ul></div>';
      root.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('on'));
      const close=()=>{ov.classList.remove('on');setTimeout(()=>ov.remove(),250);document.removeEventListener('keydown',k);};const k=e=>{if(e.key==='Escape')close();};document.addEventListener('keydown',k);
      ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.tg-shx'))return close();const g=e.target.closest('[data-go]');if(g){close();const el=$(SEL[g.dataset.go],art);if(el){const s2=el.closest('.tg-sec')||el;try{(el.closest('.tg-game,.tg-calc,.tg-film,.tg-mix,.tg-rsc')||s2).scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});}catch(x){}}}});
      try{$('.tg-shx',ov).focus({preventScroll:true});}catch(e){}
    }
    if(avail.length){hud=document.createElement('button');hud.type='button';hud.className='tg-hud';hud.dataset.look=art.dataset.look||'';hud.setAttribute('aria-label','Thẻ tem: xem các trò chơi');
      hud.innerHTML='<b><span><i class="tg-vi">Thẻ tem</i><i class="tg-en">Stamps</i></span><span class="tg-hc">0/'+avail.length+'</span></b><span class="tg-h6">'+avail.map(s=>'<i data-k="'+s[0]+'"></i>').join('')+'</span>';root.appendChild(hud);hud.addEventListener('click',sheet);}
    paint();
    /* ---- the printer prints something: a short feed with sound ---- */
    function feed(box,ms){if(!box)return;box.classList.add('tg-on');if(!reduce)whir([[.05,(ms||1600)/1000]],.04);}
    /* ---- 1 · calendar ---- */
    const calEl=$('[data-tg-cal]',art);
    function day(b){if(!calEl||calEl.classList.contains('tg-solved'))return;const q=$('.tg-q',calEl);
      if(b.dataset.tgDay==='1'){calEl.classList.add('tg-solved');if(q)q.textContent='chuẩn luôn, nhớ tới nha!';award('date');return;}
      b.classList.remove('tg-no');void b.offsetWidth;b.classList.add('tg-no');if(q){q.textContent='chưa đúng rồi, xem lại thư mời nha';clearTimeout(q._t);q._t=setTimeout(()=>{if(!calEl.classList.contains('tg-solved'))q.textContent='đố bạn chạm đúng ngày cưới đó';},1800);}}
    /* ---- 2 · the film roll drifts out of the canister by itself; a finger takes over ---- */
    const roll=$('[data-tg-roll]',art);let rollOn=false,rollHold=0,rollRaf=0,rollLast=0,rollVis=false,rollIO=null,rollX=null;
    function rollTick(now){rollRaf=0;if(stopped||!roll)return;const half=roll.scrollWidth/2;const dt=Math.min(64,now-(rollLast||now));rollLast=now;
      if(rollVis&&!rollHold&&half>roll.clientWidth){if(rollX==null||Math.abs(rollX-roll.scrollLeft)>2)rollX=roll.scrollLeft;rollX-=dt*.028*(roll.clientWidth/390);if(rollX<=1)rollX+=half;roll.scrollLeft=rollX;}
      else{rollX=null;if(roll.scrollLeft>=half+1)roll.scrollLeft-=half;}
      rollRaf=requestAnimationFrame(rollTick);}
    const rollPause=()=>{rollHold=Date.now();clearTimeout(roll._t);roll._t=setTimeout(()=>{rollHold=0;rollLast=0;},2600);};
    if(roll&&!reduce){roll.scrollLeft=roll.scrollWidth/2;['pointerdown','touchstart','wheel'].forEach(ev=>roll.addEventListener(ev,rollPause,{passive:true}));
      roll.addEventListener('scroll',()=>{const half=roll.scrollWidth/2;if(roll.scrollLeft<=1&&rollHold)roll.scrollLeft+=half;else if(roll.scrollLeft>=half*1.5)roll.scrollLeft-=half;},{passive:true});
      if('IntersectionObserver' in window){rollIO=new IntersectionObserver(es=>{rollVis=es[0].isIntersecting;},{threshold:.05});rollIO.observe(roll);}else rollVis=true;
      rollOn=true;rollRaf=requestAnimationFrame(rollTick);}
    /* ---- 3 · the jigsaw: drag the right piece into place ---- */
    const puz=$('[data-tg-puz]',art),pzr=puz&&$('.tg-pzr',puz),pzb=puz&&$('.tg-pzb',puz);let PZ=null,pzDrag=null;
    const pzU=()=>pzb?pzb.clientWidth/330:1;
    function pzSet(){if(!pzr||!PZ)return;pzr.style.transform='translate3d('+PZ.x.toFixed(1)+'px,'+PZ.y.toFixed(1)+'px,0) rotate('+PZ.r.toFixed(2)+'deg)';}
    if(pzr){const u=pzU();PZ={x:64*u,y:26*u,r:6};pzSet();}
    function pzSolve(){if(!puz||puz.classList.contains('tg-pz-ok'))return;puz.classList.add('tg-pz-ok');PZ={x:0,y:0,r:0};pzr.style.transition=reduce?'none':'transform .45s cubic-bezier(.34,1.56,.64,1)';pzSet();
      const h=$('.tg-pzh',puz);if(h)h.textContent='khớp rồi! hai đứa về chung một khung hình rồi nè';pzr.removeAttribute('tabindex');award('puzzle');}
    const onPzDown=e=>{if(!pzr||puz.classList.contains('tg-pz-ok'))return;e.preventDefault();try{pzr.setPointerCapture(e.pointerId);}catch(x){}pzr.style.transition='none';pzDrag={x0:e.clientX,y0:e.clientY,px:PZ.x,py:PZ.y};pzr.classList.add('tg-lift');};
    const onPzMove=e=>{if(!pzDrag)return;PZ.x=pzDrag.px+(e.clientX-pzDrag.x0);PZ.y=pzDrag.py+(e.clientY-pzDrag.y0);const d=Math.hypot(PZ.x,PZ.y),u=pzU();PZ.r=Math.min(6,d/(64*u)*6);pzSet();};
    const onPzUp=()=>{if(!pzDrag)return;pzDrag=null;pzr.classList.remove('tg-lift');const u=pzU();if(Math.abs(PZ.x)<22*u&&Math.abs(PZ.y)<22*u)pzSolve();};
    const onPzKey=e=>{if(!pzr||puz.classList.contains('tg-pz-ok'))return;if(e.key==='Enter'||e.key===' '){e.preventDefault();pzSolve();}};
    if(pzr){pzr.addEventListener('pointerdown',onPzDown);pzr.addEventListener('pointermove',onPzMove);pzr.addEventListener('pointerup',onPzUp);pzr.addEventListener('pointercancel',onPzUp);pzr.addEventListener('keydown',onPzKey);}
    const albumList=()=>{const s=$('.tg-strip',art);try{return JSON.parse(s&&s.dataset.tgList||'[]');}catch(e){return [];}};
    const title=()=>{const a=$('.tg-n1',art),b=$('.tg-n2',art);return a&&b?a.textContent+' & '+b.textContent:'';};
    /* ---- 4 · colour mixing ---- */
    const mix=$('[data-tg-mix]',art);const MA={};
    if(mix)$$('.tg-dial',mix).forEach(el=>{MA[el.dataset.k]=+el.getAttribute('aria-valuenow')||0;});
    function mixPaint(){if(!mix)return;const L={Y:'vàng',M:'hồng',C:'xanh'};let worst='',wv=0,sum=0;
      $$('.tg-dial',mix).forEach(el=>{const k=el.dataset.k,a=MA[k];el.style.setProperty('--a',a+'deg');el.setAttribute('aria-valuenow',Math.round(a));const v=Math.min(1,Math.abs(a)/80);sum+=Math.abs(a);
        const ov=$('.tg-c'+(k==='Y'?'y':k==='M'?'m':'c'),mix);if(ov)ov.style.opacity=(v*.62).toFixed(3);if(Math.abs(a)>wv){wv=Math.abs(a);worst=k;}});
      const m=Math.max(0,Math.round(100-sum/3/1.35));const bar=$('.tg-meter i',mix),em=$('.tg-meter em',mix);if(bar)bar.style.width=m+'%';if(em)em.textContent='khớp màu '+m+'%';
      const cap=$('.tg-mpic figcaption',mix);if(cap&&!mix.classList.contains('tg-ok'))cap.textContent=wv<10?'gần đúng rồi…':'còn hơi ngả '+(worst==='C'?'xanh':worst==='M'?'hồng':'vàng')+'…';}
    function mixCheck(){if(!mix||mix.classList.contains('tg-ok'))return;if(Object.keys(MA).every(k=>Math.abs(MA[k])<9)){Object.keys(MA).forEach(k=>MA[k]=0);mix.classList.add('tg-ok');mixPaint();
      const cap=$('.tg-mpic figcaption',mix);if(cap)cap.textContent='đúng màu rồi nè ♥';const em=$('.tg-meter em',mix);if(em)em.textContent='khớp màu 100% · chuẩn thợ in!';award('mix');}}
    let dg=null;
    const angOf=(el,e)=>{const r=el.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI;};
    const onDialDown=e=>{const el=e.target.closest('.tg-dial');if(!el||!mix||mix.classList.contains('tg-ok'))return;e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(x){}dg={el,k:el.dataset.k,last:angOf(el,e)};el.classList.add('tg-turn');};
    const onDialMove=e=>{if(!dg)return;const a=angOf(dg.el,e);let dd=a-dg.last;if(dd>180)dd-=360;if(dd<-180)dd+=360;dg.last=a;MA[dg.k]=Math.max(-135,Math.min(135,MA[dg.k]+dd));mixPaint();};
    const onDialUp=()=>{if(!dg)return;dg.el.classList.remove('tg-turn');dg=null;mixCheck();};
    const onDialKey=e=>{const el=e.target.closest&&e.target.closest('.tg-dial');if(!el||!mix||mix.classList.contains('tg-ok'))return;const st={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(!st)return;e.preventDefault();MA[el.dataset.k]=Math.max(-135,Math.min(135,MA[el.dataset.k]+st));mixPaint();mixCheck();};
    if(mix){mix.addEventListener('pointerdown',onDialDown);mix.addEventListener('pointermove',onDialMove);mix.addEventListener('pointerup',onDialUp);mix.addEventListener('pointercancel',onDialUp);mix.addEventListener('keydown',onDialKey);mixPaint();}
    /* ---- 5 · the red thread ---- */
    const th=$('[data-tg-thread]',art),svg=th&&$('.tg-bsvg',th);let TP=null,moves=0,drag=null,solved=false;
    if(svg){try{TP=JSON.parse(svg.dataset.p);}catch(e){TP=null;}}
    function thDraw(){if(!svg||!TP)return;$$('.tg-nd',svg).forEach(g=>{const i=+g.dataset.n;g.setAttribute('transform','translate('+TP[i][0].toFixed(1)+' '+TP[i][1].toFixed(1)+')');});
      $$('.tg-e',svg).forEach(g=>{const [a,b]=HE[+g.dataset.e];$$('line',g).forEach(l=>{l.setAttribute('x1',TP[a][0].toFixed(1));l.setAttribute('y1',TP[a][1].toFixed(1));l.setAttribute('x2',TP[b][0].toFixed(1));l.setAttribute('y2',TP[b][1].toFixed(1));});});
      const X=crosses(TP);$('.tg-xs',svg).innerHTML=solved?'':X.map(x=>'<circle cx="'+x[0].toFixed(1)+'" cy="'+x[1].toFixed(1)+'" r="7"/>').join('');
      const cx=$('[data-tg-x]',th);if(cx)cx.textContent=solved?'Duyên đã nối ✓':X.length?'Còn '+X.length+' chỗ chéo':'Hết chỗ chéo rồi!';return X.length;}
    const svgPt=e=>{const m=svg.getScreenCTM();if(!m)return null;const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(m.inverse());return [Math.max(26,Math.min(324,q.x)),Math.max(26,Math.min(354,q.y))];};
    function thSolve(){if(solved)return;solved=true;th.classList.add('tg-solved');const from=TP.map(p=>p.slice()),t0=performance.now(),D=reduce?1:900;
      const ease=t=>{const c1=1.4,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
      const step=now=>{if(stopped)return;const t=Math.min(1,(now-t0)/D),k=reduce?1:ease(t);TP=from.map((p,i)=>[p[0]+(HN[i][0]-p[0])*k,p[1]+(HN[i][1]-p[1])*k]);thDraw();if(t<1)requestAnimationFrame(step);else{th.classList.add('tg-heart');later(()=>{feed($('.tg-slipw',th),1500);award('thread');},reduce?0:700);}};
      requestAnimationFrame(step);}
    const onThDown=e=>{const g=e.target.closest('.tg-nd');if(!g||solved)return;e.preventDefault();try{svg.setPointerCapture(e.pointerId);}catch(x){}drag={i:+g.dataset.n,g,moved:false};g.classList.add('tg-drag');th.classList.add('tg-touched');};
    const onThMove=e=>{if(!drag)return;const p=svgPt(e);if(!p)return;TP[drag.i]=p;drag.moved=true;thDraw();};
    const onThUp=()=>{if(!drag)return;drag.g.classList.remove('tg-drag');if(drag.moved){moves++;const mv=$('[data-tg-mv]',th);if(mv)mv.textContent='Lượt kéo '+moves;}drag=null;if(thDraw()===0)thSolve();};
    function thHint(){if(solved||!TP)return;th.classList.add('tg-touched');let best=-1,bc=-1;
      for(let i=0;i<TP.length;i++){if(Math.hypot(TP[i][0]-HN[i][0],TP[i][1]-HN[i][1])<2)continue;let c=0;HE.forEach((e,ei)=>{if(e[0]!==i&&e[1]!==i)return;HE.forEach((f,fi)=>{if(fi===ei||f[0]===e[0]||f[0]===e[1]||f[1]===e[0]||f[1]===e[1])return;if(xpt(TP[e[0]],TP[e[1]],TP[f[0]],TP[f[1]]))c++;});});if(c>bc){bc=c;best=i;}}
      if(best<0)return;const from=TP[best].slice(),to=HN[best],t0=performance.now();moves++;const mv=$('[data-tg-mv]',th);if(mv)mv.textContent='Lượt kéo '+moves;
      const step=now=>{if(stopped)return;const t=Math.min(1,(now-t0)/(reduce?1:420)),k=1-Math.pow(1-t,3);TP[best]=[from[0]+(to[0]-from[0])*k,from[1]+(to[1]-from[1])*k];const n=thDraw();if(t<1)requestAnimationFrame(step);else if(n===0)thSolve();};requestAnimationFrame(step);}
    if(svg&&TP){svg.addEventListener('pointerdown',onThDown);svg.addEventListener('pointermove',onThMove);svg.addEventListener('pointerup',onThUp);svg.addEventListener('pointercancel',onThUp);}
    /* ---- 6 · reply: print the guest's ticket ---- */
    const box=$('#rsvp-box',art),prq=$('.tg-prq',art);let gname='',gatt='';
    const fm=$('#rsvp-form',art);
    const onSub=()=>{const n=$('#rsvp-name',fm);gname=n?n.value.trim():'';const a=$('input[name=attend]:checked',fm);gatt=a?a.value:'';
      if(o.mode!=='live'&&gname&&gatt)later(()=>ticket(false),350);};   /* the sample card saves nothing, but still prints the ticket so the couple sees what guests get */
    if(fm)fm.addEventListener('submit',onSub,true);
    function ticket(quiet){if(!prq||prq.classList.contains('tg-on'))return;const n=$('.tg-qn',prq);if(n&&gname)n.textContent=gname;
      if(gatt==='khong'){const s=$('.tg-qtl small',prq);if(s)s.textContent='Thẻ cảm ơn';const h=$('.tg-qh',prq);if(h)h.textContent='tiếc ghê, hẹn bạn dịp khác nha';}else{const h=$('.tg-qh',prq);if(h)h.textContent='vé của bạn nè, nhớ mang theo nụ cười nha';}
      if(quiet||reduce)prq.classList.add('tg-on','tg-inst');else feed(prq,1400);award('rsvp',quiet);}
    if(box){const done0=$('.rsvp-done',box);if(done0&&!$('.sy-closed',box))ticket(true);
      if('MutationObserver' in window){mo=new MutationObserver(()=>{const dn=$('.rsvp-done',box);if(dn&&!$('.sy-closed',box))ticket(false);});mo.observe(box,{childList:true,subtree:true});}}
    /* ---- 6 · the secret photo ---- */
    function secret(){if(!fin||got.length<avail.length)return;fin.classList.add('tg-secret-on');const m=$('.tg-stm',fin);if(m)m.textContent='Tấm ảnh bí mật đang in…';const b=$('[data-tg-secret]',fin);if(b)b.hidden=true;
      feed($('.tg-secw',fin),2000);later(()=>{if(m)m.textContent='Tặng riêng bạn ♥';},reduce?0:2100);}
    /* ---- the gift box: the lid pops, the envelope rises, hearts fly, then the QR box opens ---- */
    const gb=$('[data-tg-gift]',art);
    function giftOpen(fromBtn){if(!gb)return;const first=!gb.classList.contains('tg-open');
      if(first){gb.classList.add('tg-open');if(!reduce)for(let i=0;i<7;i++){const h=document.createElement('span');h.className='tg-gfh';h.innerHTML=HEART;h.setAttribute('aria-hidden','true');
        h.style.setProperty('--dx',((i-3)*22+(Math.random()-.5)*14).toFixed(0));h.style.setProperty('--r',((Math.random()-.5)*70).toFixed(0)+'deg');h.style.setProperty('--dl',(i*.05+.12).toFixed(2)+'s');gb.appendChild(h);setTimeout(()=>h.remove(),1800);}}
      if(!fromBtn)later(()=>{const b=$('[data-gift]',art);if(b)b.click();},first&&!reduce?820:0);}
    /* ---- hearts on the programme ---- */
    function heart(b){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));if(!on||reduce)return;
      const w=b.parentElement;for(let i=0;i<6;i++){const h=document.createElement('i');h.className='tg-hfly';h.innerHTML=HEART;h.style.setProperty('--dx',((Math.random()-.5)*70).toFixed(0));h.style.setProperty('--dl',(i*.06).toFixed(2)+'s');w.appendChild(h);setTimeout(()=>h.remove(),1300);}}
    /* ---- clicks ---- */
    const onClick=e=>{
      if(printing&&e.target.closest('.tg-cv')){finish();return;}
      if(e.target.closest('[data-tg-gift]')){giftOpen(false);return;}
      if(e.target.closest('[data-gift]'))giftOpen(true);
      const dd=e.target.closest('[data-tg-day]');if(dd){day(dd);return;}
      const fx=e.target.closest('[data-tg-fx]');if(fx){const L=albumList();if(L.length)viewer(L,+fx.dataset.tgFx,title());return;}
      const ab=e.target.closest('[data-tg-album]');if(ab){const L=albumList();if(L.length)viewer(L,0,title());return;}
      if(e.target.closest('[data-tg-hint]')){thHint();return;}
      const hb=e.target.closest('[data-tg-heart]');if(hb){heart(hb);return;}
      if(e.target.closest('[data-tg-secret]')){secret();return;}
    };
    const onKey=e=>{if(e.key!=='Enter'&&e.key!==' ')return;const fx=e.target.closest&&e.target.closest('[data-tg-fx]');if(fx){e.preventDefault();onClick({target:fx});}};
    art.addEventListener('click',onClick);art.addEventListener('keydown',onKey);
    /* ---- long names stay on one line ---- */
    const fitAll=()=>{const fit=(el,min)=>{if(!el||!el.clientWidth)return;el.style.fontSize='';let fs=parseFloat(getComputedStyle(el).fontSize),n=0;while(el.scrollWidth>el.clientWidth+1&&fs>min&&n<34){fs*=.94;el.style.fontSize=fs.toFixed(2)+'px';n++;}};
      $$('.tg-n1,.tg-n2',art).forEach(el=>fit(el,16));$$('.tg-cn,.tg-pair span,.tg-sig span,.tg-guest',art).forEach(el=>fit(el,11));$$('.tg-sg',root).forEach(el=>fit(el,12));};
    fitAll();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(!stopped){fitAll();place();}});
    /* ---- depth: wool fuzz and ornaments drift at their own pace ---- */
    const PX=reduce?[]:$$('[data-px]',art);let raf=0;
    const pxRun=()=>{raf=0;const vh=window.innerHeight||800;PX.forEach(el=>{const s=el.parentElement,r=s.getBoundingClientRect();if(r.bottom<-100||r.top>vh+100)return;const k=+el.dataset.px||.1;el.style.transform='translate3d(0,'+((r.top+r.height/2-vh/2)*-k).toFixed(1)+'px,0)';});};
    const onScroll=()=>{if(!raf)raf=requestAnimationFrame(pxRun);};
    if(PX.length){pxOn=true;window.addEventListener('scroll',onScroll,{passive:true});root.addEventListener('scroll',onScroll,{passive:true});pxRun();}
    /* ---- keep the opener's name and ticket in the empty space under the printer ---- */
    const stEl=$('#env-stage',root);
    const place=()=>{const f=$('.tg-cv .tg-feed',art),s=$('#env-stage',root);if(!f||!s)return;const r=f.getBoundingClientRect(),q=s.getBoundingClientRect();s.style.setProperty('--fx',(r.left-q.left)+'px');s.style.setProperty('--fy',(r.top-q.top)+'px');s.style.setProperty('--fw',r.width+'px');s.style.setProperty('--fh',r.height+'px');};
    const onRs=()=>{place();fitAll();};
    if(stEl){try{if('scrollRestoration' in history)history.scrollRestoration='manual';window.scrollTo(0,0);if(root.scrollTop)root.scrollTop=0;}catch(e){}place();}window.addEventListener('resize',onRs);
    if(!reduce)art.classList.add('tg-armed');
    function reveal(){
      lock(false);art.classList.remove('tg-sealed');art.classList.add('tg-shown');if(hud)hud.classList.add('on');
      if(!done){done=true;if(api.onReveal)try{api.onReveal();}catch(e){}}
      if(reduce||io)return;
      $$('.tg-sec:not(.tg-cv)',art).forEach(s=>$$('.rv',s).forEach((el,i)=>el.style.setProperty('--rd',(Math.min(i,5)*.08).toFixed(2)+'s')));
      if('IntersectionObserver' in window){io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -10% 0px',threshold:.08});
        $$('.tg-sec:not(.tg-cv) .rv',art).forEach(el=>io.observe(el));}
      else $$('.rv',art).forEach(el=>el.classList.add('in'));
    }
    function finish(){if(!printing)return;printing=false;T.forEach(clearTimeout);T=[];try{if(ac)ac.suspend();}catch(e){}
      art.classList.remove('tg-play','tg-c1','tg-c2','tg-sealed');art.classList.add('tg-printed');const st2=document.getElementById('env-stage');if(st2)st2.classList.add('gone');
      reveal();setTimeout(()=>{try{if(ac&&ac.state==='suspended')ac.resume();}catch(e){}award('print');},350);}
    ['seal','can'].forEach(n=>{try{const im=new Image();im.decoding='async';im.src=IM(n);}catch(e){}});
    const api={reveal,onReveal:null,
      open(){
        if(opened)return;opened=true;const st2=document.getElementById('env-stage');
        if(reduce||!st2||!art.classList.contains('tg-sealed')){art.classList.remove('tg-sealed');if(st2)st2.classList.add('gone');reveal();award('print',true);return;}
        place();st2.classList.add('tg-go');printing=true;art.classList.add('tg-play','tg-c1');
        whir([[.25,1.05],[1.15,1.65],[1.8,2.6],[2.7,3.2],[3.35,4.75]],.045);
        later(()=>{st2.style.pointerEvents='none';},500);
        later(()=>{art.classList.remove('tg-c1');art.classList.add('tg-c2');},1700);
        later(()=>art.classList.remove('tg-c2'),3350);
        later(finish,5600);
      },
      skip(){if(printing)finish();else{art.classList.remove('tg-sealed');reveal();}},
      stop(){stopped=true;T.forEach(clearTimeout);lock(false);if(io)io.disconnect();if(mo)mo.disconnect();art.removeEventListener('click',onClick);art.removeEventListener('keydown',onKey);window.removeEventListener('resize',onRs);
        if(pxOn){window.removeEventListener('scroll',onScroll);root.removeEventListener('scroll',onScroll);}if(raf)cancelAnimationFrame(raf);
        if(mix){mix.removeEventListener('pointerdown',onDialDown);mix.removeEventListener('pointermove',onDialMove);mix.removeEventListener('pointerup',onDialUp);mix.removeEventListener('pointercancel',onDialUp);mix.removeEventListener('keydown',onDialKey);}
        if(svg){svg.removeEventListener('pointerdown',onThDown);svg.removeEventListener('pointermove',onThMove);svg.removeEventListener('pointerup',onThUp);svg.removeEventListener('pointercancel',onThUp);}
        if(fm)fm.removeEventListener('submit',onSub,true);
        if(rollRaf)cancelAnimationFrame(rollRaf);if(rollIO)rollIO.disconnect();
        if(pzr){pzr.removeEventListener('pointerdown',onPzDown);pzr.removeEventListener('pointermove',onPzMove);pzr.removeEventListener('pointerup',onPzUp);pzr.removeEventListener('pointercancel',onPzUp);pzr.removeEventListener('keydown',onPzKey);}
        [hud,toastEl,$('.tg-sheet',root),$('.tg-av')].forEach(el=>{if(el)el.remove();});document.documentElement.classList.remove('tg-avlock');try{if(ac)ac.close();}catch(e){}}};
    if(stEl)lock(true);else{opened=true;reveal();}
    return api;
  }
  return {article,env,mini,start};
})();

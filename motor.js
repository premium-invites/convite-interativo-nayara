/* Premium Invites — adaptação da base WhatsApp v1.8.3 para artes com hotspots.
   Navegação visual, editor, mídias e recuperação de estado. Sem RSVP por lista. */
(()=>{'use strict';
  const C=window.CONFIG;
  if(!C||C.confirmacao?.usarListaSupabase===true){document.body.textContent='Configuração ausente ou motor RSVP incompatível.';return;}
  const q=s=>document.querySelector(s),stage=q('#stage'),main=q('#mainAreas');
  const F=C.funcionalidades||{},T=C.textos||{},nav={abrirLinksNaMesmaAba:true,pausarMusicaEmSegundoPlano:true,retomarMusicaAoVoltar:true,preservarEstadoDoConvite:true,repetirAnimacaoAoVoltar:false,...C.navegacao};
  const edit=new URLSearchParams(location.search).get('editor')==='1';
  const areas=new Map(),places=JSON.parse(JSON.stringify(C.hotspots||{})),appearances={...C.aparenciaBotoes};
  const names={confirm:'Confirmar presença',map:'Localização',gift:'Sugestões de presentes',manual:'Manual do convidado',dress:'Dress code',album:'Álbum digital',info:'Informações',pix:'Copiar chave Pix',voltarManual:'Voltar (Manual)',voltarDress:'Voltar (Dress Code)',voltarPresentes:'Voltar (Presentes)',confirmarSim:'Confirmar presença (WhatsApp)',confirmarNao:'Não poderei comparecer (WhatsApp)',voltarConfirmacao:'Voltar (Confirmação)',abrirMapa:'Abrir no mapa',voltarLocalizacao:'Voltar (Localização)',contatoInfo:'Mais informações',fecharInfo:'Fechar Info'};
  const mainKeys=['confirm','map','gift','manual','dress','album'];
  const icons={confirm:'✓',map:'⌖',gift:'♢',manual:'☰',dress:'✧',album:'▤',info:'i',confirmarSim:'✓',confirmarNao:'×',abrirMapa:'⌖'};
  const video=q('#openingVideo'),music=new Audio(),musicButton=q('#musicControl'),musicPrompt=q('#musicPrompt');
  music.loop=true;music.preload='auto';music.volume=Math.max(0,Math.min(1,Number(C.midia?.volume??.5)));
  let current='carta',opened=false,manualPause=false,wanted=false,away=false,playSequence=0,noticeTimer=0;
  const navKey='premium-invite-nav-v182:'+location.pathname;
  const permitted=['principal',...(F.manual?['manual']:[]),...(F.dresscode?['dresscode']:[]),...(F.presentes?['presentes']:[]),...(F.confirmar&&C.fluxo?.confirmacaoVisual!==false?['confirmacao']:[]),...(F.localizacao&&C.fluxo?.localizacaoVisual!==false?['localizacao']:[])];
  const root=document.documentElement.style;
  for(const [k,v] of Object.entries({fundo:C.tema?.corFundo,destaque:C.tema?.corDestaque,texto:C.tema?.corTexto,vidro:C.tema?.vidro,borda:C.tema?.bordaVidro}))if(v)root.setProperty('--'+k,v);
  q('meta[name="theme-color"]').content=C.tema?.corFundo||'#4d202c';document.title=`Convite ${C.nome||'Especial'} | Premium Invites`;
  for(const id of ['carta',...permitted])if((id!=='carta'||F.carta)&&C.artes?.[id])q('#'+id+' .art').src=C.artes[id];
  q('#infoCard .art').src=C.artes.info;
  q('#principal .art').alt=`${C.nome} — ${C.idade||'Aniversário'} — ${C.local||''}`;
  q('#coverPrompt').textContent=T.abrir||'Toque para abrir';q('#coverPrompt').hidden=C.carta?.instrucaoNaArte===true;
  q('#skipVideo').textContent=T.pularVideo||'Pular vídeo';q('#skipVideo').hidden=C.midia?.mostrarPularVideo===false;
  if(F.musica&&C.artes.musica)music.src=C.artes.musica;
  if(F.video&&C.artes.video){video.src=C.artes.video;video.muted=C.midia?.videoMudo!==false;video.defaultMuted=video.muted;if(video.muted)video.setAttribute('muted','');}
  function show(id){
    if(!q('#'+id+'.screen'))return;
    closeInfo(false);clearTimeout(noticeTimer);q('.notice')?.remove();
    for(const s of document.querySelectorAll('.screen')){const active=s.id===id;s.classList.toggle('active',active);s.setAttribute('aria-hidden',String(!active));s.inert=!active;}
    current=id;if(id!=='videoScreen')video.pause();
    musicButton.style.display=F.musica&&music.src&&id!=='carta'&&!edit?'grid':'none';
  }
  function toast(message){clearTimeout(noticeTimer);q('.notice')?.remove();const n=document.createElement('div');n.className='notice';n.setAttribute('role','status');n.textContent=message;stage.append(n);noticeTimer=setTimeout(()=>n.remove(),3500);}
  let infoReturn=null;
  function openInfo(){infoReturn=document.activeElement;q('#infoScrim').classList.add('open');q('#infoDismiss').focus();}
  function closeInfo(restore=true){const s=q('#infoScrim'),was=s.classList.contains('open');s.classList.remove('open');if(was&&restore&&infoReturn?.isConnected)infoReturn.focus({preventScroll:true});}
  q('#infoScrim').addEventListener('click',e=>{if(e.target===q('#infoScrim')&&!edit)closeInfo();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!edit)closeInfo();if(e.key==='Tab'&&q('#infoScrim').classList.contains('open')&&!edit){const list=[q('#infoDismiss'),q('[data-key="contatoInfo"]')];if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list[1].focus()}else if(!e.shiftKey&&document.activeElement===list[1]){e.preventDefault();list[0].focus()}}});
  function syncMusic(){const playing=!music.paused&&!music.ended;musicButton.textContent=playing?'♫':'♪';musicButton.setAttribute('aria-label',playing?'Pausar música':'Ativar música');if(playing)musicPrompt.classList.remove('show');}
  function promptMusic(text='🎵 Toque para ouvir a música'){if(edit||!F.musica||!music.src||current==='carta')return;musicPrompt.textContent=text;musicPrompt.classList.add('show');}
  function startMusic(){
    if(edit||!F.musica||!music.src)return;
    manualPause=false;wanted=true;away=false;
    if(document.hidden&&nav.pausarMusicaEmSegundoPlano){away=true;return;}
    const seq=++playSequence;
    const fail=()=>{if(seq===playSequence&&!manualPause&&!away&&!document.hidden){syncMusic();promptMusic();}};
    try{const p=music.play();if(p?.then)p.then(()=>{if(seq===playSequence)syncMusic();}).catch(fail);}catch{fail();}
  }
  function saveNavigation(){
    if(edit||!nav.preservarEstadoDoConvite)return;
    const snap={path:location.pathname,screen:current==='videoScreen'?'principal':current,opened:opened||current!=='carta',wanted:wanted&&!manualPause,manual:manualPause,time:Number.isFinite(music.currentTime)?music.currentTime:0};
    try{history.replaceState({...history.state,premiumInvite:snap},'');sessionStorage.setItem(navKey,JSON.stringify(snap));}catch{}
  }
  function suspendMusic(){if(edit||!nav.pausarMusicaEmSegundoPlano)return;away=true;playSequence++;music.pause();musicPrompt.classList.remove('show');syncMusic();}
  function resumeAfterReturn(){if(edit||document.hidden||!away)return;away=false;if(!wanted||manualPause)return;if(nav.retomarMusicaAoVoltar)startMusic();else promptMusic('🎵 Retomar música');}
  function restoreNavigation(){
    if(edit||!nav.preservarEstadoDoConvite||nav.repetirAnimacaoAoVoltar)return false;
    const entry=performance.getEntriesByType?.('navigation')?.[0];
    if(entry?.type!=='back_forward'&&performance.navigation?.type!==2){try{const state={...history.state};delete state.premiumInvite;history.replaceState(state,'');sessionStorage.removeItem(navKey);}catch{}return false;}
    let snap=history.state?.premiumInvite;try{if(!snap)snap=JSON.parse(sessionStorage.getItem(navKey)||'null');}catch{}
    if(!snap?.opened||snap.path!==location.pathname)return false;
    opened=true;manualPause=snap.manual===true;wanted=snap.wanted===true&&!manualPause;show(permitted.includes(snap.screen)?snap.screen:'principal');
    const seek=()=>{if(Number.isFinite(snap.time)&&Number.isFinite(music.duration)&&music.duration>0){try{music.currentTime=Math.max(0,Math.min(snap.time,music.duration-.05));}catch{}}};
    if(music.readyState>=1)seek();else music.addEventListener('loadedmetadata',seek,{once:true});
    if(wanted){away=true;resumeAfterReturn();}return true;
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){saveNavigation();suspendMusic();}else resumeAfterReturn();});
  window.addEventListener('pagehide',()=>{saveNavigation();suspendMusic();});window.addEventListener('pageshow',resumeAfterReturn);window.addEventListener('focus',resumeAfterReturn);
  music.addEventListener('play',()=>{if(manualPause||(nav.pausarMusicaEmSegundoPlano&&(away||document.hidden))){music.pause();return;}syncMusic();});
  music.addEventListener('pause',()=>{syncMusic();if(wanted&&!manualPause&&!away&&!document.hidden)promptMusic();});
  music.addEventListener('error',()=>{syncMusic();if(wanted&&!manualPause&&!away&&!document.hidden)promptMusic('🎵 Tentar ativar a música');});
  musicPrompt.onclick=startMusic;musicButton.onclick=()=>{if(music.paused)startMusic();else{manualPause=true;wanted=false;playSequence++;music.pause();musicPrompt.classList.remove('show');syncMusic();saveNavigation();}};
  function finishOpening(){if(current==='videoScreen'||current==='carta')show('principal');}
  function enter(){
    if(opened||edit)return;opened=true;
    if(F.video&&video.src){show('videoScreen');startMusic();try{video.currentTime=0;const p=video.play();p?.catch(()=>finishOpening());}catch{finishOpening();}}
    else{show('principal');startMusic();}
  }
  q('#openCover').onclick=enter;q('#skipVideo').onclick=finishOpening;video.addEventListener('ended',finishOpening);video.addEventListener('error',()=>{if(current==='videoScreen')finishOpening();});
  function safeURL(url){if(typeof url!=='string'||!url.trim())return null;try{const u=new URL(url,location.href);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch{return null;}}
  function openURL(url,pending='Link ainda não configurado.'){const safe=safeURL(url);if(!safe){toast(pending);return;}
    saveNavigation();if(nav.pausarMusicaEmSegundoPlano)suspendMusic();
    if(nav.abrirLinksNaMesmaAba)location.assign(safe);else window.open(safe,'_blank','noopener,noreferrer');
    if(nav.pausarMusicaEmSegundoPlano)setTimeout(()=>{if(away&&!document.hidden&&wanted&&!manualPause)promptMusic('🎵 Retomar música');},700);
  }
  function openWhatsApp(data){const n=String(data?.numero||'').replace(/\D/g,'');if(n.length<10){toast('WhatsApp ainda não configurado.');return;}openURL('https://wa.me/'+n+'?text='+encodeURIComponent(data.mensagem||''));}
  function openMap(){openURL(C.mapa,T.mapaPendente||'A localização será disponibilizada em breve.');}
  async function copyPix(){const key=C.pix?.chave?.trim();if(!key){toast('Chave Pix não configurada.');return;}try{await navigator.clipboard.writeText(key);toast('Chave Pix copiada!');}catch{toast('Não foi possível copiar a chave.');}}
  const back=()=>show('principal');
  const actions={confirm:()=>C.fluxo?.confirmacaoVisual===false?openWhatsApp(C.whatsapp):show('confirmacao'),map:()=>C.fluxo?.localizacaoVisual===false?openMap():show('localizacao'),gift:()=>show('presentes'),manual:()=>show('manual'),dress:()=>show('dresscode'),album:()=>openURL(C.album?.link),info:openInfo,pix:copyPix,confirmarSim:()=>openWhatsApp(C.whatsapp),confirmarNao:()=>openWhatsApp({...C.whatsapp,mensagem:C.whatsapp?.mensagemRecusa}),abrirMapa:openMap,voltarConfirmacao:back,voltarLocalizacao:back,voltarManual:back,voltarDress:back,voltarPresentes:back,contatoInfo:()=>openWhatsApp(C.contatoStudio),fecharInfo:()=>closeInfo()};
  function appearance(key){return {invisivel:'transparent',glass:'glass',utilitario:'utility'}[appearances[key]]||'transparent';}
  function applyAppearance(key){const el=areas.get(key);if(el){el.classList.remove('transparent','glass','utility');el.classList.add(appearance(key));}}
  function position(el,key){const p=places[key];if(!p)throw Error('Hotspot ausente: '+key);for(const n of ['left','top','width','height'])el.style[n]=Number(p[n])+'%';}
  function register(el,key){el.dataset.key=key;el.dataset.editor=names[key]||key;areas.set(key,el);applyAppearance(key);position(el,key);if(edit){const h=document.createElement('span');h.className='resize-handle';h.setAttribute('aria-hidden','true');el.append(h);}el.addEventListener('click',e=>{if(edit){e.preventDefault();return;}actions[key]?.();});return el;}
  function makeArea(key,parent,label=names[key],symbol=icons[key]){const el=document.createElement('button');el.type='button';el.className='area'+(key==='info'?' info-button':'');el.setAttribute('aria-label',label);if(symbol){const sp=document.createElement('span');sp.className='sym';sp.textContent=symbol;el.append(sp);}if(key!=='info'&&(!mainKeys.includes(key)||C.principal?.mostrarRotulos!==false)){const sp=document.createElement('span');sp.className='lbl';sp.textContent=label;el.append(sp);}parent.append(el);return register(el,key);}
  const active=[['confirm',F.confirmar],['map',F.localizacao],['gift',F.presentes],['manual',F.manual],['dress',F.dresscode],['album',C.album?.ativo]].filter(x=>x[1]).map(x=>x[0]);
  if(C.principal?.layout==='automatico'){const w=Number(C.principal.tamanhoGlass)||23,gap=4,h=w*9/16,top=Number(C.principal.topoGlass)||61;const groups=active.length===4?[active.slice(0,2),active.slice(2)]:Array.from({length:Math.ceil(active.length/3)},(_,i)=>active.slice(i*3,i*3+3));groups.forEach((g,r)=>g.forEach((key,i)=>places[key]={left:(100-g.length*w-(g.length-1)*gap)/2+i*(w+gap),top:top+r*(h+2.2),width:w,height:h}));}
  active.forEach(k=>makeArea(k,main));makeArea('info',main);
  const addBack=(holder,key)=>makeArea(key,q(holder),T.voltar||'Voltar',null);
  if(F.manual)addBack('#manualAreas','voltarManual');if(F.dresscode)addBack('#dressAreas','voltarDress');if(F.presentes)addBack('#giftAreas','voltarPresentes');
  if(F.confirmar&&C.fluxo?.confirmacaoVisual!==false){makeArea('confirmarSim',q('#confirmAreas'),'Confirmar presença');makeArea('confirmarNao',q('#confirmAreas'),'Não poderei comparecer');addBack('#confirmAreas','voltarConfirmacao');}
  if(F.localizacao&&C.fluxo?.localizacaoVisual!==false){makeArea('abrirMapa',q('#mapAreas'));addBack('#mapAreas','voltarLocalizacao');}
  if(F.pix)makeArea('pix',C.pix?.tela==='principal'?main:q('#giftAreas'),C.pix?.texto||names.pix,'⧉');
  makeArea('contatoInfo',q('#infoAreas'));register(q('#infoDismiss'),'fecharInfo');
  if(F.contagem&&places.contador){const el=document.createElement('div');el.className='area countdown-area';el.style.pointerEvents='none';const content=document.createElement('div');content.className='countdown';const units=['DIAS','HORAS','MIN','SEG'];const values=units.map(label=>{const unit=document.createElement('span');unit.className='countdown-unit';const value=document.createElement('strong');value.className='countdown-value';const caption=document.createElement('small');caption.className='countdown-label';caption.textContent=label;unit.append(value,caption);content.append(unit);return value;});el.append(content);main.append(el);position(el,'contador');const tick=()=>{const ms=new Date(C.dataEvento).getTime()-Date.now();if(!Number.isFinite(ms)){content.textContent='Data não configurada';content.classList.add('countdown-finished');}else if(ms<=0){content.textContent=C.contagem?.textoFinal||'A festa começou!';content.classList.add('countdown-finished');}else{content.classList.remove('countdown-finished');const parts=[Math.floor(ms/864e5),Math.floor(ms%864e5/36e5),Math.floor(ms%36e5/6e4),Math.floor(ms%6e4/1e3)];parts.forEach((part,index)=>values[index].textContent=String(part).padStart(2,'0'));}};tick();setInterval(tick,1000);}
  if(!restoreNavigation()){if(F.carta)show('carta');else{opened=true;show('principal');promptMusic();}}
  if(edit){
    document.body.classList.add('editor-on');q('#editorUI').classList.add('open');
    const view=q('#editView'),target=q('#editTarget'),appearancePicker=q('#editAppearance');
    const holders={principal:main,manual:q('#manualAreas'),dresscode:q('#dressAreas'),presentes:q('#giftAreas'),confirmacao:q('#confirmAreas'),localizacao:q('#mapAreas'),info:q('#infoCard')};
    let selected=null,drag=null;const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
    const elements=()=>[...holders[view.value].querySelectorAll('.area[data-key]')];
    function select(key){selected=key;for(const el of areas.values())el.dataset.selected=String(el.dataset.key===key);target.value=key||'';appearancePicker.value=appearances[key]||'invisivel';appearancePicker.disabled=!key;}
    function switchView(){if(view.value==='info'){show('principal');openInfo();}else show(view.value);const keys=elements().map(el=>el.dataset.key);target.replaceChildren(...keys.map(key=>{const opt=document.createElement('option');opt.value=key;opt.textContent=names[key];return opt;}));target.disabled=!keys.length;select(keys[0]||null);}
    for(const opt of [...view.options])if(opt.value!=='info'&&!permitted.includes(opt.value))opt.remove();
    view.onchange=switchView;target.onchange=()=>select(target.value);appearancePicker.onchange=()=>{if(selected){appearances[selected]=appearancePicker.value;applyAppearance(selected);}};
    q('#editAllInvisible').onclick=()=>{for(const el of elements()){appearances[el.dataset.key]='invisivel';applyAppearance(el.dataset.key);}if(selected)appearancePicker.value='invisivel';};
    q('#editPreview').onchange=e=>document.body.classList.toggle('editor-preview-mode',e.target.checked);
    q('#editMinimize').onclick=()=>{const collapsed=q('#editorUI').classList.toggle('editor-collapsed');q('#editMinimize').textContent=collapsed?'Expandir editor':'Minimizar editor';};
    stage.addEventListener('pointerdown',e=>{if(q('#editPreview').checked)return;const el=e.target.closest('.area[data-key]');if(!el||!elements().includes(el))return;e.preventDefault();const key=el.dataset.key;select(key);drag={el,key,rect:(el.closest('#infoCard')||stage).getBoundingClientRect(),x:e.clientX,y:e.clientY,start:{...places[key]},resize:!!e.target.closest('.resize-handle')};el.setPointerCapture(e.pointerId);});
    stage.addEventListener('pointermove',e=>{if(!drag)return;e.preventDefault();const d=drag,p={...d.start},dx=(e.clientX-d.x)/d.rect.width*100,dy=(e.clientY-d.y)/d.rect.height*100;if(d.resize){p.width=clamp(p.width+dx,5,100-p.left);p.height=clamp(p.height+dy,4,100-p.top);}else{p.left=clamp(p.left+dx,0,100-p.width);p.top=clamp(p.top+dy,0,100-p.height);}places[d.key]=Object.fromEntries(Object.entries(p).map(([k,v])=>[k,Math.round(v*100)/100]));position(d.el,d.key);});
    const end=e=>{if(drag){try{drag.el.releasePointerCapture(e.pointerId);}catch{}drag=null;}};stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
    q('#editDownload').onclick=()=>{const next={...C,principal:{...C.principal,layout:'manual'},hotspots:places,aparenciaBotoes:appearances};const file=new Blob(['window.CONFIG = '+JSON.stringify(next,null,2)+';\n'],{type:'text/javascript;charset=utf-8'});const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='config.js';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
    q('#editCopy').onclick=async()=>{const text='// Mantenha principal.layout: "manual"\n  hotspots: '+JSON.stringify(places,null,2)+',\n\n  aparenciaBotoes: '+JSON.stringify(appearances,null,2)+',';q('#editOutput').value=text;q('#editOutput').select();try{await navigator.clipboard.writeText(text);toast('Posições e aparências copiadas!');}catch{toast('Código pronto para copiar.');}};
    switchView();
  }
})();

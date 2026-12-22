/* No network writes: links open only after a click; progress stays on this device. */
(() => {
  'use strict';
  const C = window.HollyCore;
  const $ = id => document.getElementById(id);
  const storageKey = 'holly-link-desk:v1:' + location.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
  let state, startupWarning = '', tab = 'all', page = 1, pendingImport = null;
  let messageId = '', messageBaseline = '';
  const PAGE_SIZE = 20;
  try {
    const stored = localStorage.getItem(storageKey);
    state = C.parseState(stored ? JSON.parse(stored) : window.HOLLY_SEED);
  } catch {
    state = C.parseState(window.HOLLY_SEED);
    startupWarning = '保存データを読み込めませんでした。初期リストを表示しています。必要に応じてバックアップを読み込んでください。';
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(text, className, action, label) {
    const node = el('button', className, text); node.type = 'button';
    if (label) node.setAttribute('aria-label', label);
    node.addEventListener('click', action); return node;
  }
  function link(text, url, className) {
    const safe = C.safeUrl(url);
    if (!safe) return null;
    const node = el('a', className, text); node.href = safe; node.target = '_blank'; node.rel = 'noopener noreferrer'; return node;
  }
  let toastTimer;
  function toast(text) {
    clearTimeout(toastTimer); $('toast').textContent = text; $('toast').hidden = false;
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 4500);
  }
  function persist() {
    state.updatedAt = new Date().toISOString();
    try { localStorage.setItem(storageKey, JSON.stringify(state)); $('saveState').textContent = 'このブラウザーに保存済み'; return true; }
    catch { $('saveState').textContent = '未保存・バックアップ推奨'; toast('端末への保存ができません。データ管理からバックアップを保存してください。'); return false; }
  }
  const date = value => value ? new Date(value).toLocaleDateString('ja-JP', {timeZone:'Asia/Tokyo'}) : '';
  function filtered() { return C.filterLeads(state.leads, {tab,query:$('searchInput').value,industry:$('industryFilter').value,sort:$('sortSelect').value}); }
  function updateIndustries() {
    const selected = $('industryFilter').value;
    const values = [...new Set(state.leads.map(x => x.industry).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ja'));
    $('industryFilter').replaceChildren(el('option','','すべての業種')); $('industryFilter').firstChild.value = '';
    $('industryOptions').replaceChildren();
    values.forEach(value => {const option=el('option','',value); option.value=value; $('industryFilter').append(option); const item=el('option'); item.value=value; $('industryOptions').append(item);});
    if (values.includes(selected)) $('industryFilter').value = selected;
  }
  function render() {
    for (const lead of state.leads) {
      const demoPath = window.HOLLY_DEMOS?.[lead.id];
      if (demoPath && !lead.demoUrl) lead.demoUrl = 'https://yamay3731-art.github.io/-hollypage-link-desk/' + demoPath;
    }
    const counts=C.stats(state.leads), excluded=tab==='excluded', percent=counts.total?Math.round(counts.sent/counts.total*100):0;
    $('navCount').textContent=counts.total; $('excludedCount').textContent=counts.excluded;
    $('sentCount').textContent=counts.sent; $('totalCount').textContent=`/ ${counts.total}件`; $('pendingCount').textContent=counts.pending;
    $('progressPercent').replaceChildren(document.createTextNode(percent),el('small','','%'));
    $('progressBar').setAttribute('aria-valuenow',percent); $('progressFill').style.width=percent+'%';
    $('allTabCount').textContent=counts.total; $('pendingTabCount').textContent=counts.pending; $('sentTabCount').textContent=counts.sent;
    $('navLeads').classList.toggle('active',!excluded); $('navExcluded').classList.toggle('active',excluded);
    $('pageTitle').replaceChildren(document.createTextNode(excluded?'除外した店舗':'営業先リスト'),el('span','title-dot','.'));
    $('breadcrumbTitle').textContent=excluded?'除外した店舗':'営業先リスト';
    $('pageDescription').textContent=excluded?'対象外と判断した理由を、次の確認につなげる。':'本文を確認 → コピー → 連絡 → 送信記録';
    document.querySelector('.status-tabs').hidden=excluded;
    document.querySelectorAll('[data-filter]').forEach(node=>{const active=node.dataset.filter===tab;node.classList.toggle('selected',active);node.setAttribute('aria-pressed',active);});
    const list=filtered(); page=Math.max(1,Math.min(page,Math.ceil(list.length/PAGE_SIZE)||1));
    $('listCount').textContent=`${list.length}件の店舗`;
    $('cards').replaceChildren(...list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(card));
    $('emptyState').hidden=!!list.length; $('pagination').replaceChildren();
    if (list.length>PAGE_SIZE) {
      const previous=button('← 前へ','button button-light',()=>{page--;render();$('main').scrollIntoView();}); previous.disabled=page===1;
      const next=button('次へ →','button button-light',()=>{page++;render();$('main').scrollIntoView();}); next.disabled=page===Math.ceil(list.length/PAGE_SIZE);
      $('pagination').append(previous,el('span','',`${page} / ${Math.ceil(list.length/PAGE_SIZE)}`),next);
    }
    const next=nextWork();
    $('nextDock').hidden=excluded; $('nextName').textContent=next?next.name:'すべての店舗の確認が完了しました'; $('nextBtn').disabled=!next;
    $('profileName').textContent=state.settings.userName||'利用者を設定'; $('profileAvatar').textContent=[...(state.settings.userName||'H')][0];
    const dates=state.leads.map(x=>x.checkedAt).filter(Boolean).sort(); $('dataDate').textContent=dates.length?'リスト確認日 '+dates.at(-1):'確認日未設定';
  }
  function card(lead) {
    const excluded=lead.status==='excluded', node=el('article','lead-card'+(lead.status==='sent'?' is-sent':'')); node.id='card-'+lead.id;
    const eligible=state.leads.filter(x=>x.status!=='excluded'), index=(excluded?state.leads.filter(x=>x.status==='excluded'):eligible).findIndex(x=>x.id===lead.id)+1;
    const top=el('div','card-top'); top.append(el('span','card-number',String(index).padStart(2,'0')),el('span','industry-tag',lead.industry||'業種未確認'),button('⋯','icon-button card-edit',()=>openEdit(lead.id),`${lead.name}を編集`));
    node.append(top,el('h2','',lead.name),el('p','card-region',lead.region||'地域未確認'));
    if (excluded) node.append(el('p','excluded-reason',lead.excludeReason||'除外理由未記入'));
    else {
      const row=el('div','status-row'),label=el('label','sent-check'),check=el('input');check.type='checkbox';check.checked=lead.status==='sent';check.setAttribute('aria-label',`${lead.name}を送信済みにする`);
      check.addEventListener('change',()=>{const before=state,sent=check.checked;state=C.setSent(state,lead.id,sent,state.settings.userName);if(!persist()){state=before;check.checked=lead.status==='sent';return;}render();toast(sent?'送信済みとして記録しました':'未送信に戻しました');});
      label.append(check,document.createTextNode(lead.status==='sent'?'送信済み':'未送信'));row.append(label);
      if (lead.status==='sent') row.append(el('span','sent-meta',`${date(lead.sentAt)} · ${lead.sentBy||'未設定'}`));
      node.append(row);
      const target=lead.lineUrl||lead.contactUrl||lead.homeUrl;
      node.append(el('p','card-url',lead.lineUrl?'公式LINE：'+lead.lineUrl:'HP経由：'+(target||'未登録')));
      const actions=el('div','card-actions'),contact=button('本文・連絡先を開く','button button-green',()=>openMessage(lead.id));
      const copyActions=el('div','copy-actions');
      copyActions.append(button('本文をコピー','button button-light',()=>copyMessage(lead)));
      actions.append(contact||button('連絡先を登録','button button-light',()=>openEdit(lead.id)),copyActions);
      node.append(actions);
      const links=el('div','card-links'),home=link('今のHPを見る ↗',lead.homeUrl);if(home)links.append(home);
      node.append(links);
    }
    const details=el('details','card-details');details.append(el('summary','','調査情報・連絡先を確認'));
    const dl=el('dl');dl.append(el('dt','','確認できた改善点'),el('dd','',lead.issue||'未確認'));
    [['改善案',lead.proposal],['電話',lead.phone||'未確認'],['メール',lead.email||'未確認'],['公式LINE',lead.lineUrl||'HP経由'],['サイト確認日',lead.checkedAt||'未確認'],['営業拒否表記の確認',lead.salesCheck||'未確認'],['確認範囲',lead.checkedPages||'未確認'],['自分用メモ',lead.notes||'未記入']].forEach(([label,value])=>dl.append(el('dt','',label),el('dd','',value)));
    const evidence=link('根拠ページを見る ↗',lead.evidenceUrl);if(evidence){dl.append(el('dt','','根拠URL'));const dd=el('dd');dd.append(evidence);dl.append(dd);}details.append(dl);node.append(details);return node;
  }
  function clearFilters() {$('searchInput').value='';$('industryFilter').value='';$('sortSelect').value='original';page=1;}
  function changeTab(value) {tab=value;page=1;render();}
  $('navLeads').onclick=()=>changeTab('all');$('navExcluded').onclick=()=>changeTab('excluded');
  document.querySelectorAll('[data-filter]').forEach(node=>node.onclick=()=>changeTab(node.dataset.filter));
  ['searchInput','industryFilter','sortSelect'].forEach(id=>$(id).addEventListener(id==='searchInput'?'input':'change',()=>{page=1;render();}));
  $('clearFilters').onclick=()=>{clearFilters();render();};
  $('nextBtn').onclick=()=>{const next=nextWork();if(next)openMessage(next.id);else toast('現在の絞り込みに未送信の会社はありません');};
  document.querySelectorAll('[data-close]').forEach(node=>node.onclick=()=>{if(node.dataset.close==='messageDialog'&&!saveBeforeLeaving())return;$(node.dataset.close).close();});
  const fieldMap={leadName:'name',leadRegion:'region',leadIndustry:'industry',leadStatus:'status',leadHome:'homeUrl',leadContact:'contactUrl',leadLine:'lineUrl',leadDemo:'demoUrl',leadPhone:'phone',leadEmail:'email',leadIssue:'issue',leadProposal:'proposal',leadEvidence:'evidenceUrl',leadChecked:'checkedAt',leadSales:'salesCheck',leadScope:'checkedPages',leadExclude:'excludeReason',leadNotes:'notes'};
  function openEdit(id) {
    const lead=state.leads.find(x=>x.id===id)||{status:'pending',salesCheck:'未確認'};
    $('leadId').value=id||'';$('editTitle').textContent=id?'店舗を編集':'店舗を追加';$('editError').hidden=true;
    for(const [field,key] of Object.entries(fieldMap))$(field).value=lead[key]||'';
    $('editDialog').showModal();
  }
  $('addBtn').onclick=()=>openEdit('');
  $('editForm').onsubmit=event=>{
    event.preventDefault();const before=state;
    try {
      const id=$('leadId').value||('lead-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)));
      const old=state.leads.find(x=>x.id===id),raw={...old,id};
      for(const [field,key] of Object.entries(fieldMap))raw[key]=$(field).value;
      if(raw.status==='excluded'&&!raw.excludeReason.trim())throw new Error('除外する場合は、除外理由を入力してください。');
      if(raw.status==='sent'){raw.sentAt=old?.status==='sent'?old.sentAt:new Date().toISOString();raw.sentBy=old?.status==='sent'?old.sentBy:state.settings.userName||'未設定';}
      else{raw.sentAt='';raw.sentBy='';}
      const lead=C.normalizeLead(raw);
      state={...state,leads:old?state.leads.map(x=>x.id===id?lead:x):[...state.leads,lead]};
      if(!persist()){state=before;return;}updateIndustries();render();$('editDialog').close();toast(old?'店舗情報を保存しました':'店舗を追加しました');
    }catch(error){state=before;$('editError').textContent=error.message;$('editError').hidden=false;$('editError').scrollIntoView({block:'nearest'});}
  };
  async function clipboard(text,notice='本文をコピーしました') {
    try {if(!navigator.clipboard?.writeText)throw new Error('fallback');await navigator.clipboard.writeText(text);toast(notice);return true;}
    catch {const field=el('textarea');field.value=text;field.style.position='fixed';field.style.opacity='0';const host=document.querySelector('dialog[open]')||document.body;host.append(field);field.select();let copied=false;try{copied=document.execCommand('copy');}catch{}field.remove();if(copied)toast(notice);else toast('コピーできませんでした。本文の確認画面で選択してコピーしてください。');return copied;}
  }
  async function copyMessage(lead) {const current=state.leads.find(x=>x.id===lead.id);if(!current)return;if(!await clipboard(C.buildMessage(current,state.settings)))openMessage(current.id);}
  function workList(){return C.filterLeads(state.leads,{tab:'all',query:$('searchInput').value,industry:$('industryFilter').value,sort:$('sortSelect').value});}
  function nextWork(id=''){const list=workList(),at=list.findIndex(x=>x.id===id);return [...list.slice(at+1),...list.slice(0,at+1)].find(x=>x.status==='pending'&&x.id!==id);}
  function workStatus(){const lead=state.leads.find(x=>x.id===messageId);$('workStatus').textContent=lead.status==='sent'?`送信済み · ${date(lead.sentAt)} · ${lead.sentBy||'未設定'}`:'未送信';$('recordSent').textContent=lead.status==='sent'?'未送信に戻す':'送信済みにする';$('workNext').disabled=!nextWork(messageId);}
  function openMessage(id){messageId=id;const lead=state.leads.find(x=>x.id===id);$('messageTitle').textContent=lead.name;$('messageRegion').textContent=[lead.region,lead.industry].filter(Boolean).join(' / ');$('messageText').value=C.buildMessage(lead,state.settings);messageBaseline=$('messageText').value;$('messageSaveState').textContent=lead.message?'会社別の保存済み本文':'共通本文から作成（宛名は自動入力）';$('workContacts').replaceChildren();for(const [label,url]of [['公式LINEを開く',lead.lineUrl],['問い合わせページを開く',lead.contactUrl],['現在のHPを開く',lead.homeUrl]]){const item=link(label,url,'button button-light');if(item)$('workContacts').append(item);}if(lead.email)$('workContacts').append(button('メールアドレスをコピー','button button-light',()=>clipboard(lead.email,'メールアドレスをコピーしました')));if(!$('workContacts').children.length)$('workContacts').append(el('p','','連絡先は未登録です。会社情報から登録してください。'));workStatus();if(!$('messageDialog').open)$('messageDialog').showModal();$('messageDialog').querySelector('.modal-body').scrollTop=0;}
  function saveMessage(){const message=$('messageText').value;if(!message.trim()){$('messageSaveState').textContent='本文を入力してください';return false;}if(message.length>12000){$('messageSaveState').textContent='12,000文字以内で入力してください';return false;}const before=state;state={...state,leads:state.leads.map(x=>x.id===messageId?{...x,message}:x)};if(!persist()){state=before;$('messageSaveState').textContent='端末に保存できていません。本文を控えてから再試行してください。';return false;}messageBaseline=message;$('messageSaveState').textContent='この会社の本文を保存しました';return true;}
  function saveBeforeLeaving(){return $('messageText').value===messageBaseline||saveMessage();}
  $('messageText').oninput=()=>{$('messageSaveState').textContent=$('messageText').value===messageBaseline?'変更はありません':'未保存の変更があります（閉じるときに保存します）';};
  $('messageDialog').addEventListener('cancel',event=>{if(!saveBeforeLeaving())event.preventDefault();});
  $('resetMessage').onclick=()=>{if(!confirm('本文を共通テンプレートで作り直しますか？'))return;const lead={...state.leads.find(x=>x.id===messageId),message:''};$('messageText').value=C.buildMessage(lead,state.settings);$('messageText').oninput();};
  $('copyPreview').onclick=async()=>{if(saveMessage())await clipboard($('messageText').value);};
  $('messageForm').onsubmit=event=>{event.preventDefault();if(saveMessage())toast('会社別の本文を保存しました');};
  $('recordSent').onclick=()=>{if(!saveBeforeLeaving())return;const lead=state.leads.find(x=>x.id===messageId),before=state;state=C.setSent(state,messageId,lead.status!=='sent',state.settings.userName);if(!persist()){state=before;$('messageSaveState').textContent='送信記録を保存できませんでした。再試行してください。';return;}render();workStatus();toast(lead.status==='sent'?'未送信に戻しました':`${lead.name}を送信済みとして記録しました`);};
  $('workNext').onclick=()=>{if(!saveBeforeLeaving())return;const next=nextWork(messageId);if(next)openMessage(next.id);};
  window.addEventListener('beforeunload',event=>{if($('messageDialog').open&&$('messageText').value!==messageBaseline){event.preventDefault();event.returnValue='';}});
  function openSettings() {$('settingsName').value=state.settings.userName;$('settingsCompany').value=state.settings.companyName;$('settingsUrl').value=state.settings.serviceUrl;$('settingsFirst').value=state.settings.firstTemplate;$('settingsError').hidden=true;$('settingsDialog').showModal();}
  $('navSettings').onclick=openSettings;$('profileBtn').onclick=openSettings;
  $('settingsForm').onsubmit=event=>{event.preventDefault();const before=state;try{state={...state,settings:C.normalizeSettings({...state.settings,userName:$('settingsName').value,companyName:$('settingsCompany').value,serviceUrl:$('settingsUrl').value,firstTemplate:$('settingsFirst').value})};if(!persist()){state=before;return;}render();$('settingsDialog').close();toast('設定を保存しました');}catch(error){state=before;$('settingsError').textContent=error.message;$('settingsError').hidden=false;}};
  function download(content,name,type) {const url=URL.createObjectURL(new Blob([content],{type}));const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
  const stamp=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'});
  $('dataBtn').onclick=()=>{$('dataDialog').showModal();};
  $('exportJson').onclick=()=>download(JSON.stringify(state,null,2),`link-desk-backup-${stamp()}.json`,'application/json');
  $('exportCsv').onclick=()=>download(C.toCSV(state.leads),`link-desk-${stamp()}.csv`,'text/csv;charset=utf-8');
  $('exportSeed').onclick=()=>download('window.HOLLY_SEED = '+JSON.stringify(C.publishedSeed(state),null,2).replace(/</g,'\\u003c')+';\n','seed.js','text/javascript;charset=utf-8');
  $('importFile').onchange=async event=>{
    pendingImport=null;$('importPreview').hidden=true;$('importError').hidden=true;
    const file=event.target.files[0];if(!file)return;
    try{if(file.size>5*1024*1024)throw new Error('5MB以内のJSONファイルを選んでください。');pendingImport=C.parseState(JSON.parse(await file.text()));const s=C.stats(pendingImport.leads);$('importSummary').textContent=`読込内容：対象 ${s.total}件（送信済み ${s.sent}件）／除外 ${s.excluded}件`;$('importPreview').hidden=false;}
    catch(error){$('importError').textContent=error instanceof SyntaxError?'JSONの形式が正しくありません。':error.message;$('importError').hidden=false;}
  };
  $('confirmImport').onclick=()=>{if(!pendingImport)return;const before=state;try{state=document.querySelector('input[name="importMode"]:checked').value==='replace'?C.parseState(pendingImport):C.mergeStates(state,pendingImport);if(!persist()){state=before;return;}updateIndustries();clearFilters();tab='all';render();pendingImport=null;$('importPreview').hidden=true;$('importFile').value='';$('dataDialog').close();toast('データを読み込みました');}catch(error){state=before;$('importError').textContent=error.message;$('importError').hidden=false;}};
  document.addEventListener('keydown',event=>{if(event.key==='/'&&!document.querySelector('dialog[open]')&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){event.preventDefault();$('searchInput').focus();}});
  updateIndustries();render();if(startupWarning)toast(startupWarning);
})();

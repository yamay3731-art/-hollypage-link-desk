(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HollyCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const STATUSES = ['pending', 'sent', 'excluded'];
  const LEGACY_SETTINGS = {
    companyName: 'holly page', userName: '', serviceUrl: '',
    firstTemplate: '{店名} 様\n\n突然のご連絡、失礼いたします。\n{差出人}\n\nホームページを拝見し、表示や情報の整理についてお手伝いできる点があると感じ、ご連絡いたしました。\n\n拝見したページで気になった点：\n{改善点}\n\nスマートフォンでの見やすさや、予約・お問い合わせへの進みやすさを整えるホームページ制作をご提案しております。\n{デモ案内}\nご興味がございましたら、ご希望を伺いながらご案内いたします。\n\n{サービス案内}\nどうぞよろしくお願いいたします。\n\n{署名}',
    followTemplate: '{店名} 様\n\nお世話になっております。\n{差出人}\n\n先日ご案内したホームページについて、補足のご連絡です。\nスマートフォンでの表示やお問い合わせ導線など、ご希望に合わせてご相談いただけます。\n{デモ案内}\nご関心がございましたら、お気軽にお知らせください。\n\n{署名}'
  };
  const PREVIOUS_SETTINGS = {
    ...LEGACY_SETTINGS, companyName:'hollypage', userName:'下田柊我', serviceUrl:'https://hollypage.jp/', instagramUrl:'https://www.instagram.com/holly_app_/',
    firstTemplate:'{店名}様\n\n突然のご連絡失礼いたします。\n札幌でホームページ制作「{会社名}」を運営しております、{担当者}と申します。\n\n御店のホームページを拝見しました。\n{ご提案}\n{Ownd案内}\n{デモ案内}\nまた、ホームページ制作とあわせて、予約・顧客管理や、日々の入力・集計作業などを効率化する自動化ツールの開発も承っております。\n「こんな仕組みがあったら便利」「毎回の作業に時間がかかる」といったお困りごとも、お気軽にご相談ください。\n\n{相談案内}\nご興味がございましたら、{返信案内}\n\n{署名}',
    followTemplate:'{店名}様\n\nお世話になっております。\n札幌でホームページ制作「{会社名}」を運営しております、{担当者}です。\n\n先日ご案内したホームページについて、補足のご連絡です。\nスマートフォンでの表示やお問い合わせ導線の改善に加え、予約・顧客管理、入力・集計作業などを効率化する自動化ツールの開発も承っております。\n{デモ案内}\n「こんな仕組みを作りたい」「日々の作業を楽にしたい」といったご相談も、オンラインで無料で承っております。\nご興味がございましたら、{返信案内}\n\n{署名}'
  };
  const GENTLE_SETTINGS = {
    ...PREVIOUS_SETTINGS,
    firstTemplate:PREVIOUS_SETTINGS.firstTemplate.replace('御店のホームページを拝見しました。\n{ご提案}\n','ホームページの制作について、ご案内したくご連絡いたしました。\n'),
    followTemplate:PREVIOUS_SETTINGS.followTemplate.replace('スマートフォンでの表示やお問い合わせ導線の改善に加え、','ホームページ制作に加え、')
  };
  const BESPOKE_DEMO_SETTINGS = {
    ...GENTLE_SETTINGS, instagramUrl:'',
    firstTemplate:'{店名}様\n\n突然のご連絡失礼いたします。\n\n札幌でホームページ制作「{会社名}」を運営しております、{担当者}と申します。\n\nホームページの制作について、ご案内したくご連絡いたしました。\n御店のホームページを拝見し、制作見本を勝手ながら、ご用意しましたので、ご覧いただけますと幸いです！\n\n▼デモサイト\n{デモURL}\n（掲載写真はイメージです）\n\nスマートフォンからもご覧いただきやすいよう、内容を1列にまとめ、ご予約のボタンを上の方に配置しました。\nお客様が必要な情報を見つけやすく、ご予約へも進みやすいように工夫しております。\n\nまた、ホームページ制作とあわせて、予約・顧客管理や、日々の入力・集計作業などを効率化する自動化ツールの開発も承っております。\n「こんな仕組みがあったら便利」「毎回の作業に時間がかかる」といったお困りごとも、お気軽にご相談ください。\n\n見本の手直しや作り直し、業務のお悩みも含め、オンラインで無料でご相談いただけます。\nご興味がございましたら、お気軽にお返事ください。\n\n{署名}'
  };
  const SHOWCASE_SETTINGS = {
    ...BESPOKE_DEMO_SETTINGS,
    firstTemplate:"{店名}様\n\n突然のご連絡失礼いたします。\n札幌でホームページ制作「{会社名}」を運営しております、{担当者}と申します。\n\nホームページ制作について、ご案内したくご連絡いたしました。\n制作のイメージとしてご覧いただけるデモサイトを、以下のページで紹介しております。\n\n▼デモ制作の紹介\nhttps://demo.hollypage.jp/designs/\n\nまた、ホームページ制作とあわせて、予約・顧客管理や、日々の入力・集計作業などを効率化する自動化ツールの開発も承っております。\n「こんな仕組みがあったら便利」「毎回の作業に時間がかかる」といったお困りごとも、お気軽にご相談ください。\n\nホームページや業務のお悩みについて、オンラインでのご相談を無料で承っております。\nご興味がございましたら、お返事いただけますと幸いです。\n\n{署名}"
  };
  const DEFAULT_SETTINGS = {...SHOWCASE_SETTINGS, userName:'小島', firstTemplate:"{店名}様\n\n突然のご連絡失礼いたします。\n{会社名}の{担当者}と申します。\n\nホームページ制作について、一度ご案内できればと思い、ご連絡いたしました。\n\nホームページ制作に加えて、予約・顧客管理や、日々の入力・集計作業などを効率化する自動化ツールの開発も承っております。\n「こんな仕組みがあったら便利」「毎回の作業に時間がかかる」といったお困りごとがございましたら、お気軽にご相談ください。\n\nまた、{会社名}代表・下田の実績や、対応できる内容をご紹介した動画もございます。\n私たちの取り組みを知っていただくきっかけとして、ご興味がございましたら、ご覧いただけますと幸いです。\n\n▼代表・下田の実績とできることの紹介動画\nhttps://youtu.be/9zAbRXZly5E?si=VJfNKANb3XuRlL1Q\n\nホームページや業務のお悩みについて、オンラインでのご相談を無料で承っております。\nご相談やご質問がございましたら、お気軽にお返事いただけますと幸いです。\n\nお忙しいところ、最後までお読みいただきありがとうございます。\n\n{署名}"};
  const TEXT_FIELDS = ['id','name','region','industry','issue','proposal','phone','email','lineUrl','homeUrl','contactUrl','evidenceUrl','demoUrl','checkedAt','salesCheck','checkedPages','excludeReason','notes','message','followUpMessage','sentAt','sentBy'];
  const URL_FIELDS = ['lineUrl','homeUrl','contactUrl','evidenceUrl','demoUrl'];
  function text(value, limit = 12000) {
    if (value == null) return '';
    if (typeof value !== 'string' && typeof value !== 'number') throw new Error('文字列ではない項目があります。');
    const result = String(value).trim();
    if (result.length > limit) throw new Error('長すぎる項目があります。1項目12,000文字以内にしてください。');
    return result;
  }
  function safeUrl(value) {
    if (!value) return '';
    try {
      const url = new URL(String(value));
      return ['https:','http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  }
  function normalizeSettings(raw = {}) {
    const out = {};
    for (const key of Object.keys(DEFAULT_SETTINGS)) out[key] = text(raw[key] ?? DEFAULT_SETTINGS[key]);
    if (out.serviceUrl && !safeUrl(out.serviceUrl)) throw new Error('サービスURLは http:// または https:// で入力してください。');
    if (out.instagramUrl && !safeUrl(out.instagramUrl)) throw new Error('InstagramのURLは http:// または https:// で入力してください。');
    return out;
  }
  function normalizeLead(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('店舗データの形式が正しくありません。');
    const out = {};
    for (const key of TEXT_FIELDS) out[key] = text(raw[key]);
    if (!out.id || !/^[a-zA-Z0-9_-]{1,100}$/.test(out.id)) throw new Error('店舗IDの形式が正しくありません。');
    if (!out.name) throw new Error('店舗名が空のデータがあります。');
    for (const key of URL_FIELDS) {
      if (out[key] && !safeUrl(out[key])) throw new Error(`${out.name}：URLの形式が正しくありません（${key}）。`);
    }
    out.status = raw.status ?? 'pending';
    if (!STATUSES.includes(out.status)) throw new Error(`${out.name}：送信状況の値が正しくありません。`);
    if (out.sentAt && Number.isNaN(Date.parse(out.sentAt))) throw new Error(`${out.name}：送信日の形式が正しくありません。`);
    return out;
  }
  function parseState(raw) {
    if (!raw || typeof raw !== 'object' || raw.version !== VERSION || !Array.isArray(raw.leads)) throw new Error('このアプリのバックアップJSONまたは公開用データを選んでください。');
    if (raw.leads.length > 5000) throw new Error('一度に読み込めるのは5,000件までです。');
    const leads = raw.leads.map(normalizeLead);
    if (new Set(leads.map(x => x.id)).size !== leads.length) throw new Error('同じ店舗IDが重複しています。');
    const settings = normalizeSettings(raw.settings);
    // Upgrade the original drafts only; retain individually authored copy and all outreach records.
    const oldSettings = {...settings};
    const legacyFirst = settings.firstTemplate === LEGACY_SETTINGS.firstTemplate;
    const legacyFollow = settings.followTemplate === LEGACY_SETTINGS.followTemplate;
    const updateFirst = legacyFirst || settings.firstTemplate === PREVIOUS_SETTINGS.firstTemplate || settings.firstTemplate === GENTLE_SETTINGS.firstTemplate || settings.firstTemplate === BESPOKE_DEMO_SETTINGS.firstTemplate || settings.firstTemplate === SHOWCASE_SETTINGS.firstTemplate;
    const updateFollow = legacyFollow || settings.followTemplate === PREVIOUS_SETTINGS.followTemplate;
    if (updateFirst || updateFollow) {
      for (const lead of leads) {
        if (updateFirst && [buildMessage({...lead,message:''},oldSettings,false,legacyFirst),buildMessage({...lead,message:''},oldSettings,false,legacyFirst?true:'instagram')].includes(lead.message)) lead.message='';
        if (updateFollow && [buildMessage({...lead,followUpMessage:''},oldSettings,true,legacyFollow),buildMessage({...lead,followUpMessage:''},oldSettings,true,legacyFollow?true:'instagram')].includes(lead.followUpMessage)) lead.followUpMessage='';
      }
      if (updateFirst) settings.firstTemplate=DEFAULT_SETTINGS.firstTemplate;
      if (updateFollow) settings.followTemplate=DEFAULT_SETTINGS.followTemplate;
      if (!settings.userName || (updateFirst && settings.userName==='下田柊我')) settings.userName=DEFAULT_SETTINGS.userName;
      if (settings.companyName===LEGACY_SETTINGS.companyName) settings.companyName=DEFAULT_SETTINGS.companyName;
      if (!settings.serviceUrl) settings.serviceUrl=DEFAULT_SETTINGS.serviceUrl;
      if (!settings.instagramUrl) settings.instagramUrl=DEFAULT_SETTINGS.instagramUrl;
    }
    settings.instagramUrl='';
    return { version: VERSION, settings, leads, updatedAt: text(raw.updatedAt) };
  }
  function mergeStates(local, incoming) {
    const byId = new Map(local.leads.map(x => [x.id,x]));
    const result = local.leads.map(x => ({...x}));
    for (const lead of incoming.leads) {
      if (!byId.has(lead.id)) result.push({...lead});
      else {
        const old = byId.get(lead.id);
        const merged = {...lead};
        for (const key of ['status','sentAt','sentBy','notes','message','followUpMessage','demoUrl']) merged[key] = old[key];
        if (lead.status === 'excluded') { merged.status='excluded'; merged.sentAt=''; merged.sentBy=''; }
        result[result.findIndex(x => x.id === lead.id)] = merged;
      }
    }
    return parseState({version:VERSION,settings:local.settings,leads:result,updatedAt:new Date().toISOString()});
  }
  function filterLeads(leads, {tab='all',query='',industry='',sort='original'} = {}) {
    const q = query.trim().toLocaleLowerCase('ja');
    const filtered = leads.filter(x => {
      if (tab === 'excluded' ? x.status !== 'excluded' : x.status === 'excluded') return false;
      if (tab === 'pending' && x.status !== 'pending') return false;
      if (tab === 'sent' && x.status !== 'sent') return false;
      if (industry && x.industry !== industry) return false;
      return !q || [x.name,x.region,x.industry,x.issue,x.notes,x.sentBy].some(v => v.toLocaleLowerCase('ja').includes(q));
    });
    if (sort === 'name') filtered.sort((a,b)=>a.name.localeCompare(b.name,'ja'));
    if (sort === 'recent') filtered.sort((a,b)=>(b.sentAt||b.checkedAt).localeCompare(a.sentAt||a.checkedAt));
    return filtered;
  }
  function stats(leads) {
    const eligible = leads.filter(x=>x.status!=='excluded');
    return {total:eligible.length,sent:eligible.filter(x=>x.status==='sent').length,pending:eligible.filter(x=>x.status==='pending').length,excluded:leads.length-eligible.length};
  }
  function buildMessage(lead, settings, follow = false, legacy = false) {
    const custom = follow ? lead.followUpMessage : lead.message;
    if (custom) return custom;
    const company = settings.companyName || 'ホームページ制作';
    const sender = settings.userName ? `${company}の${settings.userName}と申します。` : `ホームページ制作「${company}」です。`;
    const tokens = {
      '店名':lead.name, '会社名':company, '担当者':settings.userName, '差出人':sender,
      '改善点':lead.issue || 'スマートフォンでの見やすさや、情報の見つけやすさについて、ご相談できればと考えております。',
      '改善案':lead.proposal, 'デモURL':safeUrl(lead.demoUrl)||'（制作した見本のURLを記載）', 'サービスURL':safeUrl(settings.serviceUrl),
      'デモ案内':lead.demoUrl ? `\n▼デモサイト\n${safeUrl(lead.demoUrl)}\n（掲載写真はイメージです）\n` : '',
      'サービス案内':settings.serviceUrl ? `▼サービスについて\n${safeUrl(settings.serviceUrl)}\n` : '',
      'ご提案':lead.demoUrl ? `ホームページの見直しの参考として、見本をご用意しました。\n${lead.proposal ? '改善案：'+lead.proposal : ''}` : `拝見したページでは、次の点が気になりました。\n${lead.issue||'スマートフォンでの見やすさや、情報の見つけやすさについて、ご相談できればと考えております。'}\n\n${lead.proposal?'改善案：'+lead.proposal:''}`,
      'Ownd案内':/\.amebaownd\.com(?:\/|$)/i.test(lead.homeUrl) ? 'Ameba Owndは現在、更新ができない状態となっているため、移行についてもご相談いただけます。\n' : '',
      '相談案内':lead.demoUrl ? '見本の手直しや作り直し、業務のお悩みも含め、オンラインで無料でご相談いただけます。' : 'ホームページの制作や手直し、業務のお悩みも含め、オンラインで無料でご相談いただけます。',
      '返信案内':lead.lineUrl ? 'このLINEにお気軽にお返事ください。' : 'お気軽にお返事ください。',
      '署名':[[settings.userName,company].filter(Boolean).join('\n'),settings.serviceUrl?'ホームページ：'+safeUrl(settings.serviceUrl):''].filter(Boolean).join('\n\n')
    };
    if (legacy === true) {
      tokens['デモ案内']=lead.demoUrl ? `\n▼制作見本\n${safeUrl(lead.demoUrl)}\n` : '';
      tokens['署名']=[company,settings.userName].filter(Boolean).join('\n');
    }
    if (legacy === 'instagram') tokens['署名']=[[settings.userName,company].filter(Boolean).join('\n'),[settings.serviceUrl?'ホームページ：'+safeUrl(settings.serviceUrl):'',settings.instagramUrl?'インスタ：'+safeUrl(settings.instagramUrl):''].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');
    return (follow ? settings.followTemplate : settings.firstTemplate).replace(/\{([^{}]+)\}/g,(match,key)=>Object.hasOwn(tokens,key)?tokens[key]:match).replace(/\n{3,}/g,'\n\n').trim();
  }
  function setSent(state,id,checked,actor,now=new Date().toISOString()) {
    const lead=state.leads.find(x=>x.id===id);
    if (!lead || lead.status==='excluded') throw new Error('除外中の店舗は送信済みにできません。');
    return {...state,leads:state.leads.map(x=>x.id===id?{...x,status:checked?'sent':'pending',sentAt:checked?now:'',sentBy:checked?(actor||'未設定'):''}:x),updatedAt:now};
  }
  function csvCell(value) {
    let str=String(value??'');
    if (/^[\s]*[=+@-]/.test(str) || /^[\t\r]/.test(str)) str="'"+str;
    return '"'+str.replace(/"/g,'""')+'"';
  }
  function toCSV(leads) {
    const fields=[['店舗名','name'],['地域','region'],['業種','industry'],['状態','status'],['改善点','issue'],['改善案','proposal'],['HP','homeUrl'],['連絡先','contactUrl'],['LINE','lineUrl'],['電話','phone'],['メール','email'],['デモ','demoUrl'],['確認日','checkedAt'],['拒否表記の確認','salesCheck'],['確認範囲','checkedPages'],['送信日','sentAt'],['送信担当','sentBy'],['メモ','notes'],['除外理由','excludeReason']];
    const rows=[fields.map(x=>x[0]),...leads.map(x=>fields.map(([_,k])=>k==='status'?({pending:'未送信',sent:'送信済み',excluded:'除外'}[x[k]]):x[k]))];
    return '\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
  }
  function publishedSeed(state) {
    return {version:VERSION,settings:{...DEFAULT_SETTINGS,companyName:state.settings.companyName,serviceUrl:state.settings.serviceUrl,instagramUrl:state.settings.instagramUrl,userName:DEFAULT_SETTINGS.userName},updatedAt:new Date().toISOString(),leads:state.leads.map(x=>({...x,status:x.status==='excluded'?'excluded':'pending',sentAt:'',sentBy:'',notes:'',message:'',followUpMessage:''}))};
  }
  return {VERSION,DEFAULT_SETTINGS,normalizeLead,normalizeSettings,parseState,safeUrl,mergeStates,filterLeads,stats,buildMessage,setSent,toCSV,publishedSeed};
});

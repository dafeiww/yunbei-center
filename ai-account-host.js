/* The AI account exchanges whole Yunbei with the existing demo platform wallet. */
(() => {
  const LOW_YUNBEI_THRESHOLD = 50;
  const defaultAccount = () => ({reward:10000, paid:0, transfers:[], lowRemindEnabled:true});
  const account = () => state.aiCloudAccount || defaultAccount();
  const blocked = message => ({ok:false,message});
  let returnFromRecharge = false;
  const mounts = {user:'yb-ai-user-frame',admin:'yb-ai-admin-frame'};
  const currentView = () => isAdmin()
    ? (activeTab==='admin'&&adminView==='token'?'admin':null)
    : (activeTab==='token'?'user':null);
  let dialog, dialogContent, activeDialog, lowBanner;

  // Cleanly undo the legacy one-time auto-sweep if no manual transfers occurred after it
  function migrateLegacyAutoSweep() {
    const a = state?.aiCloudAccount;
    if (!a || a.migratedLowRemindV1) return;
    if (Array.isArray(a.transfers) && a.transfers.length === 1 && a.transfers[0]?.note === '全额划入（AI 分析设置）' && a.transfers[0]?.amount > 0) {
      const amt = a.transfers[0].amount, orderId = a.transfers[0].id;
      if (usableWallet(state.wallet) && usableWallet(a) && (a.reward + a.paid) >= amt) {
        const movePaid = Math.min(a.paid, amt), moveReward = amt - movePaid;
        const wallet = {...state.wallet, paid: state.wallet.paid + movePaid, reward: state.wallet.reward + moveReward};
        const balance = wallet.paid + wallet.reward;
        const next = {...a, paid: a.paid - movePaid, reward: a.reward - moveReward, transfers: [], lowRemindEnabled: true, migratedLowRemindV1: true};
        const ledger = Array.isArray(state.ledger) ? state.ledger.filter(r => r.orderId !== orderId) : state.ledger;
        commitAccount({wallet, balance, aiCloudAccount: next, ledger}, false);
        return;
      }
    }
    commitAccount({aiCloudAccount: {...a, lowRemindEnabled: typeof a.lowRemindEnabled === 'boolean' ? a.lowRemindEnabled : true, migratedLowRemindV1: true}}, false);
  }

  function ensureLowBanner() {
    if (lowBanner && lowBanner.isConnected) return lowBanner;
    const anchor = document.getElementById('yb-ai-return');
    if (!anchor || !anchor.parentNode) return null;
    if (!document.getElementById('yb-low-yunbei-style')) {
      const st = document.createElement('style');
      st.id = 'yb-low-yunbei-style';
      st.textContent = `
        .yb-low-yunbei-banner{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:11px 16px;margin:0 0 15px;border:1px solid #bddbf8;border-radius:11px;background:linear-gradient(90deg,#eef6ff 0%,#f6faff 100%);color:#294666;font-size:13px;line-height:1.5;box-shadow:0 2px 8px rgba(23,141,241,.06)}
        .yb-low-yunbei-banner[hidden]{display:none!important}
        .yb-low-yunbei-main{display:flex;align-items:center;gap:10px;min-width:0}
        .yb-low-yunbei-icon{width:26px;height:26px;border-radius:7px;background:#dceeff;color:#1677d2;display:grid;place-items:center;flex-shrink:0}
        .yb-low-yunbei-icon svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
        .yb-low-yunbei-banner strong{font-weight:700;color:#153556;margin-right:4px}
        .yb-low-yunbei-banner b{font-weight:700;color:#1572cc;font-variant-numeric:tabular-nums}
        .yb-low-yunbei-btn{display:inline-flex;align-items:center;gap:4px;flex-shrink:0;padding:7px 14px;border-radius:7px;border:1px solid #178df1;background:#178df1;color:#fff;font-size:12.5px;font-weight:650;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(23,141,241,.18);transition:.15s}
        .yb-low-yunbei-btn:hover{background:#1177d6;border-color:#1177d6}
        @media(max-width:680px){.yb-low-yunbei-banner{flex-direction:column;align-items:stretch;gap:9px}.yb-low-yunbei-btn{align-self:flex-end}}
      `;
      document.head.append(st);
    }
    lowBanner = document.createElement('section');
    lowBanner.id = 'yb-low-yunbei-banner';
    lowBanner.className = 'yb-low-yunbei-banner';
    lowBanner.setAttribute('role', 'status');
    lowBanner.hidden = true;
    anchor.after(lowBanner);
    lowBanner.addEventListener('click', event => {
      if (event.target.closest('[data-low-recharge]')) setTab('recharge');
    });
    return lowBanner;
  }

  function syncLowBanner() {
    const banner = ensureLowBanner();
    if (!banner) return;
    const a = account();
    const remindOn = a.lowRemindEnabled !== false;
    const bal = Number(state?.balance ?? 0);
    const shouldShow = remindOn && !isAdmin() && activeTab !== 'token' && Number.isFinite(bal) && bal < LOW_YUNBEI_THRESHOLD;
    banner.hidden = !shouldShow;
    if (!shouldShow) return;
    const formatted = bal.toLocaleString('zh-CN');
    const onRecharge = activeTab === 'recharge';
    banner.innerHTML =
      '<div class="yb-low-yunbei-main">' +
      '<span class="yb-low-yunbei-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></span>' +
      '<div><strong>云贝低于 50 个提醒：</strong><span>当前可用通用云贝仅剩 <b>' + formatted + '</b> 个（低于 50 个），' +
      (onRecharge ? '请选择下方充值档位及时补充云贝。' : '建议及时去充值以免影响权益兑换与使用。') +
      '</span></div></div>' +
      (onRecharge ? '' : '<button type="button" class="yb-low-yunbei-btn" data-low-recharge="1">去充值 &rsaquo;</button>');
  }

  function closeAiDialog(frame,restoreFocus=true) {
    if(!activeDialog||(frame&&activeDialog.frame!==frame))return false;
    const closing=activeDialog;
    activeDialog=null;
    dialog.close();
    dialogContent.replaceChildren();
    closing.onClose(restoreFocus);
    return true;
  }
  function openAiDialog(frame,title,styles,render,close) {
    if(!frame||mounts[currentView()]!==frame.id||document.getElementById(frame.id)!==frame)return false;
    if(!dialog){
      const shell=document.createElement('dialog'),shadowHost=document.createElement('div');
      if(typeof shell.showModal!=='function'||typeof shadowHost.attachShadow!=='function')return false;
      dialog=shell;
      dialog.id='yb-ai-modal-shell';
      const shellStyle=document.createElement('style');
      shellStyle.textContent=styles.shell;
      document.head.append(shellStyle);
      const shadow=shadowHost.attachShadow({mode:'open'});
      const contentStyle=document.createElement('style');
      contentStyle.textContent=styles.content;
      dialogContent=document.createElement('div');
      dialogContent.className='yb-ai-dialog-content';
      shadow.append(contentStyle,dialogContent);
      dialog.append(shadowHost);
      document.body.append(dialog);
      dialog.addEventListener('cancel',event=>{event.preventDefault();closeAiDialog();});
      let pressedBackdrop=false;
      dialog.addEventListener('pointerdown',event=>{pressedBackdrop=event.target===dialog;});
      dialog.addEventListener('click',event=>{
        if(pressedBackdrop&&event.target===dialog)closeAiDialog();
        pressedBackdrop=false;
      });
    }
    if(activeDialog&&activeDialog.frame!==frame)closeAiDialog(undefined,false);
    activeDialog={frame,onClose:close};
    dialog.setAttribute('aria-label',title);
    render(dialogContent);
    if(!dialog.open)dialog.showModal();
    return true;
  }
  function snapshot() {
    const a=account();
    return {general:state.balance,ai:a.reward+a.paid,lowRemindEnabled:a.lowRemindEnabled!==false,
      transfers:a.transfers.map(x=>({...x}))};
  }
  function sync() {
    const mode=currentView();
    if(activeDialog&&activeDialog.frame.id!==mounts[mode])closeAiDialog(undefined,false);
    for(const [view,id] of Object.entries(mounts)){
      const frame=document.getElementById(id);
      if(!frame||mode!==view)continue;
      if(!frame.getAttribute('src'))frame.setAttribute('src','ai-account.html?embedded='+view);
      else frame.contentWindow?.yunbeiAccountRefresh?.();
    }
    const back=document.getElementById('yb-ai-return');
    if(back)back.hidden=!returnFromRecharge||isAdmin()||activeTab!=='recharge';
    syncLowBanner();
  }
  function commitAccount(updates,refresh=false){
    const own=Object.entries(updates).map(([key])=>[key,Object.hasOwn(state,key),state[key]]);
    Object.assign(state,updates);
    let saved=false;
    try{saved=persist()!==false;}catch{}
    if(!saved){
      for(const [key,existed,value] of own){
        if(existed)state[key]=value;else delete state[key];
      }
      return false;
    }
    if(refresh){
      try{renderAll();}catch(error){console.error('AI account refresh failed:',error);}
    }
    return true;
  }
  function usableWallet(wallet){
    return wallet&&[wallet.paid,wallet.reward,wallet.paid+wallet.reward].every(n=>Number.isSafeInteger(n)&&n>=0);
  }
  function transferYunbei(direction,amount,settings={}){
    if(!['in','out'].includes(direction)||!Number.isSafeInteger(amount)||amount<=0)return blocked('请输入大于 0 的整数云贝。');
    const a=account(), isIn=direction==='in', source=isIn?state.wallet:a;
    if(!usableWallet(state.wallet)||!usableWallet(a)||state.wallet.paid+state.wallet.reward!==state.balance)
      return blocked('账户余额异常，请刷新后重试。');
    const available=source.paid+source.reward;
    if(amount>available)return blocked(isIn?'通用账户云贝不足，请先充值。':'AI 账户可划出云贝不足。');
    const reward=Math.min(source.reward,amount),paid=amount-reward,sign=isIn?1:-1;
    const wallet={...state.wallet,reward:state.wallet.reward-sign*reward,paid:state.wallet.paid-sign*paid};
    const next={...a,...settings,reward:a.reward+sign*reward,paid:a.paid+sign*paid};
    const balance=wallet.reward+wallet.paid,ai=next.reward+next.paid;
    if(![balance,ai].every(n=>Number.isSafeInteger(n)&&n>=0))return blocked('划拨金额超出可用范围。');
    const created=nowIso(), id=uid('AI');
    const directionText=isIn?'通用账户 → AI 专用账户':'AI 专用账户 → 通用账户';
    const entry={id,user:'U1001',time:new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(created)).replace(',',''),
      type:isIn?'云贝划入':'云贝划出',amount:sign*amount,before:a.reward+a.paid,after:ai,generalBefore:state.balance,generalAfter:balance,note:directionText};
    next.transfers=[entry,...a.transfers];
    const ledger=[{id:uid('L'),label:isIn?'云贝划入 AI 专用账户':'云贝从 AI 专用账户划回',delta:-sign*amount,balance,created,orderId:id,source:'ai-transfer',category:'AI 账户划拨'},...state.ledger];
    if(!commitAccount({wallet,balance,aiCloudAccount:next,ledger},true))
      return blocked('浏览器未能保存，这笔划拨没有生效。');
    return {ok:true,entry:{...entry}};
  }
  function transfer(direction,amount){
    if(isAdmin())return blocked('管理员仅可查看账务记录。');
    return transferYunbei(direction,amount);
  }
  function setLowRemind(checked) {
    if(isAdmin()||typeof checked!=='boolean')return false;
    const a=account();
    const ok=commitAccount({aiCloudAccount:{...a,lowRemindEnabled:checked,migratedLowRemindV1:true}});
    if(ok)syncLowBanner();
    return ok;
  }
  function ensureAnalysisAllocation(){return true;}
  function recharge(){if(!isAdmin()){returnFromRecharge=true;setTab('recharge');}}
  function resize(frame,height){
    if(!Object.values(mounts).includes(frame?.id)||document.getElementById(frame.id)!==frame||!Number.isFinite(height))return;
    frame.style.height=Math.max(300,Math.ceil(height))+'px';
  }
  function scrollFrame(frame){if(Object.values(mounts).includes(frame?.id))frame.scrollIntoView({block:'start'});}
  migrateLegacyAutoSweep();
  window.YunbeiAiAccountHost=Object.freeze({snapshot,transfer,setLowRemind,setAnalysis:setLowRemind,ensureAnalysisAllocation,recharge,resize,scrollFrame,openAiDialog,closeAiDialog});
  const originalRender=renderAll;
  renderAll=function(...args){const value=originalRender(...args);sync();return value;};
  const originalTab=setTab;
  setTab=function(tab,...args){
    const alias=tab==='ai-account'||tab==='ai-details';
    if(alias&&isAdmin())adminView='token';
    const next=alias?(isAdmin()?'admin':'token'):tab;
    if(activeDialog&&(next!==activeTab||activeDialog.frame.id!==mounts[currentView()]))closeAiDialog(undefined,false);
    const value=originalTab(next,...args);sync();return value;
  };
  const originalAdmin=syncAdminView;
  syncAdminView=function(...args){const value=originalAdmin(...args);sync();return value;};
  document.getElementById('yb-ai-return-link')?.addEventListener('click',()=>{
    returnFromRecharge=false;setTab('token');
  });
  syncLowBanner();
})();

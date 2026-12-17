/* The AI account exchanges Yunbei with the platform general wallet, supporting auto-replenish and overdrafts. */
(() => {
  const ASSET_VERSION = '20261216b';
  const LOW_AI_THRESHOLD = 50;
  const AUTO_TRANSFER_STEP = 50;
  const AUTO_MIN_GENERAL_RESERVE = 10;
  const NEGATIVE_NOTIFY_THRESHOLD = 0;

  const round6 = n => Math.round(Number(n) || 0) || 0;
  const DEMO_AI_TRANSFERS = [{"id": "TR-20261215-002", "user": "U1001", "time": "2026-12-15 16:45", "type": "云贝划出", "amount": -50, "before": 157, "after": 107, "generalBefore": 365, "generalAfter": 415, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261215-001", "user": "U1001", "time": "2026-12-15 10:05", "type": "云贝划入", "amount": 100, "before": 57, "after": 157, "generalBefore": 465, "generalAfter": 365, "note": "通用账户 → AI 专用账户"}, {"id": "TR-20261214-001", "user": "U1001", "time": "2026-12-14 14:28", "type": "云贝划出", "amount": -35, "before": 92, "after": 57, "generalBefore": 430, "generalAfter": 465, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261213-001", "user": "U1001", "time": "2026-12-13 11:16", "type": "云贝划入", "amount": 50, "before": 42, "after": 92, "generalBefore": 480, "generalAfter": 430, "note": "自动划入（AI 专用账户低于 50 云贝）"}, {"id": "TR-20261212-002", "user": "U1001", "time": "2026-12-12 17:55", "type": "云贝划出", "amount": -45, "before": 200, "after": 155, "generalBefore": 435, "generalAfter": 480, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261212-001", "user": "U1001", "time": "2026-12-12 09:42", "type": "云贝划入", "amount": 80, "before": 120, "after": 200, "generalBefore": 515, "generalAfter": 435, "note": "通用账户 → AI 专用账户"}, {"id": "TR-20261211-001", "user": "U1001", "time": "2026-12-11 16:30", "type": "云贝划出", "amount": -100, "before": 353, "after": 253, "generalBefore": 415, "generalAfter": 515, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261210-001", "user": "U1001", "time": "2026-12-10 10:50", "type": "云贝划入", "amount": 300, "before": 53, "after": 353, "generalBefore": 715, "generalAfter": 415, "note": "通用账户 → AI 专用账户"}, {"id": "TR-20261209-001", "user": "U1001", "time": "2026-12-09 19:10", "type": "云贝划出", "amount": -25, "before": 78, "after": 53, "generalBefore": 390, "generalAfter": 415, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261208-001", "user": "U1001", "time": "2026-12-08 09:18", "type": "云贝划入", "amount": 50, "before": 28, "after": 78, "generalBefore": 440, "generalAfter": 390, "note": "自动划入（AI 专用账户低于 50 云贝）"}, {"id": "TR-20261207-001", "user": "U1001", "time": "2026-12-07 15:48", "type": "云贝划出", "amount": -40, "before": 215, "after": 175, "generalBefore": 400, "generalAfter": 440, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261206-001", "user": "U1001", "time": "2026-12-06 10:35", "type": "云贝划入", "amount": 120, "before": 95, "after": 215, "generalBefore": 520, "generalAfter": 400, "note": "通用账户 → AI 专用账户"}, {"id": "TR-20261205-001", "user": "U1001", "time": "2026-12-05 18:22", "type": "云贝划出", "amount": -60, "before": 205, "after": 145, "generalBefore": 460, "generalAfter": 520, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261204-001", "user": "U1001", "time": "2026-12-04 11:08", "type": "云贝划入", "amount": 150, "before": 55, "after": 205, "generalBefore": 610, "generalAfter": 460, "note": "通用账户 → AI 专用账户"}, {"id": "TR-20261203-001", "user": "U1001", "time": "2026-12-03 16:05", "type": "云贝划出", "amount": -30, "before": 85, "after": 55, "generalBefore": 580, "generalAfter": 610, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261202-001", "user": "U1001", "time": "2026-12-02 09:20", "type": "云贝划入", "amount": 50, "before": 35, "after": 85, "generalBefore": 630, "generalAfter": 580, "note": "自动划入（AI 专用账户低于 50 云贝）"}, {"id": "TR-20261201-001", "user": "U1001", "time": "2026-12-01 14:40", "type": "云贝划出", "amount": -80, "before": 250, "after": 170, "generalBefore": 550, "generalAfter": 630, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261130-001", "user": "U1001", "time": "2026-11-30 10:12", "type": "云贝划入", "amount": 100, "before": 150, "after": 250, "generalBefore": 650, "generalAfter": 550, "note": "通用账户 → AI 专用账户"}, {"id": "TR-20261128-002", "user": "U1001", "time": "2026-11-28 17:15", "type": "云贝划出", "amount": -50, "before": 200, "after": 150, "generalBefore": 600, "generalAfter": 650, "note": "AI 专用账户 → 通用账户"}, {"id": "TR-20261128-001", "user": "U1001", "time": "2026-11-28 09:30", "type": "云贝划入", "amount": 200, "before": 0, "after": 200, "generalBefore": 800, "generalAfter": 600, "note": "通用账户 → AI 专用账户"}];
  function ensureDemoAiTransfers() {
    if (!state) return;
    if (!state.aiCloudAccount) state.aiCloudAccount = defaultAccount();
    const a = state.aiCloudAccount;
    if (a.demoTransfersVersion === 2) return;
    const demoCopy = DEMO_AI_TRANSFERS.map(x => ({...x}));
    const ledgerFiltered = Array.isArray(state.ledger)
      ? state.ledger.filter(r => r && r.source !== 'ai-transfer')
      : [];
    const demoLedgerRows = demoCopy.map((t, idx) => {
      const isIn = t.type === '云贝划入';
      const isAuto = String(t.note || '').includes('自动划入');
      return {
        id: 'LSEED_AI_' + (idx + 1),
        label: isAuto ? '自动划入 AI 专用账户' : (isIn ? '云贝划入 AI 专用账户' : '云贝从 AI 专用账户划回'),
        delta: -t.amount,
        balance: t.generalAfter,
        created: t.time.replace(' ', 'T') + ':00+08:00',
        orderId: t.id,
        source: 'ai-transfer',
        category: 'AI 账户划拨'
      };
    });
    commitAccount({
      aiCloudAccount: {...a, transfers: demoCopy, demoTransfersVersion: 2},
      ledger: [...demoLedgerRows, ...ledgerFiltered]
    }, false);
    try { if (typeof renderLedger === 'function') renderLedger(); } catch {}
  }

  const defaultAccount = () => ({reward:10000, paid:0, transfers:DEMO_AI_TRANSFERS.map(x=>({...x})), demoTransfersVersion:2, lowRemindEnabled:true, manualOutHoldAi:null, manualOutHoldGen:null});
  const account = () => state.aiCloudAccount || defaultAccount();
  const blocked = message => ({ok:false,message});
  let returnFromRecharge = false;
  let pendingTransferDir = null;
  let lastObservedRole = null;
  let isAutoReplenishing = false;
  const mounts = {user:'yb-ai-user-frame',admin:'yb-ai-admin-frame'};
  const currentView = () => isAdmin()
    ? (activeTab==='admin'&&adminView==='token'?'admin':null)
    : (activeTab==='token'?'user':null);
  let dialog, dialogContent, dialogContentStyle, activeDialog;
  let notifyHost = null;
  let dismissedGeneralKey = '', dismissedAiKey = '';
  const activeGlobalNotices = {};

  const NOTIFY_ICONS = {
    alert: '<svg class="yb-gn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>',
    bell: '<svg class="yb-gn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 8H3c0-1 3-1 3-8Zm4.3 11a2 2 0 0 0 3.4 0"/></svg>',
    chev: '<svg class="yb-gn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    arrow: '<svg class="yb-gn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-5-5 5 5-5 5"/></svg>',
    close: '<svg class="yb-gn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };

  function fmtYunbei(n) {
    return (Math.round(Number(n) || 0) || 0).toLocaleString('zh-CN');
  }

  function normalizeWallet(w) {
    const total = round6(Number(w?.paid || 0) + Number(w?.reward || 0));
    if (total < 0) return {paid: total, reward: 0};
    let paid = round6(Number(w?.paid || 0));
    let reward = round6(Number(w?.reward || 0));
    if (reward < 0) { paid = round6(paid + reward); reward = 0; }
    if (paid < 0) { reward = round6(reward + paid); paid = 0; }
    return {paid, reward};
  }

  function ensureGlobalNotifyHost() {
    if (notifyHost && notifyHost.isConnected) return notifyHost;
    document.getElementById('yb-global-left-notify')?.remove();
    document.getElementById('yb-global-left-notify-style')?.remove();
    if (!document.getElementById('yb-global-right-notify-style')) {
      const st = document.createElement('style');
      st.id = 'yb-global-right-notify-style';
      st.textContent = `
        .yb-global-right-notify{position:fixed;top:calc(var(--yb-platform-height,68px) + 12px);right:20px;left:auto;z-index:88;display:flex;flex-direction:column;gap:8px;width:min(388px,calc(100vw - 32px));pointer-events:none;font:12px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif}
        .yb-global-right-notify:empty{display:none}
        @keyframes ybGlobalRightIn{from{opacity:0;transform:translateX(22px)}to{opacity:1;transform:translateX(0)}}
        .yb-gn-card{position:relative;overflow:hidden;pointer-events:auto;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:space-between;gap:10px;max-height:140px;padding:11px 12px 11px 13px;margin:0;border:1px solid #f0c2bc;border-left:3.5px solid #d94848;border-radius:11px;background:linear-gradient(96deg,#fff6f5 0%,#ffffff 64%);color:#5c3535;box-shadow:0 10px 28px rgba(28,38,54,.15),0 2px 6px rgba(217,72,72,.09);animation:ybGlobalRightIn .22s cubic-bezier(.22,1,.36,1);transition:opacity .2s ease,transform .2s ease,max-height .22s ease,padding .22s ease,border-width .22s ease}
        .yb-gn-card.is-leaving{opacity:0;max-height:0;padding-top:0;padding-bottom:0;border-top-width:0;border-bottom-width:0;transform:translateX(18px);pointer-events:none}
        .yb-gn-main{display:flex;align-items:flex-start;gap:9px;min-width:0;flex:1}
        .yb-gn-badge{width:26px;height:26px;margin-top:1px;border-radius:7px;background:linear-gradient(135deg,#ffecea,#ffd9d5);border:1px solid #f5c2bc;color:#cf3a3a;display:grid;place-items:center;flex-shrink:0}
        .yb-gn-ico{display:inline-block;width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round;flex:none}
        .yb-gn-copy{min-width:0}
        .yb-gn-copy strong{display:block;font-size:13px;font-weight:700;color:#822626;margin:0 0 2px;line-height:1.35}
        .yb-gn-copy b{font-weight:700;color:#d63c3c;font-variant-numeric:tabular-nums}
        .yb-gn-actions{display:flex;align-items:center;gap:5px;flex-shrink:0;align-self:center}
        .yb-gn-btn{display:inline-flex;align-items:center;gap:3px;cursor:pointer;font:inherit;font-size:12px;font-weight:650;white-space:nowrap;padding:5px 10px;border-radius:7px;border:1px solid #ebc196;background:linear-gradient(135deg,#fff4e5 0%,#ffe3c5 54%,#ffd4ae 100%);color:#994f18;box-shadow:0 2px 6px rgba(224,142,67,.13),inset 0 1px 0 rgba(255,255,255,.75);transition:.15s}
        .yb-gn-btn:hover{background:linear-gradient(135deg,#ffeed9 0%,#ffdcb7 54%,#ffca9e 100%);border-color:#e2b180;color:#874312}
        .yb-gn-btn .yb-gn-ico{width:13px;height:13px}
        .yb-gn-close{display:inline-grid;place-items:center;width:24px;height:24px;padding:0;border-radius:6px;border:1px solid transparent;background:transparent;color:#9e6b6b;cursor:pointer;transition:.15s}
        .yb-gn-close:hover{background:#ffecea;border-color:#f0c4bf;color:#7d2828}
        .yb-gn-close .yb-gn-ico{width:13px;height:13px}
        .yb-gn-card.is-ai{border-color:#bddbfa;border-left:3.5px solid #1880e5;background:linear-gradient(96deg,#f2f8ff 0%,#ffffff 62%);color:#2c4a6b;box-shadow:0 10px 28px rgba(18,42,76,.15),0 2px 6px rgba(21,119,219,.08)}
        .yb-gn-card.is-ai .yb-gn-badge{background:linear-gradient(135deg,#e4f1ff,#d2e8ff);border-color:#b8daf9;color:#1675cc}
        .yb-gn-card.is-ai .yb-gn-copy strong{color:#154b80}
        .yb-gn-card.is-ai .yb-gn-copy b{color:#d63c3c}
        .yb-gn-card.is-ai .yb-gn-btn{background:linear-gradient(135deg,#2291f2 0%,#1577db 100%);border-color:#1474d5;color:#fff;box-shadow:0 2px 6px rgba(21,119,219,.18)}
        .yb-gn-card.is-ai .yb-gn-btn:hover{background:linear-gradient(135deg,#1884e6 0%,#1068c4 100%);border-color:#0f63bb}
        .yb-gn-card.is-ai .yb-gn-close{color:#6689ac}
        .yb-gn-card.is-ai .yb-gn-close:hover{background:#e6f2ff;border-color:#c2defa;color:#15538f}
      `;
      document.head.append(st);
    }
    notifyHost = document.getElementById('yb-global-right-notify');
    if (!notifyHost) {
      notifyHost = document.createElement('div');
      notifyHost.id = 'yb-global-right-notify';
      notifyHost.className = 'yb-global-right-notify';
      notifyHost.setAttribute('aria-live', 'polite');
      document.body.append(notifyHost);
      notifyHost.addEventListener('click', event => {
        const btn = event.target.closest('[data-gn-act],[data-gn-close]');
        if (!btn) return;
        if (btn.dataset.gnClose) {
          dismissGlobalNotice(btn.dataset.gnClose);
        } else if (btn.dataset.gnAct === 'recharge') {
          recharge();
        } else if (btn.dataset.gnAct === 'ai') {
          openGlobalTransferIn();
        }
      });
    }
    return notifyHost;
  }

  function removeGlobalNoticeDom(kind, immediate = false) {
    delete activeGlobalNotices[kind];
    const el = document.getElementById('yb-gn-' + kind);
    if (!el) return;
    if (immediate) { el.remove(); return; }
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 230);
  }

  function dismissGlobalNotice(kind) {
    const snap = snapshot();
    if (kind === 'general') dismissedGeneralKey = String(snap.general);
    else if (kind === 'ai') dismissedAiKey = String(snap.ai);
    removeGlobalNoticeDom(kind, false);
  }

  function resetDismissedNotifications() {
    dismissedGeneralKey = '';
    dismissedAiKey = '';
  }

  function openGlobalTransferIn() {
    if (isAdmin()) return;
    const frame = document.getElementById('yb-ai-user-frame');
    if (activeTab === 'token' && frame?.contentWindow?.yunbeiOpenTransfer) {
      frame.contentWindow.yunbeiOpenTransfer('in');
      return;
    }
    pendingTransferDir = 'in';
    setTab('token');
    const updatedFrame = document.getElementById('yb-ai-user-frame');
    if (updatedFrame?.contentWindow?.yunbeiOpenTransfer) {
      pendingTransferDir = null;
      updatedFrame.contentWindow.yunbeiOpenTransfer('in');
    }
  }

  function consumePendingTransfer() {
    const dir = pendingTransferDir;
    pendingTransferDir = null;
    return dir;
  }

  function upsertGlobalNotice(host, kind, balance) {
    const valKey = String(balance);
    const existing = document.getElementById('yb-gn-' + kind);
    if (existing && !existing.classList.contains('is-leaving') && activeGlobalNotices[kind] === valKey) return;
    if (existing) removeGlobalNoticeDom(kind, true);
    const html = kind === 'general'
      ? `<div class="yb-gn-card is-general" id="yb-gn-general" role="alert"><div class="yb-gn-main"><span class="yb-gn-badge">${NOTIFY_ICONS.alert}</span><div class="yb-gn-copy"><strong>通用云贝欠费充值提醒</strong><span>当前余额 <b>${fmtYunbei(balance)}</b> 云贝（已低于 0），请及时去充值。</span></div></div><div class="yb-gn-actions"><button type="button" class="yb-gn-btn" data-gn-act="recharge">去充值 ${NOTIFY_ICONS.chev}</button><button type="button" class="yb-gn-close" data-gn-close="general" aria-label="关闭通用云贝充值提醒" title="手动关闭">${NOTIFY_ICONS.close}</button></div></div>`
      : `<div class="yb-gn-card is-ai" id="yb-gn-ai" role="alert"><div class="yb-gn-main"><span class="yb-gn-badge">${NOTIFY_ICONS.bell}</span><div class="yb-gn-copy"><strong>AI 专用账户欠费充值提醒</strong><span>当前余额 <b>${fmtYunbei(balance)}</b> 云贝（已低于 0），请及时去充值。</span></div></div><div class="yb-gn-actions"><button type="button" class="yb-gn-btn" data-gn-act="recharge">去充值 ${NOTIFY_ICONS.chev}</button><button type="button" class="yb-gn-close" data-gn-close="ai" aria-label="关闭 AI 账户充值提醒" title="手动关闭">${NOTIFY_ICONS.close}</button></div></div>`;
    host.insertAdjacentHTML('beforeend', html);
    activeGlobalNotices[kind] = valKey;
  }

  function syncNotifications() {
    if (typeof document === 'undefined' || !document.body) return;
    const roleNow = isAdmin() ? 'admin' : 'user';
    if (lastObservedRole !== null && lastObservedRole !== roleNow) {
      resetDismissedNotifications();
    }
    lastObservedRole = roleNow;
    const host = ensureGlobalNotifyHost();
    const snap = snapshot();
    // Suppress recharge notifications in admin mode OR on the 云贝充值 (recharge) page itself
    if (isAdmin() || activeTab === 'recharge') {
      delete activeGlobalNotices.general;
      delete activeGlobalNotices.ai;
      host.innerHTML = '';
      return;
    }
    dismissedGeneralKey = '';
    removeGlobalNoticeDom('general', true);
    if (snap.ai >= NEGATIVE_NOTIFY_THRESHOLD) {
      dismissedAiKey = '';
      removeGlobalNoticeDom('ai', true);
    } else if (dismissedAiKey !== String(snap.ai)) {
      upsertGlobalNotice(host, 'ai', snap.ai);
    }
  }

  function migrateLegacyAutoSweep() {
    const a = state?.aiCloudAccount;
    if (!a || a.migratedLowRemindV1) return;
    if (Array.isArray(a.transfers) && a.transfers.length === 1 && a.transfers[0]?.note === '全额划入（AI 分析设置）' && a.transfers[0]?.amount > 0) {
      const amt = a.transfers[0].amount, orderId = a.transfers[0].id;
      if (usableWallet(state.wallet) && usableWallet(a) && round6(a.reward + a.paid) >= amt) {
        const movePaid = Math.min(Math.max(0, a.paid), amt), moveReward = round6(amt - movePaid);
        const wallet = normalizeWallet({paid: state.wallet.paid + movePaid, reward: state.wallet.reward + moveReward});
        const balance = round6(wallet.paid + wallet.reward);
        const nextNorm = normalizeWallet({paid: a.paid - movePaid, reward: a.reward - moveReward});
        const next = {...a, ...nextNorm, transfers: [], lowRemindEnabled: true, migratedLowRemindV1: true};
        const ledger = Array.isArray(state.ledger) ? state.ledger.filter(r => r.orderId !== orderId) : state.ledger;
        commitAccount({wallet, balance, aiCloudAccount: next, ledger}, false);
        return;
      }
    }
    commitAccount({aiCloudAccount: {...a, lowRemindEnabled: typeof a.lowRemindEnabled === 'boolean' ? a.lowRemindEnabled : true, migratedLowRemindV1: true}}, false);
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
      dialogContentStyle=document.createElement('style');
      dialogContentStyle.textContent=styles.content;
      dialogContent=document.createElement('div');
      dialogContent.className='yb-ai-dialog-content';
      shadow.append(dialogContentStyle,dialogContent);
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
    if(dialogContentStyle&&styles?.content)dialogContentStyle.textContent=styles.content;
    if(activeDialog&&activeDialog.frame!==frame)closeAiDialog(undefined,false);
    activeDialog={frame,onClose:close};
    dialog.setAttribute('aria-label',title);
    render(dialogContent);
    if(!dialog.open)dialog.showModal();
    return true;
  }
  function snapshot() {
    const a=account();
    return {general:Math.max(0,round6(state.balance)),ai:round6(a.reward+a.paid),lowRemindEnabled:a.lowRemindEnabled!==false,
      autoMinReserve:AUTO_MIN_GENERAL_RESERVE,autoStep:AUTO_TRANSFER_STEP,
      transfers:(a.transfers||[]).map(x=>({...x}))};
  }
  function sync() {
    if(!isAdmin()&&!isAutoReplenishing){
      isAutoReplenishing=true;
      try{autoReplenish();}finally{isAutoReplenishing=false;}
    }
    const mode=currentView();
    if(activeDialog&&activeDialog.frame.id!==mounts[mode])closeAiDialog(undefined,false);
    for(const [view,id] of Object.entries(mounts)){
      const frame=document.getElementById(id);
      if(!frame||mode!==view)continue;
      if(!frame.getAttribute('src'))frame.setAttribute('src','ai-account.html?embedded='+view+'&v='+ASSET_VERSION);
      else frame.contentWindow?.yunbeiAccountRefresh?.();
    }
    const back=document.getElementById('yb-ai-return');
    if(back)back.hidden=!returnFromRecharge||isAdmin()||activeTab!=='recharge';
    document.getElementById('yb-low-yunbei-banner')?.remove();
    syncNotifications();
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
    return Boolean(wallet&&[wallet.paid,wallet.reward,wallet.paid+wallet.reward].every(n=>Number.isFinite(n)));
  }
  function transferYunbei(direction,amount,settings={},customNote=''){
    if(!['in','out'].includes(direction)||!Number.isSafeInteger(amount)||amount<=0)return blocked('请输入大于 0 的整数云贝。');
    const a=account(), isIn=direction==='in', source=isIn?state.wallet:a;
    if(!usableWallet(state.wallet)||!usableWallet(a)||round6(state.wallet.paid+state.wallet.reward)!==round6(state.balance))
      return blocked('账户余额异常，请刷新后重试。');
    const available=round6(source.paid+source.reward);
    if(available<=0||amount>available)return blocked(isIn?'通用账户云贝不足，请先充值。':'AI 账户可划出云贝不足。');
    const availReward=Math.max(0,source.reward);
    const reward=Math.min(availReward,amount),paid=round6(amount-reward),sign=isIn?1:-1;
    const walletNorm=normalizeWallet({reward:state.wallet.reward-sign*reward,paid:state.wallet.paid-sign*paid});
    const wallet={...state.wallet,...walletNorm};
    const nextNorm=normalizeWallet({reward:a.reward+sign*reward,paid:a.paid+sign*paid});
    const balance=round6(wallet.reward+wallet.paid),ai=round6(nextNorm.reward+nextNorm.paid);
    if((isIn?balance:ai)<0)return blocked('划拨金额超出可用范围。');
    const holdPatch=isIn
      ? {manualOutHoldAi:null,manualOutHoldGen:null}
      : (ai<LOW_AI_THRESHOLD?{manualOutHoldAi:ai,manualOutHoldGen:balance}:{manualOutHoldAi:null,manualOutHoldGen:null});
    const next={...a,...holdPatch,...settings,...nextNorm};
    const created=nowIso(), id=uid('AI');
    const directionText=customNote||(isIn?'通用账户 → AI 专用账户':'AI 专用账户 → 通用账户');
    const entry={id,user:'U1001',time:new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(created)).replace(',',''),
      type:isIn?'云贝划入':'云贝划出',amount:sign*amount,before:round6(a.reward+a.paid),after:ai,generalBefore:round6(state.balance),generalAfter:balance,note:directionText};
    next.transfers=[entry,...(a.transfers||[])];
    const ledger=[{id:uid('L'),label:customNote?(isIn?'自动划入 AI 专用账户':'云贝从 AI 专用账户划回'):(isIn?'云贝划入 AI 专用账户':'云贝从 AI 专用账户划回'),delta:-sign*amount,balance,created,orderId:id,source:'ai-transfer',category:'AI 账户划拨'},...state.ledger];
    if(!commitAccount({wallet,balance,aiCloudAccount:next,ledger},!isAutoReplenishing))
      return blocked('浏览器未能保存，这笔划拨没有生效。');
    return {ok:true,moved:amount,entry:{...entry}};
  }
  function transfer(direction,amount){
    if(isAdmin())return blocked('管理员仅可查看账务记录。');
    return transferYunbei(direction,amount);
  }
  function autoReplenish() {
    if(isAdmin())return {ok:true,moved:0};
    let totalMoved=0, guard=0;
    while(guard++<200){
      const a=account();
      if(a.lowRemindEnabled===false)break;
      if(!usableWallet(state.wallet)||!usableWallet(a)||round6(state.wallet.paid+state.wallet.reward)!==round6(state.balance))return {ok:false,moved:totalMoved};
      const aiBal=round6(a.reward+a.paid), genBal=round6(state.balance);
      if(a.manualOutHoldAi!==null&&a.manualOutHoldAi!==undefined&&aiBal===round6(a.manualOutHoldAi)&&genBal===round6(a.manualOutHoldGen))break;
      // Only auto-transfer 50 Yunbei if AI < 50 AND general retains at least 10 Yunbei after transferring 50
      if(aiBal>=LOW_AI_THRESHOLD||round6(genBal)<=60)break;
      const prevFlag=isAutoReplenishing;
      isAutoReplenishing=true;
      let res;
      try{
        res=transferYunbei('in',AUTO_TRANSFER_STEP,{lowRemindEnabled:true,migratedLowRemindV1:true,manualOutHoldAi:null,manualOutHoldGen:null},'自动划入（AI 专用账户低于 50 云贝）');
      }finally{
        isAutoReplenishing=prevFlag;
      }
      if(!res?.ok||!res.moved)break;
      totalMoved+=res.moved;
    }
    return {ok:true,moved:totalMoved};
  }
  function deductAiUsage(charge,modelName='PAI 对话 · glm-5.3-flash'){
    const cost=round6(Number(charge));
    if(!Number.isFinite(cost)||cost<=0)return blocked('扣费云贝须大于 0。');
    const a=account();
    const before=round6(a.reward+a.paid), after=round6(before-cost);
    const nextNorm=normalizeWallet({paid:a.paid-cost,reward:a.reward});
    const created=nowIso(), id=uid('AIUSE');
    const entry={id,user:'U1001',time:new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(created)).replace(',',''),
      type:'AI 调用扣费',amount:-cost,before,after,note:modelName};
    const next={...a,...nextNorm,manualOutHoldAi:null,manualOutHoldGen:null,transfers:[entry,...(a.transfers||[])]};
    if(!commitAccount({aiCloudAccount:next},false))return blocked('扣费未能保存。');
    const auto=autoReplenish();
    resetDismissedNotifications();
    try{renderAll();}catch{}
    return {ok:true,after:snapshot().ai,autoMoved:auto.moved};
  }
  function deductGeneralUsage(charge,label='云贝超额消费'){
    const cost=round6(Number(charge));
    if(!Number.isFinite(cost)||cost<=0)return blocked('扣费云贝须大于 0。');
    const nextNorm=normalizeWallet({paid:state.wallet.paid-cost,reward:state.wallet.reward});
    const wallet={...state.wallet,...nextNorm};
    const balance=round6(wallet.paid+wallet.reward);
    const created=nowIso();
    const ledger=[{id:uid('L'),label,delta:-cost,balance,created,orderId:uid('ORD'),source:'exchange',category:'平台应用消费'},...state.ledger];
    if(!commitAccount({wallet,balance,spent:round6((state.spent||0)+cost),ledger},false))return blocked('扣费未能保存。');
    resetDismissedNotifications();
    try{renderAll();}catch{}
    return {ok:true,balance};
  }
  function setLowRemind(checked) {
    if(isAdmin()||typeof checked!=='boolean')return {ok:false,moved:0};
    const a=account();
    const ok=commitAccount({aiCloudAccount:{...a,lowRemindEnabled:checked,manualOutHoldAi:checked?null:a.manualOutHoldAi,manualOutHoldGen:checked?null:a.manualOutHoldGen,migratedLowRemindV1:true}},false);
    let moved=0;
    if(ok){
      if(checked){
        const res=autoReplenish();
        moved=res?.moved||0;
      }
      resetDismissedNotifications();
      try{renderAll();}catch{syncNotifications();}
    }
    return {ok,moved};
  }
  function ensureAnalysisAllocation(){return autoReplenish().ok;}
  function recharge(){if(!isAdmin()){returnFromRecharge=true;setTab('recharge');}}
  function resize(frame,height){
    if(!Object.values(mounts).includes(frame?.id)||document.getElementById(frame.id)!==frame||!Number.isFinite(height))return;
    frame.style.height=Math.max(300,Math.ceil(height))+'px';
  }
  function scrollFrame(frame){if(Object.values(mounts).includes(frame?.id))frame.scrollIntoView({block:'start'});}
  (function sanitizeIntegerBalances(){
    if(!state)return;
    if(state.wallet){state.wallet=normalizeWallet({paid:round6(state.wallet.paid),reward:round6(state.wallet.reward)});state.balance=round6(state.wallet.paid+state.wallet.reward);}
    if(Array.isArray(state.ledger)){state.ledger.forEach(r=>{if(r){r.delta=round6(r.delta);r.balance=round6(r.balance);}});}
    if(state.aiCloudAccount){
      const a=state.aiCloudAccount,norm=normalizeWallet({paid:round6(a.paid),reward:round6(a.reward)});
      a.paid=norm.paid;a.reward=norm.reward;
      if(a.manualOutHoldAi!==null&&a.manualOutHoldAi!==undefined)a.manualOutHoldAi=round6(a.manualOutHoldAi);
      if(a.manualOutHoldGen!==null&&a.manualOutHoldGen!==undefined)a.manualOutHoldGen=round6(a.manualOutHoldGen);
      if(Array.isArray(a.transfers)){a.transfers.forEach(t=>{if(t){t.amount=round6(t.amount);t.before=round6(t.before);t.after=round6(t.after);if(t.generalBefore!==undefined)t.generalBefore=round6(t.generalBefore);if(t.generalAfter!==undefined)t.generalAfter=round6(t.generalAfter);}});}
    }
    try{persist();}catch{}
  })();
  migrateLegacyAutoSweep();
  ensureDemoAiTransfers();
  if(!isAdmin())autoReplenish();
  window.YunbeiAiAccountHost=Object.freeze({snapshot,transfer,autoReplenish,deductAiUsage,deductGeneralUsage,setLowRemind,setAnalysis:checked=>setLowRemind(checked).ok,ensureAnalysisAllocation,recharge,resize,scrollFrame,openAiDialog,closeAiDialog,syncNotifications,resetDismissedNotifications,consumePendingTransfer});
  const originalRender=renderAll;
  renderAll=function(...args){const value=originalRender(...args);sync();return value;};
  const originalTab=setTab;
  setTab=function(tab,...args){
    const prevTab=activeTab;
    const alias=tab==='ai-account'||tab==='ai-details';
    if(alias&&isAdmin())adminView='token';
    const next=alias?(isAdmin()?'admin':'token'):tab;
    if(activeDialog&&(next!==activeTab||activeDialog.frame.id!==mounts[currentView()]))closeAiDialog(undefined,false);
    if(next!==prevTab)resetDismissedNotifications();
    const value=originalTab(next,...args);sync();return value;
  };
  const originalAdmin=syncAdminView;
  syncAdminView=function(...args){const value=originalAdmin(...args);sync();return value;};
  document.addEventListener('click',event=>{
    const sub=event.target.closest?.('[data-invoice-view]');
    if(sub&&!isAdmin()){
      resetDismissedNotifications();
      setTimeout(syncNotifications,0);
    }
  });
  document.getElementById('yb-ai-return-link')?.addEventListener('click',()=>{
    returnFromRecharge=false;setTab('token');
  });
})();

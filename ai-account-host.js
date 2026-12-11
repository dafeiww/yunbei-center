/* The AI account exchanges whole Yunbei with the existing demo platform wallet. */
(() => {
  const defaultAccount = () => ({reward:10000, paid:0, transfers:[], analysisEnabled:true});
  const account = () => state.aiCloudAccount || defaultAccount();
  const blocked = message => ({ok:false,message});
  let returnFromRecharge = false;
  const mounts = {user:'yb-ai-user-frame',admin:'yb-ai-admin-frame'};
  const currentView = () => isAdmin()
    ? (activeTab==='admin'&&adminView==='token'?'admin':null)
    : (activeTab==='token'?'user':null);
  let dialog, dialogContent, activeDialog;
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
    return {general:state.balance,ai:a.reward+a.paid,analysisEnabled:a.analysisEnabled,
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
      // A failed refresh must not turn a committed transfer into a failed one.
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
    const fromAnalysis=isIn&&settings.analysisAllocationInitialized===true;
    const directionText=isIn?(fromAnalysis?'全额划入（AI 分析设置）':'通用账户 → AI 专用账户'):'AI 专用账户 → 通用账户';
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
  function allocateForAnalysis(enabled){
    const a=account(), settings={analysisEnabled:enabled,analysisAllocationInitialized:true};
    if(enabled){
      if(!usableWallet(state.wallet)||state.wallet.paid+state.wallet.reward!==state.balance)return false;
      if(state.balance>0)return transferYunbei('in',state.balance,settings).ok;
    }
    return commitAccount({aiCloudAccount:{...a,...settings}});
  }
  function ensureAnalysisAllocation(){
    if(isAdmin())return false;
    const a=account();
    return a.analysisAllocationInitialized===true||allocateForAnalysis(a.analysisEnabled!==false);
  }
  function setAnalysis(checked) {
    if(isAdmin()||typeof checked!=='boolean')return false;
    const a=account();
    if(checked)return a.analysisEnabled===true?ensureAnalysisAllocation():allocateForAnalysis(true);
    if(a.analysisEnabled===false)return true;
    return commitAccount({aiCloudAccount:{...a,analysisEnabled:false}});
  }
  function recharge(){if(!isAdmin()){returnFromRecharge=true;setTab('recharge');}}
  function resize(frame,height){
    if(!Object.values(mounts).includes(frame?.id)||document.getElementById(frame.id)!==frame||!Number.isFinite(height))return;
    frame.style.height=Math.max(300,Math.ceil(height))+'px';
  }
  function scrollFrame(frame){if(Object.values(mounts).includes(frame?.id))frame.scrollIntoView({block:'start'});}
  window.YunbeiAiAccountHost=Object.freeze({snapshot,transfer,setAnalysis,ensureAnalysisAllocation,recharge,resize,scrollFrame,openAiDialog,closeAiDialog});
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
})();

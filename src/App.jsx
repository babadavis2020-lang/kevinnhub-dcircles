import React, { useEffect, useMemo, useRef, useState } from 'react';

const MARKETS = [
  ['R_10','Volatility 10 Index'],['R_25','Volatility 25 Index'],['R_50','Volatility 50 Index'],
  ['R_75','Volatility 75 Index'],['R_100','Volatility 100 Index'],['1HZ10V','Volatility 10 (1s)'],
  ['1HZ25V','Volatility 25 (1s)'],['1HZ50V','Volatility 50 (1s)'],['1HZ75V','Volatility 75 (1s)'],['1HZ100V','Volatility 100 (1s)']
];
const INDICATORS = {
  Trend: ['SMA','EMA','WMA','VWAP','Supertrend','Ichimoku Cloud','Parabolic SAR','ADX'],
  Momentum: ['RSI','MACD','Stochastic','CCI','ROC','Williams %R','Momentum'],
  Volatility: ['Bollinger Bands','ATR','Keltner Channels','Donchian Channels','Standard Deviation'],
  Volume: ['OBV','Money Flow Index (MFI)','Volume Oscillator','Accumulation/Distribution'],
  Levels: ['Pivot Points','Fibonacci Retracement','Support & Resistance']
};
const NAV = ['Overview',"D'Circles",'Bot Studio','Indicators','Market Scanner','Strategy Builder','Journal','Settings'];

function App(){
  const [page,setPage] = useState('Overview');
  const [market,setMarket] = useState('R_25');
  const [connected,setConnected] = useState(false);
  const [price,setPrice] = useState('—');
  const [digits,setDigits] = useState([]);
  const [tickCount,setTickCount] = useState(0);
  const [status,setStatus] = useState('Connecting to public market feed…');
  const [bots,setBots] = useState(()=>{try{return JSON.parse(localStorage.getItem('kh_bots')||'[]')}catch{return[]}});
  const [enabled,setEnabled] = useState(()=>{try{return JSON.parse(localStorage.getItem('kh_indicators')||'[]')}catch{return[]}});
  const [custom,setCustom] = useState('');
  const [strategy,setStrategy] = useState('Digit Differs');
  const [journal,setJournal] = useState([]);
  const ws = useRef(null);
  const fileRef = useRef(null);

  useEffect(()=>{
    localStorage.setItem('kh_bots',JSON.stringify(bots));
  },[bots]);
  useEffect(()=>{
    localStorage.setItem('kh_indicators',JSON.stringify(enabled));
  },[enabled]);

  useEffect(()=>{
    setConnected(false); setStatus('Connecting…'); setDigits([]); setTickCount(0);
    const socket = new WebSocket('wss://ws.derivws.com/websockets/v3?app_id=1089');
    ws.current = socket;
    socket.onopen = ()=>{setConnected(true);setStatus('Live public ticks connected');socket.send(JSON.stringify({ticks:market,subscribe:1}));};
    socket.onmessage = (event)=>{
      const data=JSON.parse(event.data);
      if(data.tick){
        const quote=String(data.tick.quote);
        const decimals=(quote.split('.')[1]||'');
        const digit=Number(decimals.slice(-1) || quote.slice(-1));
        setPrice(quote); setDigits(prev=>[...prev,digit].slice(-1000)); setTickCount(n=>n+1);
      }
      if(data.error) setStatus(data.error.message||'Market feed error');
    };
    socket.onerror=()=>setStatus('Connection error — retrying on market change');
    socket.onclose=()=>{setConnected(false);};
    return ()=>{try{socket.close()}catch{}};
  },[market]);

  const counts=useMemo(()=>Array.from({length:10},(_,d)=>digits.filter(x=>x===d).length),[digits]);
  const maxCount=Math.max(1,...counts);
  const pct=counts.map(n=>digits.length?100*n/digits.length:0);
  const hottest=counts.indexOf(Math.max(...counts));
  const coldest=counts.indexOf(Math.min(...counts));
  const addBot=(file)=>{if(!file)return;const bot={id:Date.now(),name:file.name,type:file.name.toLowerCase().endsWith('.xml')?'Deriv DBot XML':'Uploaded file',size:file.size,added:new Date().toLocaleString()};setBots(prev=>[bot,...prev]);setJournal(prev=>[{time:new Date().toLocaleTimeString(),event:`Added bot: ${file.name}`,result:'Saved locally'},...prev]);};
  const addIndicator=()=>{const name=custom.trim();if(name&&!enabled.includes(name)){setEnabled(p=>[...p,name]);setCustom('');}};
  const toggle=(name)=>setEnabled(p=>p.includes(name)?p.filter(x=>x!==name):[...p,name]);
  const log=(event)=>setJournal(p=>[{time:new Date().toLocaleTimeString(),event,result:'Demo / not executed'},...p]);
  const fmt=(n)=>n.toFixed(1)+'%';

  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brandmark">K</div><div><b>KEVINNHUB</b><small>D'CIRCLES TERMINAL</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <nav>{NAV.map((n,i)=><button key={n} className={page===n?'nav active':'nav'} onClick={()=>setPage(n)}><span>{['◫','◉','▣','⌁','⌕','⌘','≋','⚙'][i]}</span>{n}{n==="D'Circles"&&<i>LIVE</i>}</button>)}</nav>
      <div className="side-bottom"><div className="connection"><span className={connected?'dot green':'dot'}></span><div><b>{connected?'Market feed online':'Market feed offline'}</b><small>{status}</small></div></div><div className="version">KEVINNHUB D'CIRCLES · v1.0</div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> {page}</div><div className="top-actions"><span className="feed"><span className={connected?'dot green':'dot'}></span>{connected?'LIVE DATA':'CONNECTING'}</span><button className="outline" onClick={()=>setPage('Settings')}>Connect Deriv</button><div className="avatar">KJ</div></div></header>
      <div className="content">
        <div className="welcome"><div><div className="eyebrow">DERIV ANALYSIS & AUTOMATION</div><h1>{page==='Overview'?'Trading workspace':page}</h1><p>Market intelligence, digit analytics and bot management in one place.</p></div><div className="market-select"><label>ACTIVE MARKET</label><select value={market} onChange={e=>setMarket(e.target.value)}>{MARKETS.map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></div></div>
        {page==='Overview'&&<><div className="stats">
          <Stat label="LAST QUOTE" value={price} sub={market}/>
          <Stat label="TICKS COLLECTED" value={tickCount.toLocaleString()} sub="Current session"/>
          <Stat label="HOTTEST DIGIT" value={digits.length?String(hottest):'—'} sub={digits.length?fmt(pct[hottest])+' frequency':'Waiting for ticks'}/>
          <Stat label="COLDEST DIGIT" value={digits.length?String(coldest):'—'} sub={digits.length?fmt(pct[coldest])+' frequency':'Waiting for ticks'}/>
        </div><div className="grid-two"><section className="panel"><PanelHead title="D'Circles live monitor" action="Open D'Circles" onClick={()=>setPage("D'Circles")}/><DigitGrid counts={counts} pct={pct} maxCount={maxCount} total={digits.length}/></section><section className="panel"><PanelHead title="Workspace modules" /><div className="module-list">{[['D’Circles','Live digit distribution and streaks'],['Bot Studio',`${bots.length} bot file(s) added`],['Indicators',`${enabled.length} indicator(s) selected`],['Market Scanner','Monitor supported volatility indices'],['Strategy Builder','Configure rule-based analysis']].map(([a,b])=><button className="module" key={a} onClick={()=>setPage(a==="D’Circles"?"D'Circles":a)}><span>{a}</span><small>{b}</small><b>→</b></button>)}</div></section></div></>}
        {page==="D'Circles"&&<><div className="stats"><Stat label="SAMPLE SIZE" value={digits.length} sub="Up to 1,000 recent ticks"/><Stat label="HOT DIGIT" value={digits.length?hottest:'—'} sub={digits.length?fmt(pct[hottest]):'Not enough data'}/><Stat label="COLD DIGIT" value={digits.length?coldest:'—'} sub={digits.length?fmt(pct[coldest]):'Not enough data'}/><Stat label="LAST DIGIT" value={digits.length?digits[digits.length-1]:'—'} sub="Most recent tick"/></div><section className="panel"><PanelHead title="Live digit circles" action={`${digits.length} ticks sampled`}/><DigitGrid counts={counts} pct={pct} maxCount={maxCount} total={digits.length}/><div className="legend"><span><i className="dot green"></i> Higher frequency in this sample</span><span><i className="dot purple"></i> Lower frequency in this sample</span></div></section><section className="panel"><PanelHead title="Recent digit stream"/><div className="digit-stream">{digits.slice(-40).reverse().map((d,i)=><span key={i} className={d===hottest?'hot':''}>{d}</span>)}</div><p className="note">Percentages are calculated from received ticks in this browser session. They are historical frequencies, not predictions or guarantees of the next digit.</p></section></>}
        {page==='Bot Studio'&&<><section className="panel"><PanelHead title="Add a trading bot" action="XML / JSON / JS files"/><div className="upload" onClick={()=>fileRef.current?.click()}><div className="upload-icon">＋</div><b>Upload your bot file</b><span>Choose a Deriv DBot XML or custom bot file from your device.</span><button className="primary">Choose file</button><input ref={fileRef} type="file" accept=".xml,.json,.js,.txt" hidden onChange={e=>addBot(e.target.files?.[0])}/></div><p className="note">Files are listed and stored in this browser only in this starter build. Uploading does not execute a bot.</p></section><section className="panel"><PanelHead title="Your bot library" action={`${bots.length} file(s)`}/>{bots.length?<div className="table">{bots.map(b=><div className="table-row" key={b.id}><div className="file-icon">XML</div><div className="file-name"><b>{b.name}</b><small>{b.type} · {(b.size/1024).toFixed(1)} KB · {b.added}</small></div><button className="tiny danger" onClick={()=>setBots(p=>p.filter(x=>x.id!==b.id))}>Remove</button></div>)}</div>:<Empty title="No bots added yet" text="Upload your first Deriv bot file to create your library."/>}</section></>}
        {page==='Indicators'&&<><section className="panel"><PanelHead title="Indicator library" action={`${enabled.length} enabled`}/><div className="custom-add"><input value={custom} onChange={e=>setCustom(e.target.value)} placeholder="Add a custom indicator name…"/><button className="primary" onClick={addIndicator}>Add indicator</button></div>{Object.entries(INDICATORS).map(([group,items])=><div className="indicator-group" key={group}><h3>{group}</h3><div className="indicator-grid">{items.map(x=><button key={x} className={enabled.includes(x)?'indicator selected':'indicator'} onClick={()=>toggle(x)}><span>{enabled.includes(x)?'✓':'＋'}</span>{x}</button>)}</div></div>)}{enabled.filter(x=>!Object.values(INDICATORS).flat().includes(x)).length>0&&<div className="indicator-group"><h3>Custom indicators</h3><div className="indicator-grid">{enabled.filter(x=>!Object.values(INDICATORS).flat().includes(x)).map(x=><button className="indicator selected" key={x} onClick={()=>toggle(x)}>✓ {x}</button>)}</div></div>}</section><p className="note">This is an indicator catalogue and selection interface. Indicator calculations and chart overlays must be implemented and validated per market/timeframe before being used as trading signals.</p></>}
        {page==='Market Scanner'&&<section className="panel"><PanelHead title="Volatility market scanner" action="Public market feed"/><div className="table">{MARKETS.map(([id,name])=><div className="table-row" key={id}><div className="market-symbol">{id}</div><div className="file-name"><b>{name}</b><small>{id===market?'Currently selected':'Available market'}</small></div><button className="tiny" onClick={()=>setMarket(id)}>Scan market</button></div>)}</div><p className="note">Scanner currently switches the live tick feed between listed markets. Add multi-market subscriptions and signal logic in the next integration stage.</p></section>}
        {page==='Strategy Builder'&&<section className="panel"><PanelHead title="Strategy workspace" action="Rule configuration"/><label className="field-label">STRATEGY TYPE</label><select className="wide-select" value={strategy} onChange={e=>setStrategy(e.target.value)}><option>Digit Differs</option><option>Digit Over</option><option>Digit Under</option><option>Even / Odd</option><option>Indicator combination</option></select><div className="strategy-card"><b>{strategy}</b><p>Configure analysis rules and test them on historical or virtual tick data before considering live execution.</p><div className="rule-row"><span>Market</span><b>{MARKETS.find(x=>x[0]===market)?.[1]}</b></div><div className="rule-row"><span>Selected indicators</span><b>{enabled.length}</b></div><div className="rule-row"><span>Tick sample</span><b>{digits.length}</b></div><button className="primary" onClick={()=>log(`Strategy analysis requested: ${strategy}`)}>Run paper analysis</button></div></section>}
        {page==='Journal'&&<section className="panel"><PanelHead title="Activity journal" action={`${journal.length} events`}/>{journal.length?<div className="table">{journal.map((x,i)=><div className="table-row" key={i}><div className="time">{x.time}</div><div className="file-name"><b>{x.event}</b><small>{x.result}</small></div></div>)}</div>:<Empty title="No activity yet" text="Bot uploads and paper-analysis actions will appear here."/>}</section>}
        {page==='Settings'&&<><section className="panel"><PanelHead title="Deriv account connection"/><div className="callout"><b>Secure Deriv authorization is not configured yet.</b><p>To enable account login, you must register an OAuth 2.0 application with Deriv and configure its client ID and exact redirect URL. This starter does not request or store your Deriv password.</p><a href="https://developers.deriv.com/docs/intro/oauth/" target="_blank" rel="noreferrer">Read Deriv OAuth setup guide ↗</a></div><div className="setting-row"><span>Deriv App / Client ID</span><input placeholder="Add after registering your Deriv app" disabled/></div><div className="setting-row"><span>Connection status</span><b>Not configured</b></div></section><section className="panel"><PanelHead title="Platform safety"/><p className="note">Real-money trading is disabled in this starter. Before enabling it, implement secure server-side OAuth code exchange, token protection, contract validation, risk limits, and explicit user confirmation.</p></section></>}
        <footer>KEVINNHUB D'CIRCLES <span>Market data connection: {connected?'Connected':'Connecting'} · This build is an initial deployable starter.</span></footer>
      </div>
    </main>
  </div>
}
function Stat({label,value,sub}){return <div className="stat"><label>{label}</label><strong>{value}</strong><small>{sub}</small></div>}
function PanelHead({title,action,onClick}){return <div className="panel-head"><h2>{title}</h2>{action&&(onClick?<button className="text-button" onClick={onClick}>{action} ↗</button>:<span>{action}</span>)}</div>}
function DigitGrid({counts,pct,maxCount,total}){return <div className="digit-grid">{counts.map((n,d)=><div className="digit-card" key={d}><div className="circle" style={{'--fill':`${n/maxCount*100}%`}}><b>{d}</b></div><strong>{pct[d].toFixed(1)}%</strong><small>{n} hits</small></div>)}</div>}
function Empty({title,text}){return <div className="empty"><b>{title}</b><span>{text}</span></div>}

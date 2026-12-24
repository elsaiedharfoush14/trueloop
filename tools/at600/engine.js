/* AquaTrans AT600 calculations (no DOM). Limits and tables from the Panametrics manual BH001C11 Rev. F; page numbers in comments. */
(function(w){
  var RAW=27648, ERR_LOW=3.6, ERR_HIGH=21.6; // S7 4-20 mA card span; error levels p.43
  // Table 2, p.9: [DN from, DN to, MHz, traverses, spacing from, spacing to (mm), fixtures]
  var FIX=[[50,100,2,4,32,250,1],[100,150,2,2,32,250,1],[50,150,2,1,0,250,2],
    [100,300,1,2,50,320,1],[300,600,1,2,320,940,2],[600,1500,1,1,320,Infinity,2],
    [200,300,.5,2,50,320,1],[300,900,.5,2,320,940,2],[900,Infinity,.5,1,320,Infinity,2]];
  var DN=[[21.3,15],[26.7,20],[33.4,25],[42.2,32],[48.3,40],[60.3,50],[73,65],[88.9,80],[114.3,100],[141.3,125],[168.3,150],[219.1,200],[273,250],
    [323.8,300],[355.6,350],[406.4,400],[457,450],[508,500],[610,600],[711,700],[813,800],[914,900],[1016,1000],[1219,1200],[1422,1400],[1524,1500]];
  function dn(od){if(!(od>0))return null;if(od>1600)return Math.round(od/100)*100;var b=DN[0];DN.forEach(function(r){if(Math.abs(r[0]-od)<Math.abs(b[0]-od))b=r;});return b[1];}
  function autoFreq(n){return n<50?4:n<=150?2:n<=1500?1:.5;}
  /* rows that fit the pipe, best first: 2 traverses (recommended, p.8), then 4, then 1; one fixture before two */
  function fixtures(n,mhz){
    var ord={2:0,4:1,1:2};
    return FIX.filter(function(r){return r[2]===mhz&&n>=r[0]&&n<=r[1];}).map(function(r){return {mhz:r[2],trav:r[3],min:r[4],max:r[5],fix:r[6]};})
      .sort(function(a,b){return ord[a.trav]-ord[b.trav]||a.fix-b.fix;});
  }
  /* spacing calculated by the meter -> where the transducers sit (p.12-16) */
  function spacing(row,mm){
    if(!row||!(mm>=0))return null;
    if(mm<row.min||mm>row.max)return 'out';
    if(row.trav===1)return mm<=(row.mhz===2?250:320)?'opp':'oppFar';
    if(row.fix===1)return 'one';
    return mm<=620?'usl1':'lsl1';
  }
  function area(id){return Math.PI*Math.pow(id/1000,2)/4;}
  var toM3h={m3h:1,lmin:.06,ls:3.6};
  function velocity(q,unit,id){return q*toM3h[unit]/3600/area(id);}
  function flowAt(v,unit,id){return v*area(id)*3600/toM3h[unit];}
  function nice(x){if(!(x>0))return null;var p=Math.pow(10,Math.floor(Math.log10(x))),m=x/p,s=[1,1.2,1.5,2,2.5,3,4,5,6,8,10].filter(function(k){return k>=m-1e-9;})[0];return +(s*p).toPrecision(6);}
  function toMa(q,b,f){return 4+16*(q-b)/(f-b);}
  function toRaw(ma){return Math.round((ma-4)/16*RAW);}
  function fromMa(ma,b,f){return b+(ma-4)/16*(f-b);}
  function table(b,f){return [0,25,50,75,100].map(function(p){var ma=4+.16*p;return {pct:p,q:b+(f-b)*p/100,ma:ma,raw:toRaw(ma)};});}
  /* full value that would explain this display + mA pair (base known) */
  function impliedFull(q,ma,b){var fr=(ma-4)/16;return fr>=.05&&ma<=20.5&&q>b?b+(q-b)/fr:null;}
  /* one live comparison: meter display, loop mA, PLC value. Errors in % of span. */
  function live(q,ma,plc,b,f,tol){
    var span=f-b,o={};if(!(span>0))return o;
    if(ma!=null){o.maState=ma<1?'open':ma<=3.75?'errLow':ma>=21?'errHigh':'ok';}
    if(q!=null&&ma!=null&&o.maState==='ok'){o.eOut=(fromMa(ma,b,f)-q)/span*100;o.outOk=Math.abs(o.eOut)<=tol;if(!o.outOk)o.full=impliedFull(q,ma,b);}
    if(ma!=null&&plc!=null&&o.maState==='ok'){o.ePlc=(plc-fromMa(ma,b,f))/span*100;o.plcOk=Math.abs(o.ePlc)<=tol;if(!o.plcOk)o.plcFull=impliedFull(plc,ma,b);}
    if(q!=null&&plc!=null&&ma==null){o.eAll=(plc-q)/span*100;o.allOk=Math.abs(o.eAll)<=tol;}
    return o;
  }
  /* pulse: pulse time = half the period (p.46) */
  function pulse(q,unit,litres,ms){var hz=q*toM3h[unit]*1000/3600/litres;return {hz:hz,max:1000/(2*ms),ok:hz<=1000/(2*ms)};}
  function pulseAdvice(q,unit){var ls=q*toM3h[unit]*1000/3600;return {litres:ls/20,ms:25};} // worked example p.46
  /* sound speed in water, m/s (Medwin 1975, depth term dropped; 0-35 C, 0-45 g/kg) */
  function sos(T,S){return 1449.2+4.6*T-.055*T*T+.00029*T*T*T+(1.34-.01*T)*(S-35);}
  /* diagnostics limits, p.75 */
  function diag(k,v){
    if(k==='sq')return v>=1200?'ok':v<400?'bad':'warn';
    if(k==='ad')return v>=19&&v<=29?'ok':'bad';
    if(k==='snr')return v>=4?'ok':'bad';
    return v>=9&&v<=85?'ok':'bad';
  }
  /* transducer number, Table 5 p.63-64 */
  var XDR={cat:{'0.5':[601,'CAT-0.5'],'1':[602,'CAT-1'],'2':[603,'CAT-2']},crs:{'0.5':[401,'C-RS-0.5'],'1':[402,'C-RS-1'],'2':[403,'C-RS-2']}};
  function xdr(fam,mhz){return (XDR[fam]||{})[String(mhz)]||null;}
  var api={RAW:RAW,ERR_LOW:ERR_LOW,ERR_HIGH:ERR_HIGH,dn:dn,autoFreq:autoFreq,fixtures:fixtures,spacing:spacing,velocity:velocity,flowAt:flowAt,nice:nice,toMa:toMa,toRaw:toRaw,
    fromMa:fromMa,table:table,impliedFull:impliedFull,live:live,pulse:pulse,pulseAdvice:pulseAdvice,sos:sos,diag:diag,xdr:xdr};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else w.AT600=api;
})(typeof window!=='undefined'?window:this);

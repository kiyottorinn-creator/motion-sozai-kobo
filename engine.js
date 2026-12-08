(function(){
  var S=document.getElementById('stage'), W=1920, H=1080, spec=null;
  function cl(v,a,b){return v<a?a:(v>b?b:v)}
  // seg: 区間[a,b]を0〜1に正規化し、三次のイーズアウトをかける。時計は使わない
  function seg(t,a,b){ var u=cl((t-a)/(b-a),0,1); return 1-Math.pow(1-u,3) }
  function segL(t,a,b){ return cl((t-a)/(b-a),0,1) }
  function pop(t,a,b){ var u=cl((t-a)/(b-a),0,1);
    return u<.72 ? 1.12*(1-Math.pow(1-u/.72,3)) : 1.12-0.12*((u-.72)/.28) }
  function el(cls,css,html){var d=document.createElement('div');d.className=cls;
    if(html!==undefined)d.innerHTML=html; Object.assign(d.style,css); S.appendChild(d); return d}
  function px(n){return n+'px'}
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}

  var P={};  // パーツの型。mount で部品を作り、frame(t) で t=0〜1 の見た目を決める

  P['オープナー']=function(d,k){
    var pad=k.v?80:120, bw=k.v?(W-pad*2):Math.round(W*0.70);
    var bh=k.v?300:260, by=k.v?Math.round(H*0.62):Math.round(H*0.60);
    var band=el('band',{left:px(pad),top:px(by),width:px(bw),height:px(bh),
      paddingLeft:px(56),flexDirection:'column',alignItems:'flex-start',justifyContent:'center'});
    el('bar',{},''); band.appendChild(S.lastChild);
    var t1=document.createElement('div'); t1.className='t1';
    t1.style.fontSize=px(k.v?82:76); t1.innerHTML=esc(d['題']||''); band.appendChild(t1);
    var t2=document.createElement('div'); t2.className='t2';
    t2.style.fontSize=px(38); t2.style.marginTop=px(18); t2.innerHTML=esc(d['副']||''); band.appendChild(t2);
    var rule=el('rule',{left:px(pad),top:px(by+bh+26),height:px(10),width:'0px'});
    return function(t){
      var open=seg(t,0,.26), rise=seg(t,.18,.44), out=seg(t,.86,1);
      // 幅を0にすると余白のぶんだけ帯が残る。見せる範囲を切り抜きで動かす
      band.style.clipPath='inset(0 '+((1-open)*100)+'% 0 0)';
      band.style.transform='translateY('+(-out*120)+'px)';
      band.style.opacity=String(1-out);
      t1.style.opacity=String(rise); t1.style.transform='translateY('+((1-rise)*34)+'px)';
      t2.style.opacity=String(seg(t,.3,.56));
      rule.style.width=px(Math.round(bw*seg(t,.3,.62)*(1-out)));
    }
  };

  P['テロップ']=function(d,k){
    var pad=k.v?64:160, bw=W-pad*2, bh=k.v?210:150;
    var by=k.v?Math.round(H*0.76):Math.round(H*0.78);
    var band=el('band',{left:px(pad),top:px(by),width:px(bw),height:px(bh),paddingLeft:px(44)});
    var bar=document.createElement('div'); bar.className='bar'; band.appendChild(bar);
    var t1=document.createElement('div'); t1.className='t1';
    t1.style.fontSize=px(k.v?64:56); t1.style.marginLeft=px(22);
    t1.innerHTML=esc(d['文']||''); band.appendChild(t1);
    return function(t){
      var up=seg(t,0,.22), wipe=segL(t,.14,.5), out=seg(t,.88,1);
      band.style.opacity=String(up*(1-out));
      band.style.transform='translateY('+((1-up)*46+out*46)+'px)';
      t1.style.clipPath='inset(0 '+((1-wipe)*100)+'% 0 0)';
    }
  };

  P['名前']=function(d,k){
    var pad=k.v?64:140, bw=k.v?Math.round(W*0.80):Math.round(W*0.42), bh=200;
    var by=k.v?Math.round(H*0.70):Math.round(H*0.66);
    var band=el('band',{left:px(pad),top:px(by),width:px(bw),height:px(bh),
      paddingLeft:px(52),flexDirection:'column',alignItems:'flex-start',justifyContent:'center'});
    var bar=document.createElement('div'); bar.className='bar'; band.appendChild(bar);
    var t1=document.createElement('div'); t1.className='t1';
    t1.style.fontSize=px(66); t1.innerHTML=esc(d['名']||''); band.appendChild(t1);
    var t2=document.createElement('div'); t2.className='t2';
    t2.style.fontSize=px(32); t2.style.marginTop=px(14); t2.innerHTML=esc(d['肩書']||''); band.appendChild(t2);
    var rule=el('rule',{left:px(pad+52),top:px(by+bh-28),height:px(8),width:'0px'});
    return function(t){
      var slide=seg(t,0,.3), out=seg(t,.84,1);
      band.style.transform='translateX('+((slide-1)*(bw+pad)+out*-(bw+pad))+'px)';
      t1.style.opacity=String(seg(t,.16,.42));
      t2.style.opacity=String(seg(t,.26,.54));
      rule.style.width=px(Math.round((bw-104)*seg(t,.3,.66)));
      rule.style.opacity=String(1-out);
    }
  };

  P['ランキング']=function(d,k){
    var keys=Object.keys(d).filter(function(x){return /^[0-9]+$/.test(x)}).sort();
    var pad=k.v?70:0, bw=k.v?(W-140):Math.round(W*0.44);
    var left=k.v?pad:Math.round(W*0.52), rh=k.v?160:132, gap=22;
    var top=k.v?Math.round(H*0.30):Math.round(H*0.50)-Math.round((keys.length*(rh+gap))/2);
    var head=el('band',{left:px(left),top:px(top-rh-10),width:px(bw),height:px(rh-18),
      paddingLeft:px(36),alignItems:'center'});
    var ht=document.createElement('div'); ht.className='t1'; ht.style.fontSize=px(48);
    ht.innerHTML=esc(d['題']||''); head.appendChild(ht);
    var rows=keys.map(function(key,i){
      var r=el('row',{left:px(left),top:px(top+i*(rh+gap)),width:px(bw),height:px(rh),paddingLeft:px(28)});
      var c=document.createElement('div'); c.className='chip';
      Object.assign(c.style,{position:'relative',width:px(rh-54),height:px(rh-54),fontSize:px(44),flex:'0 0 auto'});
      c.innerHTML=esc(key); r.appendChild(c);
      var tx=document.createElement('div'); tx.className='t1'; tx.style.fontSize=px(52);
      tx.style.marginLeft=px(28); tx.innerHTML=esc(d[key]); r.appendChild(tx);
      return r;
    });
    return function(t){
      var out=seg(t,.9,1);
      head.style.opacity=String(seg(t,0,.16)*(1-out));
      head.style.transform='translateY('+((1-seg(t,0,.16))*-24)+'px)';
      rows.forEach(function(r,i){
        var a=.12+i*.11, u=seg(t,a,a+.26);
        r.style.opacity=String(u*(1-out));
        r.style.transform='translateX('+((1-u)*(k.v?-90:110))+'px)';
      });
    }
  };

  P['くらべる']=function(d,k){
    var cw=k.v?(W-160):520, ch=k.v?360:380, cy=k.v?Math.round(H*0.34):Math.round(H*0.44);
    var lx=k.v?80:Math.round(W*0.5)-cw-70, rx=k.v?80:Math.round(W*0.5)+70;
    var ly=cy, ry=k.v?cy+ch+90:cy;
    function mk(x,y,h,s,tone){
      var c=el('card',{left:px(x),top:px(y),width:px(cw),height:px(ch),padding:px(40)});
      var a=document.createElement('div'); a.className='t2'; a.style.fontSize=px(34);
      a.innerHTML=esc(h); c.appendChild(a);
      var b=document.createElement('div'); b.className='t1'; b.style.fontSize=px(62);
      b.style.marginTop=px(20); b.innerHTML=esc(s); c.appendChild(b);
      if(tone) c.style.borderColor='rgba(255,143,94,.55)';
      return c;
    }
    var L=mk(lx,ly,d['左見出し']||'前',d['左']||'',false);
    var R=mk(rx,ry,d['右見出し']||'後',d['右']||'',true);
    var head=el('band',{left:px(k.v?80:Math.round(W*0.5)-320),top:px(k.v?Math.round(H*0.22):cy-130),
      width:px(k.v?(W-160):640),height:px(96),paddingLeft:px(32),alignItems:'center'});
    var ht=document.createElement('div'); ht.className='t1'; ht.style.fontSize=px(44);
    ht.innerHTML=esc(d['題']||''); head.appendChild(ht);
    var ar=el('chip',{left:px(k.v?Math.round(W*0.5)-60:Math.round(W*0.5)-60),
      top:px(k.v?ly+ch+10:cy+Math.round(ch/2)-60),width:px(120),height:px(120),fontSize:px(56)},'→');
    if(k.v) ar.textContent='↓';
    return function(t){
      var a=seg(t,.08,.4), b=seg(t,.2,.54), c=pop(t,.46,.72), out=seg(t,.9,1);
      head.style.opacity=String(seg(t,0,.2)*(1-out));
      L.style.opacity=String(a*(1-out)); L.style.transform='translateX('+((1-a)*(k.v?-80:-160))+'px)';
      R.style.opacity=String(b*(1-out)); R.style.transform='translateX('+((1-b)*(k.v?80:160))+'px)';
      ar.style.opacity=String(cl(c,0,1)*(1-out)); ar.style.transform='scale('+cl(c,0.01,1.2)+')';
    }
  };

  P['すうじ']=function(d,k){
    var goal=parseFloat(d['数']||'0')||0, unit=d['単位']||'';
    var cx=k.v?90:Math.round(W*0.12), cy=k.v?Math.round(H*0.40):Math.round(H*0.36);
    var head=el('band',{left:px(cx),top:px(cy),width:px(k.v?(W-180):700),height:px(96),
      paddingLeft:px(32),alignItems:'center'});
    var ht=document.createElement('div'); ht.className='t1'; ht.style.fontSize=px(44);
    ht.innerHTML=esc(d['題']||''); head.appendChild(ht);
    var n=el('num',{left:px(cx+8),top:px(cy+130),fontSize:px(k.v?250:300)},'0');
    var u=el('num',{left:px(cx+16),top:px(cy+130),fontSize:px(96),color:'var(--mint)'},esc(unit));
    var rule=el('rule',{left:px(cx+8),top:px(cy+130+(k.v?268:318)),height:px(14),width:'0px'});
    return function(t){
      var cntRaw=segL(t,.1,.68), cnt=1-Math.pow(1-cntRaw,3), out=seg(t,.9,1);
      head.style.opacity=String(seg(t,0,.2)*(1-out));
      var v=goal*cnt, txt=(Math.abs(goal%1)>0?v.toFixed(1):String(Math.round(v)));
      n.textContent=txt;
      n.style.opacity=String(seg(t,.06,.2)*(1-out));
      u.style.opacity=String(seg(t,.62,.8)*(1-out));
      u.style.left=px(cx+8+n.offsetWidth+24);
      u.style.top=px(cy+130+(k.v?150:190));
      rule.style.width=px(Math.round((k.v?(W-200):680)*seg(t,.2,.78)));
      rule.style.opacity=String(1-out);
    }
  };

  P['しめ']=function(d,k){
    var bw=k.v?(W-160):760, bh=180;
    var bx=k.v?80:Math.round(W*0.5)-Math.round(bw/2), by=k.v?Math.round(H*0.72):Math.round(H*0.70);
    var band=el('band',{left:px(bx+200),top:px(by),width:px(bw-200),height:px(bh),
      paddingLeft:px(60),alignItems:'center'});
    var t1=document.createElement('div'); t1.className='t1'; t1.style.fontSize=px(52);
    t1.innerHTML=esc(d['文']||''); band.appendChild(t1);
    var cir=el('circle',{left:px(bx),top:px(by-10),width:px(200),height:px(200),fontSize:px(54)},'登録');
    return function(t){
      var a=seg(t,.12,.4), c=pop(t,0,.34), out=seg(t,.88,1);
      cir.style.transform='scale('+cl(c,0.01,1.2)+')'; cir.style.opacity=String(cl(c,0,1)*(1-out));
      band.style.opacity=String(a*(1-out));
      band.style.transform='translateX('+((1-a)*-60)+'px)';
    }
  };

  window.KOBO={
    types:Object.keys(P),
    mount:function(part,o){
      W=o.w; H=o.h; S.innerHTML='';
      S.style.width=W+'px'; S.style.height=H+'px';
      S.className=(o.theme==='light'?'light':'');
      document.body.className=(o.green?'green':'');
      var f=P[part.type]; if(!f) throw new Error('知らないパーツの型: '+part.type);
      spec=f(part.fields,{v:H>W});
      spec(0); return true;
    },
    frame:function(t){ spec(t); return true }
  };
})();

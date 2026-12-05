/* Tree drawing. p = 0..1 growth, style = oak | pine | cherry */
(function(){
"use strict";
function wrap(s){return '<svg viewBox="0 0 600 270" role="img" aria-label="Today\'s tree">'+s+'</svg>'}
var COL={
  oak:["var(--leaf-deep)","var(--leaf)","var(--leaf-light)"],
  pine:["#1F6B5B","#2A8A74","#3FA58B"],
  cherry:["#E88FB0","#F2A9C3","#F8C8D9"]
};
function treeSVG(p,style,wilt){
  style=style||"oak";
  var cx=300,gy=250,s="",h=10+130*p,tw=3+12*p,top=gy-h,cols=COL[style]||COL.oak;
  if(wilt)cols=["#8A7A55","#9C8B62","#B3A478"];
  s+='<ellipse cx="300" cy="254" rx="'+(60+80*p)+'" ry="9" fill="var(--ground)"/>';
  if(p<0.03){
    s+='<ellipse cx="300" cy="250" rx="20" ry="7" fill="var(--soil)"/><circle cx="300" cy="246" r="5" fill="var(--bark)"/>';
    return wrap(s);
  }
  s+='<path d="M'+(cx-tw)+' '+gy+' Q'+(cx-tw*0.6)+' '+(gy-h*0.5)+' '+(cx-tw*0.5)+' '+top+' L'+(cx+tw*0.5)+' '+top+' Q'+(cx+tw*0.6)+' '+(gy-h*0.5)+' '+(cx+tw)+' '+gy+' Z" fill="var(--bark)"/>';
  if(p<0.12){
    s+='<ellipse cx="'+(cx-10)+'" cy="'+(top+2)+'" rx="11" ry="5" transform="rotate(-25 '+(cx-10)+' '+(top+2)+')" fill="'+cols[1]+'"/>';
    s+='<ellipse cx="'+(cx+10)+'" cy="'+(top+2)+'" rx="11" ry="5" transform="rotate(25 '+(cx+10)+' '+(top+2)+')" fill="'+cols[0]+'"/>';
    return wrap(s);
  }
  var R=14+62*p,n=3+Math.round(6*p),cy=top-R*0.15;
  if(p>=1&&!wilt)s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(R*1.55)+'" fill="var(--gold)" opacity=".13"/>';
  if(style==="pine"){
    var tiers=2+Math.round(4*p);
    for(var t=0;t<tiers;t++){
      var f=t/tiers,w=R*(1.25-f*0.75),yb=gy-h*0.25-t*(h*0.75/tiers),yt=yb-h*0.75/tiers*1.5;
      s+='<path d="M'+(cx-w)+' '+yb+' L'+cx+' '+yt+' L'+(cx+w)+' '+yb+' Z" fill="'+cols[t%3]+'"/>';
    }
  }else{
    if(p>0.35){
      s+='<path d="M'+cx+' '+(gy-h*0.45)+' L'+(cx-R*0.55)+' '+(gy-h*0.8)+'" stroke="var(--bark)" stroke-width="'+(2+4*p)+'" stroke-linecap="round" fill="none"/>';
      s+='<path d="M'+cx+' '+(gy-h*0.55)+' L'+(cx+R*0.55)+' '+(gy-h*0.88)+'" stroke="var(--bark)" stroke-width="'+(2+4*p)+'" stroke-linecap="round" fill="none"/>';
    }
    var O=[[0,0.1],[-0.7,0.35],[0.7,0.35],[-0.45,-0.55],[0.5,-0.5],[0,-0.95],[-1,-0.05],[1,-0.05],[0,0.6]];
    for(var k=0;k<n&&k<O.length;k++){
      var r=R*(0.6+((k*37)%10)/55);
      s+='<circle cx="'+(cx+O[k][0]*R*0.62)+'" cy="'+(cy+O[k][1]*R*0.5)+'" r="'+r+'" fill="'+cols[k%3]+'"/>';
    }
  }
  if(p>0.8&&!wilt){
    var F=[[-0.5,0.1],[0.45,-0.3],[0.1,0.35],[-0.15,-0.6],[0.7,0.2]],fc=style==="cherry"?"#fff":"var(--gold)";
    F.forEach(function(f){s+='<circle cx="'+(cx+f[0]*R)+'" cy="'+(cy+f[1]*R*0.6)+'" r="'+(3+3*p)+'" fill="'+fc+'"/>'});
  }
  return wrap(s);
}
/* st: done | part | none | missed | rest */
function miniTree(st,p,style,color){
  var c=color||"#2E8B57";
  if(style==="cherry")c="#E88FB0";else if(style==="pine")c="#2A8A74";
  if(st==="none")return '<svg viewBox="0 0 28 36" aria-hidden="true"><ellipse cx="14" cy="32" rx="5" ry="2" fill="var(--line)"/></svg>';
  if(st==="rest")return '<svg viewBox="0 0 28 36" aria-hidden="true"><ellipse cx="14" cy="33" rx="7" ry="2" fill="var(--ground)"/><circle cx="14" cy="26" r="6" fill="var(--sky)" stroke="var(--muted)" stroke-dasharray="2 2"/><text x="14" y="29" font-size="8" text-anchor="middle" fill="var(--muted)">z</text></svg>';
  if(st==="missed"){return '<svg viewBox="0 0 28 36" aria-hidden="true"><ellipse cx="14" cy="33" rx="7" ry="2" fill="var(--ground)"/><rect x="13" y="22" width="2" height="11" rx="1" fill="var(--bark)"/><path d="M14 24 L9 19 M14 26 L19 21" stroke="var(--bark)" stroke-width="1.4" stroke-linecap="round"/><circle cx="9" cy="33" r="1.2" fill="#9C8B62"/><circle cx="19" cy="32" r="1.2" fill="#9C8B62"/></svg>'}
  var sc=st==="done"?1:0.35+0.45*p,th=10*sc,rr=9*sc;
  var top=style==="pine"?'<path d="M'+(14-rr)+' '+(33-th)+' L14 '+(33-th-rr*2)+' L'+(14+rr)+' '+(33-th)+' Z" fill="'+c+'"/>'
   :'<circle cx="14" cy="'+(33-th-rr*0.5)+'" r="'+rr+'" fill="'+c+'"/><circle cx="'+(14-rr*0.55)+'" cy="'+(33-th+rr*0.1)+'" r="'+(rr*0.6)+'" fill="'+c+'" opacity=".85"/><circle cx="'+(14+rr*0.55)+'" cy="'+(33-th+rr*0.1)+'" r="'+(rr*0.6)+'" fill="'+c+'" opacity=".85"/>';
  return '<svg viewBox="0 0 28 36" aria-hidden="true"><ellipse cx="14" cy="33" rx="7" ry="2" fill="var(--ground)"/><rect x="12.6" y="'+(33-th)+'" width="2.8" height="'+th+'" rx="1" fill="var(--bark)"/>'+top+'</svg>';
}
window.Tree={treeSVG:treeSVG,miniTree:miniTree};
})();

function drawRoute(container,route){
  const ns='http://www.w3.org/2000/svg';
  const make=(tag,attrs={})=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el};
  const coords=route.geometry.coordinates;
  function project([lng,lat]){
    const sin=Math.sin(Math.max(-85.0511,Math.min(85.0511,lat))*Math.PI/180);
    return [(lng+180)/360*256,(.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*256];
  }
  const points=coords.map(project);
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const [x,y] of points){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}
  const zoom=Math.max(1,Math.min(17,Math.floor(Math.log2(Math.min(720/Math.max(maxX-minX,.00001),280/Math.max(maxY-minY,.00001))))));
  const scale=2**zoom,left=(minX+maxX)*scale/2-400,top=(minY+maxY)*scale/2-180;
  const svg=make('svg',{viewBox:'0 0 800 360',class:'route-map',role:'img','aria-label':'Driving route map'});
  const tiles=2**zoom;
  for(let x=Math.floor(left/256);x<=Math.floor((left+800)/256);x++){
    for(let y=Math.floor(top/256);y<=Math.floor((top+360)/256);y++){
      if(y<0||y>=tiles)continue;
      const wrapped=((x%tiles)+tiles)%tiles;
      svg.append(make('image',{href:`https://tile.openstreetmap.org/${zoom}/${wrapped}/${y}.png`,x:x*256-left,y:y*256-top,width:256,height:256}));
    }
  }
  const screen=points.map(([x,y])=>[x*scale-left,y*scale-top]);
  svg.append(make('polyline',{points:screen.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#fff','stroke-width':9,'stroke-linejoin':'round','stroke-linecap':'round'}));
  svg.append(make('polyline',{points:screen.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#176cbe','stroke-width':5,'stroke-linejoin':'round','stroke-linecap':'round'}));
  for(const [p,color] of [[screen[0],'#186a5c'],[screen.at(-1),'#b74435']])
    svg.append(make('circle',{cx:p[0],cy:p[1],r:8,fill:color,stroke:'white','stroke-width':3}));
  const credit=document.createElement('p');credit.className='map-credit';credit.textContent='Map data © ';
  const link=document.createElement('a');link.href='https://www.openstreetmap.org/copyright';link.target='_blank';link.rel='noreferrer';link.textContent='OpenStreetMap contributors';credit.append(link);
  container.replaceChildren(svg,credit);
}

function createLocationPicker(container,onSelect){
  const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
  const wrap=n=>((n%1)+1)%1;
  function project({lat,lng}){
    const sin=Math.sin(limit(lat,-85.0511,85.0511)*Math.PI/180);
    return {x:wrap((lng+180)/360),y:limit(.5-Math.log((1+sin)/(1-sin))/(4*Math.PI),0,1)};
  }
  function unproject({x,y}){
    return {lng:wrap(x)*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*limit(y,0,1))))*180/Math.PI};
  }
  let center=project({lat:20.59,lng:78.96}),zoom=5,selected=null,drag=null;
  const layer=document.createElement('div'),pin=document.createElement('div'),tiles=new Map();
  layer.className='picker-tiles';pin.className='picker-pin';pin.hidden=true;
  layer.setAttribute('aria-hidden','true');pin.setAttribute('aria-hidden','true');
  container.append(layer,pin);
  function render(){
    const width=container.clientWidth,height=container.clientHeight;
    if(!width||!height)return;
    const count=2**zoom,scale=256*count,left=center.x*scale-width/2,top=center.y*scale-height/2,used=new Set();
    for(let x=Math.floor(left/256);x<=Math.floor((left+width)/256);x++){
      for(let y=Math.floor(top/256);y<=Math.floor((top+height)/256);y++){
        if(y<0||y>=count)continue;
        const key=zoom+'/'+x+'/'+y;used.add(key);
        let tile=tiles.get(key);
        if(!tile){
          tile=document.createElement('img');tile.alt='';tile.draggable=false;
          tile.src='https://tile.openstreetmap.org/'+zoom+'/'+((x%count+count)%count)+'/'+y+'.png';
          tiles.set(key,tile);layer.append(tile);
        }
        tile.style.left=(x*256-left)+'px';tile.style.top=(y*256-top)+'px';
      }
    }
    for(const [key,tile] of tiles)if(!used.has(key)){tile.remove();tiles.delete(key)}
    pin.hidden=!selected;
    if(selected){
      const p=project(selected),dx=p.x-center.x;
      pin.style.left=(width/2+(dx-Math.round(dx))*scale)+'px';
      pin.style.top=(height/2+(p.y-center.y)*scale)+'px';
    }
  }
  function selectAt(x,y){
    const scale=256*2**zoom;
    selected=unproject({x:center.x+(x-container.clientWidth/2)/scale,y:center.y+(y-container.clientHeight/2)/scale});
    render();onSelect(selected);
  }
  container.addEventListener('pointerdown',e=>{
    if(drag||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,center:{...center},moved:false};
    container.setPointerCapture(e.pointerId);
  });
  container.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>5)drag.moved=true;
    if(drag.moved){
      const scale=256*2**zoom;
      center={x:wrap(drag.center.x-dx/scale),y:limit(drag.center.y-dy/scale,0,1)};render();
    }
  });
  container.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved){
      const rect=container.getBoundingClientRect();selectAt(e.clientX-rect.left,e.clientY-rect.top);
    }
    drag=null;
  });
  container.addEventListener('pointercancel',()=>{drag=null});
  function changeZoom(delta){
    if(delta>0&&selected){
      const p=project(selected),dx=p.x-center.x,scale=256*2**zoom;
      if(Math.abs((dx-Math.round(dx))*scale)<container.clientWidth/2&&Math.abs((p.y-center.y)*scale)<container.clientHeight/2)center=p;
    }
    zoom=limit(zoom+delta,2,19);render();
  }
  container.addEventListener('keydown',e=>{
    const directions={ArrowLeft:[-80,0],ArrowRight:[80,0],ArrowUp:[0,-80],ArrowDown:[0,80]};
    if(directions[e.key]){
      e.preventDefault();const [dx,dy]=directions[e.key],scale=256*2**zoom;
      center={x:wrap(center.x+dx/scale),y:limit(center.y+dy/scale,0,1)};render();
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();selectAt(container.clientWidth/2,container.clientHeight/2);
    }else if(e.key==='+'||e.key==='='){e.preventDefault();changeZoom(1)}
    else if(e.key==='-'){e.preventDefault();changeZoom(-1)}
  });
  new ResizeObserver(render).observe(container);
  return {
    refresh:render,zoomIn:()=>changeZoom(1),zoomOut:()=>changeZoom(-1),
    setPoint(point,focus=false){
      selected=point;
      if(point&&focus){center=project(point);zoom=16}
      render();
    }
  };
}

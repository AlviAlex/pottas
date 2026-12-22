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

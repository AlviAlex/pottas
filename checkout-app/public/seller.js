const productList=document.querySelector('#product-list'),productForm=document.querySelector('#product-form');
const orderList=document.querySelector('#orders'),orderMessage=document.querySelector('#order-message');
let products=[],categories=[],editing=null,editingCategory=null,orders=[],signature='';
const categoryForm=document.querySelector('#category-form'),categoryList=document.querySelector('#category-list');
let orderFilter='all';
const panels=[...document.querySelectorAll('.workspace-panel')];
const navigation=[...document.querySelectorAll('[data-panel]')];
function showPanel(){
  const requested=location.hash.slice(1);
  const active=panels.some(p=>p.id===requested)?requested:'orders-panel';
  for(const panel of panels)panel.hidden=panel.id!==active;
  for(const link of navigation){
    if(link.dataset.panel===active)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange',showPanel);
showPanel();
document.querySelector('#order-filters').addEventListener('click',e=>{
  const button=e.target.closest('[data-status]');if(!button)return;
  orderFilter=button.dataset.status;
  updateOrderFilters();drawOrders();
});
function updateOrderFilters(){
  for(const button of document.querySelectorAll('[data-status]')){
    button.setAttribute('aria-pressed',String(button.dataset.status===orderFilter));
  }
}
updateOrderFilters();
document.querySelector('#product-search').addEventListener('input',drawProducts);
document.querySelector('#product-category-filter').addEventListener('change',drawProducts);
function togglePacketSize(){
  const enabled=productForm.elements.usePacketSize.checked;
  document.querySelector('#packet-size-field').hidden=!enabled;
  productForm.elements.packetSize.disabled=!enabled;
  productForm.elements.packetSize.required=enabled;
}
productForm.elements.usePacketSize.onchange=togglePacketSize;
const routes=new Map();
const money=n=>'₹'+Number(n).toFixed(2);
function el(tag,text,cls){
  const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;
}
async function api(url,method='GET',data){
  const r=await fetch(url,{method,headers:data?{'Content-Type':'application/json'}:undefined,body:data?JSON.stringify(data):undefined});
  const value=await r.json();if(!r.ok)throw new Error(value.error||'Request failed.');return value;
}
function edit(p){
  editing=p?.id||null;productForm.hidden=false;
  productForm.elements.name.value=p?.name||'';
  productForm.elements.nameMl.value=p?.nameMl||'';
  productForm.elements.categoryId.value=p?.categoryId||'';
  productForm.elements.packetSize.value=p?.packetSize??'';
  productForm.elements.usePacketSize.checked=p?.packetSize!=null;togglePacketSize();
  productForm.elements.rate.value=p?.rate??'';productForm.elements.available.checked=p?.available??true;
  productForm.elements.name.focus();
}
function categoryOptions(){
  const select=productForm.elements.categoryId,previous=select.value;
  select.replaceChildren(new Option('—',''));
  for(const c of categories)select.append(new Option(window.checkoutCategoryName(c),c.id));
  select.value=previous;
  const filter=document.querySelector('#product-category-filter'),selected=filter.value;
  filter.replaceChildren(new Option(window.checkoutT('All categories'),''));
  for(const c of categories)filter.append(new Option(window.checkoutCategoryName(c),c.id));
  filter.value=categories.some(c=>c.id===selected)?selected:'';
}
function editCategory(c){
  editingCategory=c?.id||null;categoryForm.hidden=false;
  categoryForm.elements.name.value=c?.name||'';categoryForm.elements.nameMl.value=c?.nameMl||'';
  categoryForm.elements.image.value=c?.image||'';
  categoryForm.elements.name.focus();
}
function drawCategories(){
  categoryList.replaceChildren();categoryOptions();
  drawProducts();
  if(!categories.length)categoryList.append(el('p','No categories added yet.','hint'));
  for(const c of categories){
    const row=el('div',undefined,'seller-product');row.append(el('strong',window.checkoutCategoryName(c)));
    if(c.image){const img=el('img');img.src=c.image;img.alt='';img.className='category-preview';row.append(img)}
    const actions=el('div',undefined,'actions'),change=el('button','Edit','secondary'),remove=el('button','Remove','secondary');
    change.onclick=()=>editCategory(c);
    remove.onclick=async()=>{
      if(!confirm(window.checkoutT('Remove this category?')))return;
      try{categories=await api('/seller/categories','PUT',categories.filter(v=>v.id!==c.id));drawCategories()}
      catch(e){document.querySelector('#category-message').textContent=e.message}
    };
    actions.append(change,remove);row.append(actions);categoryList.append(row);
  }
}
document.querySelector('#new-category').onclick=()=>editCategory(null);
document.querySelector('#cancel-category').onclick=()=>{categoryForm.hidden=true;editingCategory=null};
categoryForm.onsubmit=async e=>{
  e.preventDefault();const f=categoryForm.elements;
  const item={id:editingCategory||crypto.randomUUID(),name:f.name.value.trim(),nameMl:f.nameMl.value.trim(),image:f.image.value.trim()};
  const next=editingCategory?categories.map(c=>c.id===editingCategory?item:c):[...categories,item];
  try{categories=await api('/seller/categories','PUT',next);categoryForm.hidden=true;drawCategories();document.querySelector('#category-message').textContent='Category saved.'}
  catch(err){document.querySelector('#category-message').textContent=err.message}
};
async function loadCategories(){
  try{categories=await api('/categories');drawCategories()}catch(e){document.querySelector('#category-message').textContent=e.message}
}
function drawProducts(){
  productList.replaceChildren();
  if(!products.length)productList.append(el('p','No products added yet.','hint'));
  const query=document.querySelector('#product-search').value.trim().toLowerCase();
  const categoryFilter=document.querySelector('#product-category-filter').value;
  const visible=products.filter(p=>(!categoryFilter||p.categoryId===categoryFilter)&&[p.name,p.nameMl,categories.find(c=>c.id===p.categoryId)?.name].some(v=>v?.toLowerCase().includes(query)));
  if(products.length&&!visible.length)productList.append(el('p','No matching products.','hint'));
  for(const p of visible){
    const row=el('div',undefined,'seller-product');row.append(el('strong',window.checkoutProductName(p)),el('p',money(p.rate)+' · '+(p.available?'Available':'Unavailable'),'hint'));
    if(p.packetSize)row.append(el('p',window.checkoutPacketLabel(p.packetSize),'hint'));
    const category=categories.find(c=>c.id===p.categoryId);if(category)row.append(el('p',window.checkoutCategoryName(category),'hint'));
    const actions=el('div',undefined,'actions');const change=el('button','Edit','secondary');change.onclick=()=>edit(p);
    const availability=el('button',p.available?'Set unavailable':'Set available','secondary');
    availability.onclick=async()=>{
      availability.disabled=true;
      try{
        products=await api('/seller/products','PUT',products.map(item=>item.id===p.id?{...item,available:!item.available}:item));
        drawProducts();
      }catch(e){document.querySelector('#product-message').textContent=e.message;availability.disabled=false}
    };
    const remove=el('button','Remove','secondary');remove.onclick=async()=>{
      if(!confirm(window.checkoutT('Remove this product?')))return;
      try{products=await api('/seller/products','PUT',products.filter(v=>v.id!==p.id));drawProducts()}
      catch(e){document.querySelector('#product-message').textContent=e.message}
    };
    actions.append(availability,change,remove);row.append(actions);productList.append(row);
  }
}
async function loadProducts(){
  try{products=await api('/products');drawProducts()}catch(e){document.querySelector('#product-message').textContent=e.message}
}
document.querySelector('#new-product').onclick=()=>edit(null);
document.querySelector('#cancel-product').onclick=()=>{productForm.hidden=true;editing=null};
productForm.onsubmit=async e=>{
  e.preventDefault();const f=productForm.elements;
  const item={...(products.find(p=>p.id===editing)||{}),id:editing||crypto.randomUUID(),name:f.name.value.trim(),nameMl:f.nameMl.value.trim(),categoryId:f.categoryId.value,packetSize:f.usePacketSize.checked?Number(f.packetSize.value):null,rate:Number(f.rate.value),available:f.available.checked};
  const next=editing?products.map(p=>p.id===editing?item:p):[...products,item];
  try{products=await api('/seller/products','PUT',next);productForm.hidden=true;drawProducts();document.querySelector('#product-message').textContent='Product saved.'}
  catch(err){document.querySelector('#product-message').textContent=err.message}
};
function position(){
  return new Promise((resolve,reject)=>{
    if(!navigator.geolocation)return reject(new Error('Location is unavailable.'));
    navigator.geolocation.getCurrentPosition(p=>resolve({lat:p.coords.latitude,lng:p.coords.longitude}),()=>reject(new Error('Could not get seller location. Check browser permission.')),{timeout:15000,maximumAge:0});
  });
}
async function routeFor(order,panel){
  if(!order.location)return;
  panel.replaceChildren(el('p','Requesting seller location…','hint'));
  try{
    const origin=await position(),dest=order.location;
    panel.replaceChildren(el('p','Comparing routes…','hint'));
    const url=`https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${dest.lng},${dest.lat}?alternatives=true&overview=full&geometries=geojson&steps=true`;
    const response=await fetch(url);const result=await response.json();
    if(!response.ok||!result.routes?.length)throw new Error('No driving route was returned.');
    const route=result.routes.reduce((a,b)=>a.distance<=b.distance?a:b);
    routes.set(order.id,route);showRoute(panel,route);
  }catch(e){panel.replaceChildren(el('p',e.message||'Routing failed.','hint'))}
}
function showRoute(panel,route){
  panel.replaceChildren(el('p',(route.distance/1000).toFixed(2)+' km · '+Math.ceil(route.duration/60)+' min','quote-total'));
  const map=el('div');panel.append(map);drawRoute(map,route);
  const details=el('details');details.append(el('summary','Driving directions'));
  const list=el('ol');
  for(const step of route.legs.flatMap(l=>l.steps)){
    const m=step.maneuver;list.append(el('li',[m.type,m.modifier,step.name?'onto '+step.name:''].filter(Boolean).join(' ')+' · '+Math.round(step.distance)+' m'));
  }
  details.append(list);panel.append(details,el('p','Shortest of the routes returned by the routing service.','hint'));
}
function renderOrder(o){
  const card=el('article',undefined,'order');
  card.append(el('h3','Order '+o.id.slice(0,8)),el('p',o.status.toUpperCase(),'hint'));
  card.append(el('p',new Date(o.createdAt).toLocaleString(),'hint'),el('p',o.contact.name+' · '+[o.contact.email,o.contact.phone].filter(Boolean).join(' · ')));
  const a=o.address;card.append(el('p',[a.line1,a.line2,a.city,a.postalCode].filter(Boolean).join(', ')));
  if(a.landmark)card.append(el('p','Landmark: '+a.landmark));
  if(a.instructions)card.append(el('p','Instructions: '+a.instructions));
  for(const item of o.items)card.append(el('p',window.checkoutProductName(item)+' · '+window.checkoutPacketQuantity(item.quantity)+(item.packetSize?' · '+window.checkoutPacketLabel(item.packetSize):'')+(item.rate==null?'':' · '+money(item.rate*item.quantity))));
  if(o.total!=null)card.append(el('strong','Total '+money(o.total)));
  if(o.paymentMethod==='cash_on_delivery')card.append(el('p','Cash on delivery','hint'));
  const actions=el('div',undefined,'map-actions'),panel=el('div');
  if(o.location){
    const route=el('button','Compare driving routes','secondary');route.onclick=()=>routeFor(o,panel);actions.append(route);
    card.append(el('p','Calculating a route shares both coordinates with the routing service. The map uses OpenStreetMap tiles.','hint'));
  }else{
    card.append(el('p','No device location shared. Route comparison requires coordinates.','hint'));
    const link=el('a','Open address directions','button');
    link.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent([a.line1,a.line2,a.city,a.postalCode].filter(Boolean).join(', '))+'&travelmode=driving';
    link.target='_blank';link.rel='noreferrer';actions.append(link);
  }
  if(o.status==='new'){
    const accept=el('button','Mark accepted');accept.onclick=async()=>{
      try{await api('/seller/orders/'+o.id+'/accept','POST',{});await refreshOrders()}catch(e){orderMessage.textContent=e.message}
    };actions.append(accept);
  }
  if(o.status==='accepted'){
    const delivered=el('button','Mark delivered');
    delivered.onclick=async()=>{
      delivered.disabled=true;
      try{await api('/seller/orders/'+o.id+'/deliver','POST',{});await refreshOrders()}
      catch(e){orderMessage.textContent=e.message;delivered.disabled=false}
    };actions.append(delivered);
  }
  if(o.status==='delivered'){
    const remove=el('button','Delete order','secondary');
    remove.onclick=async()=>{
      if(!confirm(window.checkoutT('Permanently delete this delivered order?')))return;
      remove.disabled=true;
      try{await api('/seller/orders/'+o.id,'DELETE');await refreshOrders();orderMessage.textContent='Order deleted.'}
      catch(e){orderMessage.textContent=e.message;remove.disabled=false}
    };actions.append(remove);
  }
  card.append(actions,panel);if(routes.has(o.id))showRoute(panel,routes.get(o.id));return card;
}
async function refreshOrders(){
  try{
    const data=await api('/seller/orders');
    document.querySelector('#new-count').textContent=data.filter(o=>o.status==='new'||o.status==='requested').length+' new';
    const next=JSON.stringify(data);if(next===signature)return;
    const had=orders.length;orders=data;signature=next;drawOrders();
    if(data.length>had&&had>0)orderMessage.textContent='New order received.';
  }catch(e){orderMessage.textContent=e.message}
}
function drawOrders(){
  orderList.replaceChildren();
  const visible=orders.filter(o=>orderFilter==='all'||o.status===orderFilter);
  if(!visible.length)orderList.append(el('p',orders.length?'No orders match this filter.':'No orders yet.','hint'));
  for(const order of visible)orderList.append(renderOrder(order));
}
loadCategories();loadProducts();refreshOrders();
setInterval(()=>{if(!document.hidden)refreshOrders()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshOrders()});
window.addEventListener('checkout-language-change',()=>{drawCategories();drawProducts();signature='';refreshOrders()});

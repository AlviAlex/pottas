const grid=document.querySelector('#products');
let products=[],categories=[],selectedCategory='',cart={};
try{cart=JSON.parse(localStorage.getItem('shop-selection')||'{}')}catch{}
const money=n=>'₹'+n.toFixed(2);
function save(){localStorage.setItem('shop-selection',JSON.stringify(cart));summary()}
function summary(){
  let count=0,total=0;
  for(const p of products){const q=cart[p.id]||0;count+=q;total+=Math.round(p.rate*100)*q/100}
  document.querySelector('#cart-count').textContent=count;
  document.querySelector('#shop-total').textContent=money(total);
  const hint=document.querySelector('#cart-hint');
  hint.textContent=count?count+' item'+(count===1?'':'s')+' selected':'Select an item to begin checkout.';
}
function render(){
  grid.replaceChildren();
  const filters=document.querySelector('#category-filters');filters.replaceChildren();
  if(categories.length){
    for(const c of [{id:'',name:'All categories'},...categories]){
      const button=document.createElement('button');button.type='button';
      button.className=selectedCategory===c.id?'':'secondary';
      button.textContent=c.id?window.checkoutCategoryName(c):'All categories';
      button.onclick=()=>{selectedCategory=c.id;render()};filters.append(button);
    }
  }
  if(!products.length){const p=document.createElement('p');p.className='empty';p.textContent='The shop is empty. Add an available product in the seller workspace to enable quantity selection.';grid.append(p)}
  for(const p of products){
    if(selectedCategory&&p.categoryId!==selectedCategory)continue;
    const card=document.createElement('article');card.className='product';
    const category=categories.find(c=>c.id===p.categoryId);
    if(category?.image){const img=document.createElement('img');img.src=category.image;img.alt='';img.loading='lazy';card.append(img)}
    const title=document.createElement('h2');title.dataset.noTranslate='';title.textContent=window.checkoutProductName(p);card.append(title);
    const rate=document.createElement('strong');rate.textContent=money(p.rate);card.append(rate);
    const unit=document.createElement('p');unit.className='hint';unit.textContent='Per packet';card.append(unit);
    if(p.packetSize){const size=document.createElement('p');size.className='hint';size.textContent=window.checkoutPacketLabel(p.packetSize);card.append(size)}
    const status=document.createElement('p');status.className='muted';status.textContent=p.available?'Available':'Unavailable';card.append(status);
    const controls=document.createElement('div');controls.className='quantity';
    const minus=document.createElement('button');minus.textContent='−';minus.type='button';minus.setAttribute('aria-label','Remove one '+p.name);
    const count=document.createElement('span');count.textContent=cart[p.id]||0;
    const plus=document.createElement('button');plus.textContent='+';plus.type='button';plus.setAttribute('aria-label','Add one '+p.name);
    function update(q){if(q>0)cart[p.id]=q;else delete cart[p.id];count.textContent=q;minus.disabled=!q;plus.disabled=!p.available||q>=999;save()}
    minus.disabled=!cart[p.id];plus.disabled=!p.available||(cart[p.id]||0)>=999;
    minus.onclick=()=>update(Math.max(0,(cart[p.id]||0)-1));plus.onclick=()=>update((cart[p.id]||0)+1);
    controls.append(minus,count,plus);card.append(controls);grid.append(card);
  }
  summary();
}
async function load(){
  try{const [r,c]=await Promise.all([fetch('/products'),fetch('/categories')]);if(!r.ok||!c.ok)throw new Error();products=await r.json();categories=await c.json();
    for(const id of Object.keys(cart)){const p=products.find(v=>v.id===id);if(!p||!p.available)delete cart[id]}
    save();render();document.querySelector('#shop-error').textContent='';
  }catch{document.querySelector('#shop-error').textContent='Could not load items. Please refresh.'}
}
load();
window.addEventListener('checkout-language-change',render);

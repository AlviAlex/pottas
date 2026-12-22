const form=document.querySelector('#checkout'),error=document.querySelector('#error');
let cart={},products=[],locationPoint=null,total=0,valid=false;
try{cart=JSON.parse(localStorage.getItem('shop-selection')||'{}')}catch{}
const addressFields=['name','email','phone','line1','line2','city','postalCode','landmark','instructions'];
try{
  const draft=JSON.parse(sessionStorage.getItem('checkout-address-draft')||'{}');
  for(const key of addressFields)if(typeof draft[key]==='string')form.elements[key].value=draft[key];
  if(draft.location&&Number.isFinite(draft.location.lat)&&Math.abs(draft.location.lat)<=90&&Number.isFinite(draft.location.lng)&&Math.abs(draft.location.lng)<=180)
    locationPoint=draft.location;
}catch{}
const locationStatus=document.querySelector('#location-status'),pickerPanel=document.querySelector('#location-picker');
const chooseLocation=document.querySelector('#choose-location'),confirmLocation=document.querySelector('#confirm-location');
const clearLocation=document.querySelector('#clear-location');
let pendingLocation=null;
const picker=createLocationPicker(document.querySelector('#picker-map'),point=>{
  pendingLocation=point;confirmLocation.disabled=false;
});
function closePicker(){
  pickerPanel.hidden=true;chooseLocation.setAttribute('aria-expanded','false');
}
function showLocationStatus(message){
  locationStatus.textContent=message;clearLocation.hidden=!locationPoint;
}
if(locationPoint)showLocationStatus('Selected location will be shared on submission.');
chooseLocation.onclick=()=>{
  if(!pickerPanel.hidden){closePicker();return}
  pendingLocation=locationPoint;confirmLocation.disabled=!pendingLocation;
  pickerPanel.hidden=false;chooseLocation.setAttribute('aria-expanded','true');
  picker.setPoint(locationPoint,Boolean(locationPoint));picker.refresh();
};
document.querySelector('#map-zoom-in').onclick=picker.zoomIn;
document.querySelector('#map-zoom-out').onclick=picker.zoomOut;
document.querySelector('#cancel-location').onclick=closePicker;
confirmLocation.onclick=()=>{
  if(!pendingLocation)return;
  locationPoint=pendingLocation;closePicker();
  showLocationStatus('Map location added. It will be shared with the seller on submission.');
};
clearLocation.onclick=()=>{
  locationPoint=null;pendingLocation=null;picker.setPoint(null);closePicker();
  showLocationStatus('Location cleared.');
};
const money=n=>'₹'+n.toFixed(2);
function indianPhone(value){
  let digits=value.trim().replace(/[\s().-]/g,'');
  if(digits.startsWith('+91'))digits=digits.slice(3);
  else if(digits.startsWith('0091')&&digits.length===14)digits=digits.slice(4);
  else if(digits.startsWith('91')&&digits.length===12)digits=digits.slice(2);
  else if(digits.startsWith('0')&&digits.length===11)digits=digits.slice(1);
  return /^[1-9]\d{9}$/.test(digits)?digits:null;
}
async function load(){
  try{
    const r=await fetch('/products');if(!r.ok)throw new Error();products=await r.json();
    const summary=document.querySelector('#summary-items');summary.replaceChildren();total=0;
    valid=Object.keys(cart).length>0;
    for(const [id,q] of Object.entries(cart)){
      const p=products.find(p=>p.id===id);
      if(!p||!p.available||!Number.isInteger(q)||q<1||q>999){valid=false;continue}
      const amount=Math.round(p.rate*100)*q/100;total+=amount;
      const row=document.createElement('div');row.className='summary-line';row.textContent=window.checkoutProductName(p)+' · '+window.checkoutPacketQuantity(q)+' · '+money(amount);summary.append(row);
    }
    total=Math.round(total*100)/100;
    document.querySelector('#total').textContent=money(total);
    document.querySelector('#submit').disabled=!valid;
    if(!valid){
      error.textContent='You can enter and save your address now. Select an available product before placing an order.';
      document.querySelector('#save-address').hidden=false;
    }
  }catch{valid=false;document.querySelector('#submit').disabled=true;error.textContent='Could not load your selection. You can still save your address.';
    document.querySelector('#save-address').hidden=false}
}
document.querySelector('#locate').onclick=()=>{
  const status=document.querySelector('#location-status');
  if(!navigator.geolocation){status.textContent='Location is unavailable.';return}
  status.textContent='Requesting permission…';
  navigator.geolocation.getCurrentPosition(p=>{
    locationPoint={lat:p.coords.latitude,lng:p.coords.longitude};picker.setPoint(locationPoint,true);closePicker();
    showLocationStatus('Device location added. It will be shared with the seller on submission.');
  },()=>{showLocationStatus('Location unavailable. You can continue with the address.')},{timeout:15000,maximumAge:0});
};
document.querySelector('#save-address').onclick=()=>{
  const fields=Object.fromEntries(addressFields.map(key=>[key,form.elements[key].value]));
  try{sessionStorage.setItem('checkout-address-draft',JSON.stringify({...fields,location:locationPoint}));location.href='/'}
  catch{document.querySelector('#draft-status').textContent='Could not save the address in this browser.'}
};
form.onsubmit=async e=>{
  e.preventDefault();error.textContent='';if(!valid)return;
  const f=new FormData(form),get=k=>String(f.get(k)||'').trim();
  if(!get('name')||!get('phone')){error.textContent='Enter your name and phone number.';return}
  const phone=indianPhone(get('phone'));
  if(!phone){error.textContent='Enter a valid 10-digit Indian phone number.';form.elements.phone.focus();return}
  const button=document.querySelector('#submit');button.disabled=true;
  try{
    const r=await fetch('/shop-orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      items:Object.entries(cart).map(([id,quantity])=>({id,quantity})),expectedTotal:total,location:locationPoint,
      contact:{name:get('name'),email:get('email'),phone:'+91'+phone},
      address:Object.fromEntries(['line1','line2','city','postalCode','landmark','instructions'].map(k=>[k,get(k)]))
    })});
    const result=await r.json();if(!r.ok)throw new Error(result.error||'Could not place order.');
    localStorage.removeItem('shop-selection');sessionStorage.removeItem('checkout-address-draft');form.hidden=true;document.querySelector('.intro').hidden=true;
    document.querySelector('#reference').textContent=result.id;document.querySelector('#confirmation').hidden=false;
  }catch(e){error.textContent=e.message}finally{button.disabled=!valid}
};
load();
window.addEventListener('checkout-language-change',load);

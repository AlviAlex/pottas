(()=>{
  const words={
    'Shop':'ഷോപ്പ്','Checkout':'ചെക്ക്ഔട്ട്','Back to shop':'ഷോപ്പിലേക്ക് മടങ്ങുക',
    'Choose items and quantities.':'ഇനങ്ങളും എണ്ണവും തിരഞ്ഞെടുക്കുക.',
    'Managing products?':'ഉൽപ്പന്നങ്ങൾ കൈകാര്യം ചെയ്യണോ?','Open seller workspace':'വിൽപ്പനക്കാരുടെ പേജ് തുറക്കുക',
    'Selected total':'തിരഞ്ഞെടുത്തവയുടെ ആകെ തുക','Select an item to begin checkout.':'ചെക്ക്ഔട്ട് തുടങ്ങാൻ ഒരു ഇനം തിരഞ്ഞെടുക്കുക.',
    'Continue to checkout':'ചെക്ക്ഔട്ടിലേക്ക് തുടരുക','Available':'ലഭ്യമാണ്','Unavailable':'ലഭ്യമല്ല',
    'The shop is empty. Add an available product in the seller workspace to enable quantity selection.':'ഷോപ്പിൽ ഉൽപ്പന്നങ്ങളില്ല. എണ്ണം തിരഞ്ഞെടുക്കാൻ വിൽപ്പനക്കാരുടെ പേജിൽ ഉൽപ്പന്നം ചേർക്കുക.',
    'Could not load items. Please refresh.':'ഇനങ്ങൾ ലഭിച്ചില്ല. പേജ് പുതുക്കുക.',
    'Contact':'ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ','Full name':'പൂർണ്ണ പേര്','Phone':'ഫോൺ','Email':'ഇമെയിൽ',
    'Enter a phone number or email.':'ഫോൺ നമ്പറോ ഇമെയിലോ നൽകുക.',
    'Enter your name and phone number.':'നിങ്ങളുടെ പേരും ഫോൺ നമ്പറും നൽകുക.',
    'Enter a 10-digit Indian phone number.':'10 അക്ക ഇന്ത്യൻ ഫോൺ നമ്പർ നൽകുക.',
    'Enter a valid 10-digit Indian phone number.':'സാധുവായ 10 അക്ക ഇന്ത്യൻ ഫോൺ നമ്പർ നൽകുക.',
    'Delivery address':'വിലാസം','Building number and street':'കെട്ടിട നമ്പറും തെരുവും',
    'Address line 2':'വിലാസത്തിന്റെ രണ്ടാം വരി','Optional':'ഐച്ഛികം','City / town':'നഗരം / പട്ടണം',
    'State / region':'സംസ്ഥാനം / പ്രദേശം','Postal code':'പിൻ കോഡ്','Country':'രാജ്യം',
    'Landmark':'അടുത്തുള്ള അടയാളം','Further instructions':'കൂടുതൽ നിർദ്ദേശങ്ങൾ',
    'Use my device location':'എന്റെ ഉപകരണത്തിന്റെ സ്ഥാനം ഉപയോഗിക്കുക',
    'Choose on map':'മാപ്പിൽ തിരഞ്ഞെടുക്കുക','Clear location':'സ്ഥാനം മായ്ക്കുക','Use selected location':'തിരഞ്ഞെടുത്ത സ്ഥാനം ഉപയോഗിക്കുക',
    'Drag the map to move around, then tap your delivery location. Map tiles are loaded from OpenStreetMap.':'മാപ്പ് വലിച്ച് നീക്കുക, തുടർന്ന് ഡെലിവറി സ്ഥാനം ടാപ്പ് ചെയ്യുക. മാപ്പ് OpenStreetMap ൽ നിന്ന് ലഭിക്കുന്നു.',
    'Your selected coordinates are shared with the seller when you submit. Address entry is still required.':'സമർപ്പിക്കുമ്പോൾ തിരഞ്ഞെടുത്ത സ്ഥാനം വിൽപ്പനക്കാരനുമായി പങ്കിടും. വിലാസവും നൽകണം.',
    'Selected location will be shared on submission.':'സമർപ്പിക്കുമ്പോൾ തിരഞ്ഞെടുത്ത സ്ഥാനം പങ്കിടും.',
    'Map location added. It will be shared with the seller on submission.':'മാപ്പിലെ സ്ഥാനം ചേർത്തു. സമർപ്പിക്കുമ്പോൾ വിൽപ്പനക്കാരനുമായി പങ്കിടും.',
    'Location cleared.':'സ്ഥാനം മായ്ച്ചു.',
    'If you choose this, your coordinates are shared with the seller when you submit. Address entry is still required.':'ഇത് തിരഞ്ഞെടുക്കുമ്പോൾ സമർപ്പിക്കുന്ന സമയത്ത് നിങ്ങളുടെ സ്ഥാനം വിൽപ്പനക്കാരനുമായി പങ്കിടും. വിലാസവും നൽകണം.',
    'Location is unavailable.':'സ്ഥാനം ലഭ്യമല്ല.','Requesting permission…':'അനുമതി തേടുന്നു…',
    'Device location added. It will be shared with the seller on submission.':'ഉപകരണത്തിന്റെ സ്ഥാനം ചേർത്തു. സമർപ്പിക്കുമ്പോൾ വിൽപ്പനക്കാരനുമായി പങ്കിടും.',
    'Location unavailable. You can continue with the address.':'സ്ഥാനം ലഭ്യമല്ല. വിലാസം നൽകി തുടരാം.',
    'Order summary':'ഓർഡർ സംഗ്രഹം','Total':'ആകെ','Place order':'ഓർഡർ നൽകുക','Return to shop':'ഷോപ്പിലേക്ക് മടങ്ങുക',
    'Order received':'ഓർഡർ ലഭിച്ചു','Reference':'റഫറൻസ്','Your selection is empty or unavailable. Return to the shop to update it.':'തിരഞ്ഞെടുത്ത ഇനങ്ങളില്ല അല്ലെങ്കിൽ ലഭ്യമല്ല. ഷോപ്പിലേക്ക് മടങ്ങി തിരുത്തുക.',
    'Cash on delivery':'ഡെലിവറി സമയത്ത് പണം നൽകുക',
    'You can enter and save your address now. Select an available product before placing an order.':'ഇപ്പോൾ വിലാസം നൽകിയും സൂക്ഷിച്ചും വയ്ക്കാം. ഓർഡർ നൽകുന്നതിന് മുമ്പ് ലഭ്യമായ ഉൽപ്പന്നം തിരഞ്ഞെടുക്കുക.',
    'Save address and return to shop':'വിലാസം സൂക്ഷിച്ച് ഷോപ്പിലേക്ക് മടങ്ങുക','Could not save the address in this browser.':'ഈ ബ്രൗസറിൽ വിലാസം സൂക്ഷിക്കാനായില്ല.',
    'Could not load your selection. You can still save your address.':'തിരഞ്ഞെടുത്ത ഇനങ്ങൾ ലഭിച്ചില്ല. വിലാസം സൂക്ഷിക്കാം.',
    'Enter a phone number or email.':'ഫോൺ നമ്പറോ ഇമെയിലോ നൽകുക.',
    'Seller workspace':'വിൽപ്പനക്കാരുടെ പേജ്','Customer shop':'ഉപഭോക്തൃ ഷോപ്പ്','Manage items and incoming orders.':'ഉൽപ്പന്നങ്ങളും പുതിയ ഓർഡറുകളും കൈകാര്യം ചെയ്യുക.',
    'All orders':'എല്ലാ ഓർഡറുകളും','Search products':'ഉൽപ്പന്നങ്ങൾ തിരയുക','Filter by category':'വിഭാഗം അനുസരിച്ച് തിരിക്കുക',
    'Set unavailable':'ലഭ്യമല്ലെന്ന് അടയാളപ്പെടുത്തുക','Set available':'ലഭ്യമെന്ന് അടയാളപ്പെടുത്തുക',
    'No matching products.':'പൊരുത്തപ്പെടുന്ന ഉൽപ്പന്നങ്ങളില്ല.','No orders match this filter.':'ഈ വിഭാഗത്തിൽ ഓർഡറുകളില്ല.',
    'Products':'ഉൽപ്പന്നങ്ങൾ','Add product':'ഉൽപ്പന്നം ചേർക്കുക','Product name':'ഉൽപ്പന്നത്തിന്റെ പേര്',
    'Malayalam product name':'ഉൽപ്പന്നത്തിന്റെ മലയാളം പേര്',
    'Categories':'വിഭാഗങ്ങൾ','Add category':'വിഭാഗം ചേർക്കുക','Category name':'വിഭാഗത്തിന്റെ പേര്',
    'Malayalam category name':'വിഭാഗത്തിന്റെ മലയാളം പേര്','Save category':'വിഭാഗം സൂക്ഷിക്കുക',
    'Category image URL':'വിഭാഗത്തിന്റെ ചിത്ര URL',
    'Category':'വിഭാഗം','Items per packet':'ഒരു പാക്കറ്റിലെ ഇനങ്ങളുടെ എണ്ണം','Rate per packet (₹)':'ഒരു പാക്കറ്റിന്റെ വില (₹)',
    'Specify items per packet':'ഒരു പാക്കറ്റിലെ ഇനങ്ങളുടെ എണ്ണം നൽകുക',
    'All categories':'എല്ലാ വിഭാഗങ്ങളും','No categories added yet.':'വിഭാഗങ്ങളൊന്നും ചേർത്തിട്ടില്ല.',
    'Category saved.':'വിഭാഗം സൂക്ഷിച്ചു.','Remove this category?':'ഈ വിഭാഗം നീക്കണോ?',
    'Move products out of this category before removing it.':'ഈ വിഭാഗം നീക്കുന്നതിന് മുമ്പ് ഉൽപ്പന്നങ്ങൾ മറ്റൊരു വിഭാഗത്തിലേക്ക് മാറ്റുക.',
    'Choose an existing category.':'നിലവിലുള്ള ഒരു വിഭാഗം തിരഞ്ഞെടുക്കുക.',
    'Per packet':'ഒരു പാക്കറ്റിന്',
    'Image URL':'ചിത്രത്തിന്റെ URL','Rate (₹)':'വില (₹)','Save product':'ഉൽപ്പന്നം സൂക്ഷിക്കുക','Cancel':'റദ്ദാക്കുക',
    'Unit rate (₹)':'യൂണിറ്റ് വില (₹)','Send quote':'വില അയയ്ക്കുക','Refresh quote':'വില പുതുക്കുക',
    'Orders':'ഓർഡറുകൾ','Orders refresh automatically. Route calculation shares the seller and client coordinates with the routing service.':'ഓർഡറുകൾ സ്വയം പുതുക്കും. വഴി കണ്ടെത്തുമ്പോൾ വിൽപ്പനക്കാരന്റെയും ഉപഭോക്താവിന്റെയും സ്ഥാനം റൂട്ടിംഗ് സേവനവുമായി പങ്കിടും.',
    'No products added yet.':'ഉൽപ്പന്നങ്ങളൊന്നും ചേർത്തിട്ടില്ല.','Edit':'തിരുത്തുക','Remove':'നീക്കുക',
    'Remove this product?':'ഈ ഉൽപ്പന്നം നീക്കണോ?','Product saved.':'ഉൽപ്പന്നം സൂക്ഷിച്ചു.',
    'No orders yet.':'ഓർഡറുകളില്ല.','Compare driving routes':'വഴികൾ താരതമ്യം ചെയ്യുക','Mark accepted':'സ്വീകരിച്ചതായി അടയാളപ്പെടുത്തുക',
    'Landmark:':'അടയാളം:','Instructions:':'നിർദ്ദേശങ്ങൾ:','No device location shared. Route comparison requires coordinates.':'ഉപകരണത്തിന്റെ സ്ഥാനം പങ്കിട്ടിട്ടില്ല. വഴികൾ താരതമ്യം ചെയ്യാൻ കോർഡിനേറ്റുകൾ വേണം.',
    'Open address directions':'വിലാസത്തിലേക്കുള്ള വഴി തുറക്കുക','Calculating a route shares both coordinates with the routing service. The map uses OpenStreetMap tiles.':'വഴി കണ്ടെത്തുമ്പോൾ രണ്ട് സ്ഥാനങ്ങളും റൂട്ടിംഗ് സേവനവുമായി പങ്കിടും. മാപ്പിൽ OpenStreetMap ഉപയോഗിക്കുന്നു.',
    'Requesting seller location…':'വിൽപ്പനക്കാരന്റെ സ്ഥാനം തേടുന്നു…','Comparing routes…':'വഴികൾ താരതമ്യം ചെയ്യുന്നു…',
    'Location is unavailable.':'സ്ഥാനം ലഭ്യമല്ല.','Could not get seller location. Check browser permission.':'വിൽപ്പനക്കാരന്റെ സ്ഥാനം ലഭിച്ചില്ല. ബ്രൗസർ അനുമതി പരിശോധിക്കുക.',
    'No driving route was returned.':'വാഹനയാത്രയ്ക്കുള്ള വഴി ലഭിച്ചില്ല.','Routing failed.':'വഴി കണ്ടെത്താനായില്ല.',
    'Driving directions':'യാത്രാ നിർദ്ദേശങ്ങൾ','Shortest of the routes returned by the routing service.':'സേവനം നൽകിയ വഴികളിൽ ഏറ്റവും കുറഞ്ഞ ദൂരം.',
    'New':'പുതിയത്','Requested':'അഭ്യർത്ഥിച്ചു','Quoted':'വില നൽകി','Confirmed':'സ്ഥിരീകരിച്ചു','Accepted':'സ്വീകരിച്ചു',
    'Delivered':'ഡെലിവറി പൂർത്തിയായി','Mark delivered':'ഡെലിവറി പൂർത്തിയായതായി അടയാളപ്പെടുത്തുക',
    'Delete order':'ഓർഡർ നീക്കുക','Permanently delete this delivered order?':'ഡെലിവറി പൂർത്തിയായ ഈ ഓർഡർ സ്ഥിരമായി നീക്കണോ?',
    'Order deleted.':'ഓർഡർ നീക്കി.',
    'Order':'ഓർഡർ','Refresh':'പുതുക്കുക','Could not load requests.':'അഭ്യർത്ഥനകൾ ലഭിച്ചില്ല.',
    'Enter a valid image URL.':'സാധുവായ ചിത്ര URL നൽകുക.','Complete the required fields.':'ആവശ്യമായ വിവരങ്ങൾ പൂരിപ്പിക്കുക.',
    'Enter an email or phone number.':'ഇമെയിലോ ഫോൺ നമ്പറോ നൽകുക.','Enter a valid email address.':'സാധുവായ ഇമെയിൽ നൽകുക.',
    'Your selection is empty.':'ഇനങ്ങൾ തിരഞ്ഞെടുത്തിട്ടില്ല.','An item is unavailable or has an invalid quantity.':'ഒരു ഇനം ലഭ്യമല്ല അല്ലെങ്കിൽ എണ്ണം തെറ്റാണ്.',
    'Prices changed. Review your selection before submitting.':'വില മാറി. സമർപ്പിക്കുന്നതിന് മുമ്പ് വീണ്ടും പരിശോധിക്കുക.',
    'Could not complete the request. Please try again.':'അഭ്യർത്ഥന പൂർത്തിയാക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.'
  };
  const dictionary=new Map(Object.entries(words).map(([k,v])=>[k.toLowerCase(),v]));
  let lang='en';try{lang=localStorage.getItem('checkout-language')==='ml'?'ml':'en'}catch{}
  const originals=new WeakMap();
  function translate(value){
    if(lang!=='ml')return value;
    const key=value.trim(),direct=dictionary.get(key.toLowerCase());
    if(direct)return value.replace(key,direct);
    let m=key.match(/^(\d+) new$/i);if(m)return value.replace(key,m[1]+' പുതിയത്');
    m=key.match(/^(\d+) items? selected$/i);if(m)return value.replace(key,m[1]+' ഇനങ്ങൾ തിരഞ്ഞെടുത്തു');
    m=key.match(/^(₹[\d.]+) · (Available|Unavailable)$/i);
    if(m)return value.replace(key,m[1]+' · '+dictionary.get(m[2].toLowerCase()));
    m=key.match(/^(Landmark:|Instructions:)\s*(.*)$/i);
    if(m)return value.replace(key,dictionary.get(m[1].toLowerCase())+' '+m[2]);
    return value;
  }
  window.checkoutT=value=>translate(value);
  window.checkoutLanguage=()=>lang;
  window.checkoutProductName=product=>lang==='ml'?(product.nameMl||product.name):product.name;
  window.checkoutPacketLabel=n=>lang==='ml'?'ഒരു പാക്കറ്റിൽ '+n+' ഇനങ്ങൾ':'1 packet contains '+n+(n===1?' item':' items');
  window.checkoutCategoryName=category=>lang==='ml'?(category.nameMl||category.name):category.name;
  window.checkoutPacketQuantity=n=>lang==='ml'?n+' പാക്കറ്റ്':n+(n===1?' packet':' packets');
  function visit(node){
    if(node.nodeType===Node.TEXT_NODE){
      if(!node.parentElement||node.parentElement.closest('script,style,textarea,[data-no-translate]'))return;
      let state=originals.get(node);
      if(!state||node.data!==state.last){state={original:node.data,last:node.data};originals.set(node,state)}
      const next=translate(state.original);state.last=next;if(node.data!==next)node.data=next;
    }else if(node.nodeType===Node.ELEMENT_NODE||node.nodeType===Node.DOCUMENT_NODE){
      for(const child of [...node.childNodes])visit(child);
    }
  }
  const select=document.createElement('select');select.className='language-select';select.setAttribute('aria-label','Language');
  for(const [value,label] of [['en','English'],['ml','മലയാളം']]){
    const option=document.createElement('option');option.value=value;option.textContent=label;select.append(option);
  }
  select.value=lang;document.querySelector('.header-inner')?.append(select);
  function apply(){
    document.documentElement.lang=lang;visit(document.body);
    select.setAttribute('aria-label',lang==='ml'?'ഭാഷ':'Language');
    window.dispatchEvent(new Event('checkout-language-change'));
  }
  select.addEventListener('change',()=>{
    lang=select.value;try{localStorage.setItem('checkout-language',lang)}catch{}apply();
  });
  apply();
  new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='characterData')visit(record.target);
      else for(const node of record.addedNodes)visit(node);
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
})();

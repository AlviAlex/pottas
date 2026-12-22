import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

test('map picker selects, pans and zooms without sharing a location',async()=>{
  class Element{
    constructor(){this.children=[];this.style={};this.events={};this.clientWidth=640;this.clientHeight=320}
    append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
    remove(){this.parent.children=this.parent.children.filter(node=>node!==this)}
    setAttribute(){}
    addEventListener(name,fn){this.events[name]=fn}
    setPointerCapture(){}
    getBoundingClientRect(){return {left:0,top:0}}
  }
  const context={document:{createElement:()=>new Element()},ResizeObserver:class{observe(){}}};
  vm.createContext(context);
  vm.runInContext(await readFile(new URL('../public/map.js',import.meta.url),'utf8'),context);
  const map=new Element(),selections=[];
  const picker=context.createLocationPicker(map,p=>selections.push(p));
  picker.refresh();
  assert.equal(selections.length,0);
  map.events.pointerdown({button:0,pointerId:1,clientX:320,clientY:160});
  map.events.pointerup({pointerId:1,clientX:320,clientY:160});
  assert.equal(selections.length,1);
  assert.ok(Math.abs(selections[0].lat-20.59)<.001);
  assert.ok(Math.abs(selections[0].lng-78.96)<.001);
  picker.zoomIn();
  map.events.pointerdown({button:0,pointerId:2,clientX:320,clientY:160});
  map.events.pointermove({pointerId:2,clientX:400,clientY:160});
  map.events.pointerup({pointerId:2,clientX:400,clientY:160});
  assert.equal(selections.length,1);
  map.events.keydown({key:'Enter',preventDefault(){}});
  assert.equal(selections.length,2);
  assert.notEqual(selections[0].lng,selections[1].lng);
});

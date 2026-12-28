import test from 'node:test';
import assert from 'node:assert/strict';
import {transferItem, shopPurchase, purchaseOffer, sameTown} from '../src/utils/inventoryExchange.js';

const hat={id:'hat::1',name:'Hat'}, second={...hat,id:'hat::2'};
const hero={gold:100, inventory:[hat]};
const gain=h=>({inventory:[...h.inventory,second]});

test('trade preserves unrelated changes and refuses stale, ambiguous and equipped copies',()=>{
  const from={...hero,inventory:[second,hat]};
  assert.deepEqual(transferItem([from,{}],hat).heroes,[{inventory:[second]},{inventory:[hat]}]);
  for(const h of [{inventory:[second]},{inventory:[hat,hat]},{...hero,gear:{Head:hat}}])
    assert.equal(transferItem([h,{}],hat),null);
  assert.equal(transferItem([hero,hero],hat),null);
  assert.equal(transferItem([hero,{}],{...hat,upgrades:['sight']}),null);
});

test('stock checks buyer restriction, current price, funds, and offer identity',()=>{
  const offer={kind:'market',die:2,key:'stock1',item:{value:25},hero:'a'};
  const state={townOffers:[offer,{key:'other'}]};
  const buy=(h=hero,s=state,id='a',price=75)=>purchaseOffer(h,s,id,offer,price,second);
  assert.equal(buy({...hero,gold:74}),null);
  assert.equal(buy(hero,state,'b'),null);
  assert.equal(buy(hero,state,'a',25),null);
  assert.equal(buy(hero,{townOffers:[{...offer,die:3}]}),null);
  assert.deepEqual(buy(),{heroes:[{gold:25,inventory:[hat,second]}],town:{townOffers:[{key:'other'}]}});
  assert.equal(buy(hero,buy().town),null);
});

test('limits use the stored hero and town and a failed charge consumes nothing',()=>{
  const rules={key:'a:item',once:true,visitKey:'a:shop:item',limit:1};
  const state={townBought:['b:item'],townVisitCounts:{b:1}};
  const buy=(h,s,r=rules)=>shopPurchase(h,s,{gold:80},gain,r);
  assert.equal(buy({...hero,gold:20},state),null);
  assert.equal(buy(hero,state,{unique:'hat'}),null);
  assert.equal(buy({...hero,inventory:[],gear:{Head:hat}},state,{unique:'hat'}),null);
  const sold=buy(hero,state);
  assert.deepEqual(sold.town,{townBought:['b:item','a:item'],townVisitCounts:{b:1,'a:shop:item':1}});
  assert.equal(buy(hero,sold.town,{...rules,once:false}),null);
  assert.equal(buy(hero,{...sold.town,townVisitCounts:{}}),null);
  assert.equal(sameTown({townStockDay:'old'},{townStockDay:'new'}),false);
});

// The two home printings of each level are separate from scaled OtherWorld cards.
const card=(name,text,xp=0)=>({name,text,...(xp?{stats:{xp}}:{})});
export const packTraits = {
  cobarri:{name:'Cobarri Headhunter Trait',cards:[
    card('Trophy Collectors','If their Melee Attacks cause a Hero 5+ Wounds in one turn, discard an Item or Side Bag Token. After the Fight each conscious Hero recovers each stolen trophy on 4+.'),
    card('Treetop Hunters','Start of Activation: free Blowgun Attack against a random Hero within range. Range 8, Shots 1, Damage D6. Wounded Heroes also gain a Poison marker.',5),
    card('Ruthless Hiss','Hero Defense rolls of 1 against these Attacks add 2 Damage to that Hit.'),
    card('Bladed Shields','Each Hit an adjacent Hero assigns that deals no damage causes that Hero 2 Wounds ignoring Defense.'),
    card('Cold Dead Eyes','Only the current target suffers four Horror Hits if starting their Activation adjacent.')
  ]},
  prometheon:{name:'Prometheon Defender Trait',cards:[
    {...card('Fusion Staff Cores','Burning Blast – The Prometheus Staff now deals 2 Peril Dice of Damage.'),stats:{set:{rangedDamage:'2 Peril'}}},
    card('Dark Stone Eye','Heroes ending a Move adjacent take 1 Corruption Hit. Failing the Willpower save also causes Stunned.'),
    card('Archive Defenders','Add 1 Damage per Archive marker. Melee To Hit rolls of 6+ also add an Archive marker if the Hero is wounded.'),
    card('Ancient Guard','Before this group activates, Bounce each adjacent Hero once. Landing on an Enemy gives the Hero a Bleeding marker.'),
    card('4th Dimensional Tactics','Already activated targets suffer −1 Defense. Other targets wounded this Activation suffer −1 To Hit this turn.',5)
  ]},
  monarchy:{name:'Monarchy Iron Swords Trait',cards:[
    card('Warmongers','At the end of each Fight turn heal 2 Wounds and gain +1 Combat for the rest of the Fight.',5),
    card('Cold Vengeance','Retribution (1) – When an adjacent Hero assigns a Hit, the Hero takes 1 Hit for 1 Damage.'),
    card('Heavy Norfook Furs','Endurance (3) – Each Hit can cause at most 3 Wounds.',5),
    card('Aristocracy','Melee To Hit rolls of 5+ count as 3 Hits instead of 2. On 6+ still add 1 Damage and ignore Armor. Draw a Loot card for each one killed.'),
    card('Kharkadon Pistols','At the start of each Activation make a free Ranged Attack against a random Hero. Range 8, Shots 2, Damage D8.')
  ]}
};
const bands=['1-2','3-4','5-6'];
function pack(key,name,home,world,leader,elite) {
  const robot=key==='prometheon', q=[robot?'D3':'D3+1','Peril','6'];
  const line=(i,heroes='all')=>({heroes,name,sheet:name,quantity:q[i],...(robot && !i?{mod:{health:-4}}:{})});
  const scaled=q.map((_,i)=>line(i,bands[i]));
  const trait='Draw one Enemy Trait for this group.';
  const leaderCard={name:leader,sheet:name,keepName:true,quantity:'1',heroes:'all'};
  return [
    ...['low','medium','high'].map((level,i)=>({name:(i===1?'Peril Die':q[i])+' '+name,world:home,level,copies:key==='monarchy'?1:2,
      rules:trait+(robot && !i?' Depleted Cores: −4 Health.':''),enemies:[{...line(i),cards:[key]}]})),
    {world,level:null,name,...(key==='monarchy'?{partial:true}:{}),copies:3,enemies:scaled},
    {world,level:'epic',name:leader+' and Peril Die '+name,copies:1,rules:trait+' Apply it to the leader too.',
      enemies:[leaderCard,{...line(1),cards:[key]}]},
    {world,level:'epic',name:elite,copies:1,rules:'Draw two different Enemy Traits.'+
      (robot?' Double base Health.':key==='cobarri'?' Spite Venom: all Heroes test Agility 5+ at the start of the Fight or gain D3 Poison markers.':''),
      enemies:scaled.map(l=>({...l,cards:[key,key],...(robot?{mod:{doubleHealth:true}}:{})}))}
  ];
}
export const missionPackThreats=[
  ...pack('cobarri','Cobarri Headhunters','Spanish Fort','Swamps of Jargono','Huntmaster','Cobarri Asp Guard'),
  ...pack('prometheon','Prometheon Defenders','Norse Lands','Targa Plateau','Defender Primus','The Archive’s Finest'),
  ...pack('monarchy','Monarchy Iron Swords','Mines','Trederra','Guard Captain','Monarchy Royal Guard')
];

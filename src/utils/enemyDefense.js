// Structured values take priority. Older saves and scanned sheets only have text.
export function enemyDefense(enemy={}) {
  const rules={};
  const covers=[];
  for (const raw of enemy.abilities || []) {
    const line=String(raw?.text ?? raw);
    if (/^\[Infamous .* Only\]/i.test(line) && !/infamous/i.test(enemy.name || '')) continue;
    if (!enemy.brutal && /\(Brutal: immune to critical/i.test(line)) continue;
    const armor=line.match(/\bArmor\s*\(?([2-6])\+/i);
    if (armor && !/give that model|while in formation|spirit armor|hero.*gains armor/i.test(line)) rules.armor=Number(armor[1]);
    if (/^Weak Points.*Critical Hits do not ignore (?:this Enemy.s )?Defense/i.test(line)) rules.critDefense = Number(enemy.defense);
    const critical=line.match(/critical hits.*?reduce.*?(?:defense to|to defense)\s*(\d)(?:\s*\(brutal:\s*(\d))?/i);
    if (critical) rules.critDefense=Number(enemy.brutal && critical[2] || critical[1]);
    if (/critical hits.*reduce.*defense by half/i.test(line)) rules.critDefense='half';
    if (/immune to critical hits|^tough(?:$|\s*[-–—(])|\(tough\)/i.test(line)) {
      const condition=/unless .*adjacent/i.test(line) ? 'notAdjacent'
        : /from adjacent heroes/i.test(line) ? 'adjacent'
        : /from ranged/i.test(line) ? 'ranged'
        : /from (male|non-magical)/i.test(line) ? 'ask' : true;
      if (rules.critImmune!==true) {
        rules.critImmune=condition;
        rules.immuneText=line;
      }
    }
    const cover=line.match(/\bcover\s+(\d)\+/i);
    if (cover && !/against explosives/i.test(line)) {
      const when=/while|until|phased time|unearthed|if .*cover|runic protection/i.test(line) ? 'ask' : 'always';
      covers.push({target:Number(cover[1]),when,ranged:/against ranged/i.test(line),text:line});
    }
  }
  return {...rules,covers,...enemy.mechanics};
}

export async function defensesFor(enemy,type,ui) {
  const rules=enemyDefense(enemy);
  const ranged=type==='ranged';
  const ask=async msg=>!!(await ui.confirmRule?.(msg));
  if (/scout tank/i.test(enemy.name) && await ask('Is this an Explosive attack or from the rear arc?')) rules.armor=5;
  let immune=rules.critImmune;
  if (immune==='ranged') immune=ranged;
  if (immune==='notAdjacent' || immune==='adjacent') {
    const adjacent=enemy.adjacent ?? await ask('Is the attacking hero adjacent to the target?');
    immune=immune==='adjacent' ? adjacent : !adjacent;
  }
  if (immune==='ask') immune=await ask(rules.immuneText+'\nDoes critical immunity apply?');
  let cover;
  for (const c of rules.cover ? [rules.cover] : rules.covers) {
    if ((c.ranged && !ranged) || c.when==='explosives') continue;
    if (c.when==='ask' && !await ask((c.text || '')+'\nDoes Cover '+c.target+'+ apply now?')) continue;
    if (!cover || c.target<cover.target) cover=c;
  }
  return {...rules,immune,cover};
}

/** A printed "*" Defense: the rule that sets it, and the number when the app can know it. Null for a plain number. */
export function starDefense(enemy={},{cunning,level}={}) {
  if (enemy.defense==null || Number.isFinite(Number(enemy.defense))) return null;
  const rule=(enemy.abilities || []).map(a=>String(a?.text ?? a)).find(a=>/Defense is equal to/i.test(a)) || '';
  const value=/Attacker.s Cunning/i.test(rule) ? cunning : /Posse Level/i.test(rule) ? level : null;
  return {rule:rule.replace(/^\*/,''),value:Number.isFinite(Number(value)) && value!=null ? Number(value) : null};
}

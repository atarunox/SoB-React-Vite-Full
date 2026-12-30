import {campaign} from './campaignStorage.js';
const aliases={Targa:'Targa Plateau',Cynder:'Caverns of Cynder','Swamps of Jargono':'Jargono'};
export function included(source,excluded=campaign.excluded){
  return !Array.isArray(excluded)||!excluded.includes(aliases[source]||source);
}
export const includedWorld=card=>included(card.name??card);
export const includedMission=m=>included('pack:'+m.pack)&&included(m.pack);

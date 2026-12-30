// Use the physical draw, including markers already attached to Heroes.
export function krakenMarker(hero) {
  return (index,total)=>{
    const choices=['Bite','Smash','Spit Acid','Entangle','Already entangled'];
    const message=hero+' · Hit '+index+' of '+total+'\nDraw one Kraken Attack marker. Enter its number. For another Entangle on an already entangled Hero, use 5.\n'+
      choices.map((c,i)=>(i+1)+'. '+c).join('\n');
    for(;;){
      const answer=window.prompt(message);
      if(answer===null)return null;
      if(choices[Number(answer)-1])return choices[Number(answer)-1];
    }
  };
}

export function nameFace(count) {
  for(;;){
    const answer=window.prompt('Blind Master · '+count+' hidden dice. Ask the target Hero to name a number from 1 to 6.');
    if(answer===null)return null;
    if(/^[1-6]$/.test(answer.trim()))return Number(answer);
  }
}

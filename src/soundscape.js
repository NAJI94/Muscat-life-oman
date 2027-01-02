// How loud the place is where you stand. Pure: numbers in, numbers out, so tests can walk through the city.
// p: shore = metres to the water (0 = in it), builds 0..1, trees 0..1, souq = metres to a market, ppl 0..1, road 0..1 (big roads close by), park 0..1
import {clamp,smooth} from './util.js';
export const SHORE=105;
export function seaAt(shore,builds=0){return shore>=SHORE?0:Math.pow(smooth(SHORE,4,shore),1.5)*(1-.5*builds*smooth(10,50,shore))}
export function mix(p,w){const{shore,builds=0,trees=0,souq=9e9,ppl=0,road=0,park=0}=p,{hour:h=12,night:n=0,rain:r=0,wind:wd=.5,dust=0,gust=1,cab=0,moto=0,speed=0,umb=0,shel=0}=w;
  const o=cab?.32:1,lp=cab?1400:20000,quiet=1-r*.75,sea=seaAt(shore,builds),day=h>8&&h<23?1:.1,market=smooth(75,12,souq),open=1-builds,B={};
  // inside a car the drops drum on the roof; under an umbrella they patter close by
  B.rain=[r>.06?r*(cab?.62:.5)*(1-shel*.6):0,cab?.5:.9,cab?1250:umb?7000:20000,cab?.86:1];
  B.wind=[clamp(Math.max(0,wd-.7)*.2*gust*(.45+.55*open)+dust*.34+(moto?speed*.012:0)+sea*.04,0,.5)*(cab?.45:1),1.1,cab?700:20000,1];
  B.palms=[trees>.02?clamp(trees*(wd-.4)*.3*gust,0,.24)*o*quiet:0,1.2,lp,1];
  // crickets sit in the green and in the open, not between shops
  B.night=[n*(1-r)*(.03+.11*Math.max(trees,park)+.05*open)*(1-.7*road)*o*(1-sea*.6),1.5,cab?2500:20000,1];
  B.waves=[sea*.5*o,.9,cab?1400:900+19000*Math.pow(1-Math.min(1,shore/SHORE),2),1];
  B.birds=[(h>5&&h<18.6?(h<9||h>16?1:.5):0)*(.2*trees+.05*park)*o*(1-r)*(1-dust)*(1-n)*(1-market*.7),1.6,cab?3000:20000,1];
  B.town=[(.006+.05*builds+.1*road)*(1-.6*n)*(cab?.4:1)*quiet,1.6,cab?500:1300+1500*road,1];
  B.souq=[market*.3*day*o*quiet,1.2,lp,1];
  B.crowd=[Math.max(0,ppl-.25)*.16*day*o*quiet*(1-market),1.4,lp,1];
  return{beds:B,sea,market}}

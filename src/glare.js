// Light on the ground is laid on by multiplying, so two pools on one spot multiply each other and a street full of lamps turns white.
// Lamps that share a spot each give a part, so that together they are about as bright as one of them.
/** the part of its strength S (times the ground's own colour) a lamp gives when n of them share a spot */
export const share=(S,n)=>n<=1?1:((1+S)**(1/n)-1)/S;
/** how much two pools lie on each other: 1 in one place, 0 once they are apart; d is measured in their reach */
export const near2=d=>d>=1?0:(1-d*d)**2;

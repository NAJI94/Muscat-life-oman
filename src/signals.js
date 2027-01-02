// Turn signals and hazard lights for the car the player drives. 1 = right, -1 = left, 2 = hazard, 0 = off.
// They work by themselves the way a careful driver would, and a button always has the last word.
export const BLINK=.38;
export function createSignals(){const s={man:0,hz:false,auto:0,held:0,free:0,yaw:0,alarm:0,v0:0,hp:100,t:0,on:false,out:0};
  return{state:s,get lit(){return s.out!==0&&s.on},
    press(d){if(s.hz&&d!==2)s.hz=false;if(d===2){s.hz=!s.hz||s.alarm>0&&!s.hz;s.alarm=0;s.man=0}else{s.man=s.man===d?0:d;s.auto=0}s.yaw=0;s.t=0;s.on=s.hz||s.man!==0},
    reset(){Object.assign(s,{man:0,hz:false,auto:0,held:0,free:0,yaw:0,alarm:0,v0:0,t:0,on:false,out:0})},
    /** @returns {{sig:number,tick:number}} tick: 1 when the lamp comes on, 2 when it goes out */
    step(dt,{steer=0,v=0,yaw=0,brake=0,gas=0,hp=100,broken=false}){const a=Math.abs(v),d=steer>.45?1:steer<-.45?-1:0;
      // held into a bend at town speed: the signal follows the wheel and goes off when the wheel comes back
      if(d&&a>.8&&a<16){if(s.side===d)s.held+=dt;else{s.side=d;s.held=dt}if(s.held>.2&&!s.man)s.auto=d;s.free=0}else{s.held=0;if(Math.abs(steer)<.16)s.free+=dt;if(s.free>.7)s.auto=0}
      // a chosen signal cancels itself once the turn is made and the wheel is straight
      if(s.man){s.yaw+=yaw;if(s.man*s.yaw>.75&&s.free>.35){s.man=0;s.yaw=0}}
      // hazard: an emergency stop from speed, a hard knock, or a car that cannot go on
      if(brake>.6&&s.v0-a>9.5&&s.v0>17)s.alarm=Math.max(s.alarm,4);s.v0=Math.max(a,s.v0-dt*7);if(s.hp-hp>7)s.alarm=Math.max(s.alarm,5);s.hp=hp;
      if(s.alarm>0){s.alarm-=dt;if(gas>.3&&a>6)s.alarm=Math.min(s.alarm,.5)}
      const out=s.hz||broken||s.alarm>0?2:s.man||s.auto;if(out!==s.out){if(!s.out)s.t=0;s.out=out}let tick=0;if(!out){s.on=false;s.t=0;return{sig:0,tick}}
      const on=s.t%(BLINK*2)<BLINK;if(on!==s.on||s.t===0&&on){tick=on?1:2;s.on=on}s.t+=dt;return{sig:out,tick}}}}

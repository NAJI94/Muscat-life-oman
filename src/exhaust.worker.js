// works the engine loops out away from the picture, so that nothing stutters
import {pipes,engineLoop,pop} from './exhaust.js';
let P=null;onmessage=e=>{const m=e.data;if(m.pipes){P=pipes(m.pipes);return}if(m.pop)postMessage({id:m.id,data:m.pop.map(([z,s])=>pop(P,z,s))});else{const a=engineLoop(P,m.kind,m.o,m.rpm);postMessage({id:m.id,data:[a.data],rpm:a.rpm},[a.data.buffer])}};

// Independent numerical model inferred from six archived late-phase H1 samples.
export const riseDuration=900;
export const riseAmplitude=12;
export function riseProgress(time,delay=0){
 const x=Math.max(0,Math.min(1,(time-delay)/riseDuration));if(x===0||x===1)return x;
 let lo=0,hi=1;
 for(let i=0;i<50;i++){const t=(lo+hi)/2,v=3*(1-t)**2*t*.22+3*(1-t)*t*t*.36+t**3;if(v<x)lo=t;else hi=t}
 return 1-(1-(lo+hi)/2)**3;
}
export function riseState(time,delay=0){const opacity=riseProgress(time,delay);return {opacity,y:riseAmplitude*(1-opacity)}}

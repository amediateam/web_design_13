// Independent pure state transitions. Original timing and implementation identity remain HOLD.
export function selectIndex(current,value,count){return Number.isInteger(value)&&value>=0&&value<count?value:current}
export function tabKey(index,key,count){if(!Number.isInteger(count)||count<1)return null;switch(key){case 'ArrowRight':return (index+1)%count;case 'ArrowLeft':return (index+count-1)%count;case 'Home':return 0;case 'End':return count-1;default:return null}}
export function selectPeriod(current,value){return value==='monthly'||value==='yearly'?value:current}
export function menuState(open,event){switch(event){case 'toggle':return !open;case 'navigate':return false;default:return open}}

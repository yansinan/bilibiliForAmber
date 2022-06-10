// var my_time = '83424000';
// getDuration(my_time);
function isNumber(v){
  return typeof v === 'number' && !isNaN(v)
}
// 字符串是否可转数字，""认为不可转
function strToNum(v){
  if(!isNaN(v) && typeof v ==="string" && v!=""){//isNaN("")==false,new Number==0
    return new Number(v);
  }return false;
}
export function getObjDuration(my_time) {  
  var days    = my_time / 1000 / 60 / 60 / 24;
  var daysRound = Math.floor(days);
  var hours = my_time / 1000 / 60 / 60 - (24 * daysRound);
  var hoursRound = Math.floor(hours);
  var minutes = my_time / 1000 / 60 - (24 * 60 * daysRound) - (60 * hoursRound);
  var minutesRound = Math.floor(minutes);
  var seconds = my_time / 1000 - (24 * 60 * 60 * daysRound) - (60 * 60 * hoursRound) - (60 * minutesRound);
  let secondsRound=Math.round(seconds);
  // console.log('转换时间:', daysRound + '天', hoursRound + '时', minutesRound + '分', seconds + '秒');
  var time = hoursRound!=0?(hoursRound/100).toString().substr(2,2) + ':' : "00:"
  time+= minutesRound!=0?(minutesRound/100).toString().substr(2,2) + ':' :"00:";
  time+= seconds!=0? (Math.round(seconds)/100).toString().substr(2,2) :"00:";
  return {
    days,daysRound,
    hours,hoursRound,
    minutes,minutesRound,
    seconds,secondsRound,
    time,
  };
}
export function getStrDuration(my_time) {  
  const obj=getObjDuration(my_time)
  let str=obj.secondsRound;
  if(obj.minutesRound!=0)str=obj.minutesRound + ":" + str;
  if(obj.hoursRound!=0)str=obj.hoursRound + ":" + str;
  if(obj.daysRound!=0)str=obj.daysRound + ":" + str;
  return str;
}

export function getDuration(my_time){
  return getStrDuration(my_time);
}

// 字符串转毫秒
export function toMilliseconds(inStrTime){
  let res=false;
  // 只处理数字和字符串
  if(isNumber(inStrTime)){
    res=inStrTime;
  }else if(typeof inStrTime ==="string"){
    const list=inStrTime.split(":");
    // 计算是否可转数字
    if(list.length==1){ //可能的情况"12","xxx",""
      // 如果可转数字，认为是字符串数字;测试是否可转，""认为不是数字
      res=isStrToNum(list[0]);
    }else{
      let listNumbers=list.filter(v=>{
        const t=strToNum(v);
        if(t!==false){
          return true;
        }else return false;
      })
      // 至少有一个数字，最多y,m,d,h,m,s
      if(listNumbers.length>0){
        let list
        listNumbers.reverse();
        res=0;
        for(let i=0; i<6; i++){
          const n=listNumbers[i];//listNumbers.pop();
          if(n && listNumbers.length>0){
            let milliseconds=n*1000;
            if(i>=1)milliseconds*=60;//m
            if(i>=2)milliseconds*=60;//h
            if(i>=3)milliseconds*=24;//d
            if(i>=4)milliseconds*=30;//m
            if(i>=5)milliseconds*=12;//y
            res+=milliseconds
          }else break;
        }
      }
    }
  }
  return res;
}
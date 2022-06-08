// var my_time = '83424000';
// getDuration(my_time);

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
  var time = hoursRound + ':' + minutesRound + ':' + Math.round(seconds)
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
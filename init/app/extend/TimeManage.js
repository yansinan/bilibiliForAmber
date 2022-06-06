const moment = require("moment");
const {EventDispatcher}=require("./EventDispatcher.js")
function isNumber(v){
    return typeof v === 'number' && !isNaN(v)
}
class Timer{

    __timer=false;
    get timer(){return this.__timer};
    set timer(v){
        const that=this;
        if(!v){//暂停||停止计时
            clearTimeout(this.__timer);
            this.__timer=false;
            this.datePaused=new Date();
            this.__timePassed+=this.datePaused-this.dateResume;
        }else{//开始||继续计时
            if(that.__timer===false){
                // 只有初次初始化
                if(!that.dateStart)that.dateStart=new Date();

                this.dateResume=new Date();
                that.__timer=setTimeout(()=>{
                    that.stop();
                },that.timeLeft)
                try{
                    that.cbStart && that.cbStart(that);
                }catch(e){
                    debugger
                    throw e;
                }
            }
        }
    }
    timeTotalMillsec=false;
    __timePassed=0;
    dateStart=false;
    dateResume=false;//回复计时时刻，用于计算实时timePassed
    datePaused=false;
    // 结束回调
    __cbStop=false;
    __cbPause=false;
    __cbStart=false;

    get isEnded(){return this.timeLeft<=0;}
    get isTiming(){           
        return (!this.__timer || this.__timer==false || this.__timer==undefined) ? false : true ; 
    }
    get isPaused(){return this.datePaused && !this.isTiming ? true:false;}
    get timePassed(){
        let time=0;
        if(this.isTiming){
            time=this.__timePassed + (new Date()-this.dateResume);
        }else time=this.__timePassed;
        time=Math.min(time,this.timeTotalMillsec);
        time=Math.max(time,0);
        return time;
    }
    // set timePassed(v){this.__timePassed=v;}
    get timeLeft(){ return this.timeTotalMillsec-this.timePassed; }
    get percent(){
        return Math.round((this.timePassed/this.timeTotalMillsec)*100);
    };

    get cbStop(){return this.__cbStop && (typeof this.__cbStop == "function") && this.__cbStop}
    get cbPause(){return this.__cbPause && (typeof this.__cbPause == "function") && this.__cbPause}
    get cbStart(){return this.__cbStart && (typeof this.__cbStart == "function") && this.__cbStart}

    get obj(){
        return{
            // 基础信息
            timeTotalMillsec:   this.timeTotalMillsec,
            timePassed:           this.timePassed,
            dateStart:          this.dateStart,
            datePaused:         this.datePaused,
            // 以下为计算信息
            isEnded:            this.isEnded,
            isPaused:           this.isPaused,

            isTiming:           this.isTiming,            
            timeLeft:           this.timeLeft,
            percent:           this.percent,
        }
    }
    constructor(inCBStop,inTime,...args){
        // 解析时间=》转换到毫秒
        this.initTimeTotal(inTime);
        if(inCBStop && (typeof inCBStop == "function"))this.__cbStop=inCBStop;
        else throw new Error("没有传入计时回调函数");
    }
    initTimeTotal(inStrTime){
        this.timeTotalMillsec=inStrTime;
        return this.timeTotalMillsec;
    }
    start(inCBStop=false,cbPause=false){
        const that=this;
        // 检查是否有回调传入
        if(inCBStop && (typeof inCBStop == "function"))this.__cbStop=inCBStop;
        if(cbPause && (typeof cbPause == "function"))this.__cbPause=cbPause;
        
        that.timer=true;
        return that;
    }
    pause(){
        let that=this;
        // 只在计时中有效：防止多次触发事件
        if(this.isTiming){
            this.timer=false;
            if(that.timeLeft<=0){
                try{
                    that.cbStop && that.cbStop(that);
                }catch(e){
                    debugger
                    throw e;
                }
            }else{
                try{
                    that.cbPause && that.cbPause(that);
                }catch(e){
                    debugger
                    throw e;
                }
            }            
            return that;
        }
        return false;
    }
    stop(){ return this.pause(); }
    // 重置？
    // reset()
    // 销毁
    kill(){
        this.__cbPause=false;
        this.__cbStart=false;
        this.__cbStop=false;
        clearTimeout(this.__timer);
        this.__timer=false;
    }
}
class TimerProgress extends Timer{
    __timerInternal=false;
    __timeInteralCycle=0;//1s
    get timeInteralCycle(){return this.__timeInteralCycle};
    set timeInteralCycle(v){
        const that=this;
        if(isNumber(v) && v!=0){
            that.__timeInteralCycle=v;
            clearInterval(that.__timerInternal);
            if(this.isTiming){
                that.__timerInternal=setInterval(()=>{
                    try{
                        that.cbProgress && that.cbProgress(that);
                    }catch(e){
                        debugger
                        throw e;
                    }
                },that.__timeInteralCycle)
            }
        }
    }
    set timer(v){
        super.timer=v;
        if(!v){
            clearInterval(this.__timerInternal);
            this.__timerInternal=false;
        }else{
            this.timeInteralCycle=this.__timeInteralCycle;
        }
    }
    get obj(){
        const obj=super.obj;
        obj.timeInteralCycle=this.timeInteralCycle;
        return obj;
    }
    // progress回调函数
    __cbProgress=false;
    get cbProgress(){return this.__cbProgress && (typeof this.__cbProgress == "function") && this.__cbProgress}
    // 销毁
    kill(){
        super.kill();
        this.__cbProgress=false;
        clearInterval(this.__timerInternal);
        this.__timerInternal=false;
    }
}

class TimerList extends TimerProgress{
    list=[];
    listEnded=[];
    constructor(inCBStop,inTime,...args){
        try{
            super(inCBStop,inTime,...args);
        }catch(e){
            debugger
            throw e;
        }
    }
    // initTimeTotal(inStrTime){
    //     super.initTimeTotal(inStrTime);
    //     const that=this;
    //     const childTimer=new TimerList((timer)=>{
    //         // that.timerStop(that)
    //         // 单个结束
    //         // 移动不同列表，或者仅标记
    //     },this.timeTotalMillsec)
    //     this.list.push(childTimer)
    //     // return xxxx
    // }
}
class TimerDispatcher extends EventDispatcher{
    static TIME_OUT="TIME_OUT"
    static TIME_START="TIME_START"
    static TIME_PAUSE="TIME_PAUSE"
    static TIME_RESUME="TIME_RESUME"
    static TIME_PROGRESS="TIME_PROGRESS"
    //创建即触发：到时间事件触发，回调函数执行
    static setTimeout(cbStop,inTime,...args){
        const timer=new this(inIme);
        timer.addEventListner(this.TIME_OUT,(e)=>{
            if(cbStop && typeof cbStop === "function")cbStop(e)
        });
        timer.start();
        return timer;
    }
    __timer=false;//Timer    
    get obj(){return this.__timer.obj};

    // 基础信息
    get timeTotalMillsec(){return this.__timer.timeTotalMillsec}
    get timePassed(){return this.__timer.timePassed}
    get timeInteralCycle(){return this.__timer.__timeInteralCycle};
    get dateStart(){return this.__timer.dateStart}
    get datePaused(){return this.__timer.datePaused}
    // 以下为计算信息
    get isEnded(){return this.__timer.isEnded}
    get isPaused(){return this.__timer.isPaused}

    get isTiming(){return this.__timer.isTiming}
    get timeLeft(){return this.__timer.timeLeft}
    get percent(){return this.__timer.percent}

    constructor(inTime,inTimeInteralCycle=1000){
        super();
        let that=this;
        that.__timer=new TimerList((timer)=>{
            that.dispatch(TimerDispatcher.TIME_OUT,{event:TimerDispatcher.TIME_OUT,timer,data:timer.obj,target:that});
            // 考虑：在事件机制里不保留回调函数了
            // if(inCbStop && typeof inCbStop=="function")inCbStop(that)
        },inTime);
        that.__timer.timeInteralCycle=inTimeInteralCycle;
    }

    start(){this.__timer.start();}
    pause(){this.__timer.pause();}
    stop(){this.__timer.stop();}

    addEventListener(eventName,listener,options){
        super.addEventListener(eventName,listener,options);
        const that=this;
        function eTimer(inEvent){
            const timer=that.__timer;
            return function(){
                that.dispatch(inEvent,{event:inEvent,timer,data:timer.obj,target:that});
                if(inEvent==TimerDispatcher.TIME_START)that.dispatch(TimerDispatcher.TIME_RESUME,{event:inEvent,timer,data:timer.obj,target:that});
            }
        }
        if(eventName==TimerDispatcher.TIME_PAUSE)that.__timer.__cbPause=eTimer(TimerDispatcher.TIME_PAUSE);
        if(eventName==TimerDispatcher.TIME_START)that.__timer.__cbStart=eTimer(TimerDispatcher.TIME_START);
        if(eventName==TimerDispatcher.TIME_PROGRESS)that.__timer.__cbProgress=eTimer(TimerDispatcher.TIME_PROGRESS);

    }
    // 销毁
    kill(){
        this.__timer.kill();
        this.removeAllListeners()
    }
}
module.exports={
    Timer,
    TimerProgress,
    TimerList,
    TimerDispatcher,
    // TimerPlay,
    // TimerRest
}
const moment = require("moment");
const {EventDispatcher}=require("./EventDispatcher.js")

class Timer{

    __timer=false;
    get timer(){return this.__timer};
    set timer(v){
        const that=this;
        if(!v){
            this.__timer && clearTimeout(this.__timer);
            this.__timer=v;
            this.datePaused=new Date();
            this.timePassed+=this.datePaused-this.dateStart;
        }else{
            if(!that.__timer){
                that.__timer=setTimeout(()=>{
                    that.stop();
                },that.timeLeft)
                this.dateStart=new Date();
            }
        }
    }
    timeTotalMillsec=false;
    timePassed=0;

    dateStart=false;
    datePaused=false;
    // 结束回调
    __cbStop=false;
    __cbPause=false;
    __cbStart=false;

    get isEnded(){return this.timeLeft<=0;}
    get isTiming(){ return this.timer ? true : false ; }
    get isPaused(){return this.datePaused && !this.isTiming ? true:false;}
    // get timePassed(){
    //     if(this.isTiming){
    //         return new Date()-this.dateStart;
    //     }else { //!this.isTiming
    //         if(this.isPaused){
    //             return this.datePaused-this.dateStart;
    //         }else{ //应该是还没开始
    //             return 0;
    //         }
    //     }        
    // }
    get timeLeft(){ return this.timeTotalMillsec-this.timePassed; }
    get percent(){return this.timePassed/this.timeTotalMillsec};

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
        
        // // 只有初次初始化
        // if(!that.dateStart)that.dateStart=new Date();

        that.timer=true;
        return that;
    }
    pause(){
        let that=this;
        this.timer=false;
        if(that.timeLeft<=0){
            that.cbStop && that.cbStop(that);
        }else{
            that.cbPause && that.cbPause(that);
        }
        return that;
    }
    stop(){ return this.pause(); }
}
class TimerList extends Timer{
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
    get dateStart(){return this.__timer.dateStart}
    get datePaused(){return this.__timer.datePaused}
    // 以下为计算信息
    get isEnded(){return this.__timer.isEnded}
    get isPaused(){return this.__timer.isPaused}

    get isTiming(){return this.__timer.isTiming}
    get timePassed(){return this.__timer.timePassed}
    get timeLeft(){return this.__timer.timeLeft}
    get percent(){return this.__timer.percent}

    constructor(inTime,cbStop=false){
        super();
        let that=this;
        function eTimer(inEvent){
            const timer=that.__timer;
            return function(){
                that.dispatch(inEvent,{event:inEvent,timer,data:timer.obj,target:that});
                if(inEvent==TimerDispatcher.TIME_START)that.dispatch(TimerDispatcher.TIME_RESUME,{event:inEvent,timer,data:timer.obj,target:that});
            }
        }
        that.__timer=new TimerList((timer)=>{
            eTimer(TimerDispatcher.TIME_OUT)();
            if(cbStop && typeof cbStop=="function")timer.cbStop(that)
        },inTime);
        that.__timer.__cbPause=eTimer(TimerDispatcher.TIME_PAUSE);
        that.__timer.__cbStart=eTimer(TimerDispatcher.TIME_START);
    }

    start(){this.__timer.start();}
    pause(){this.__timer.pause();}
    stop(){this.__timer.stop();}
}
module.exports={
    Timer,
    TimerList,
    TimerDispatcher,
    // TimerPlay,
    // TimerRest
}
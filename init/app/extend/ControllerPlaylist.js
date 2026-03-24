/*
 * @Author: dr 
 * @Date: 2022-05-30 05:49:41 
 * @Last Modified by: dr
 * @Last Modified time: 2022-06-12 11:44:50
 */
// 用于播放列表;
const {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection}  = require("./playlist");
const {
    // Timer,
    // TimerList,
    TimerDispatcher,
    // TimerPlay,
    // TimerRest
}  = require("./TimeManage");

const MY_GROUP="amber"
class ControllerPlaylist extends ArrPlaylist{
    static init(id){
        const arr=super.init(id);
        // 这里不能执行，服务器未准备就绪
        arr.readyToPlay(1000*10);
        return arr;
    }
    get playlist(){return this};//ArrPlaylist
    // cntPlay=0;//播放次数
    // maxCntPlay=0;//最大播放次数
    dateLastPlayed=false;//Date
    // 播放计时器
    timePlay=1000*60*15;//默认15分钟
    // get timePlay(){return (this.timerPlay && this.timerPlay.timeTotalMillsec) || __timePlay};
    timerPlay=false;
    cbTimerPlay=false;
    // 休息计时器
    timeResting=1000*60*60*1.5;//默认1.5小时
    // get timeResting(){return (this.timerResting && this.timerResting.timeTotalMillsec) || __timeResting};
    timerResting=false;
    cbTimerResting=false;
    //与服务器同步频率
    timerInternalSync=1000;
    // 允许额外播放
    __isExtraPlayEnabled=true;

    nowVideo=false;
    // 有set没get，不会自动继承get
    get now(){return super.now;}
    // 强制选择某一个视频要判断了
    set now(video){
        // 如果要播放新的视频：先判断是否
        if(this.isExtraEnded)return false;
        if(this.isTimeUp){
            // 已经超时，不更新？
        }
        super.now=video;

    }
    // 移动一个序号:如果已经超时并完成播放，不再返回idxNext并导致next都为false
    getIdxShift(direction=1){
        return this.isExtraEnded ? false : super.getIdxShift(direction);
    }
    // STATUS_LIST
    // STATUS_VIDEO
    // STATUS_TIMER    
    // STATUS_RESTING

    //播放列表管理
    clean(){}
    addByCollection(){}
    add(listVideos){}
    del(listVideos){}
    update(inData){
        this.obj=inData;
        if(!inData.list)debugger
        return this.obj;
    }
    swap(){}
    
    skip(direction=1){
        // 判断是否符合更换的条件
        // 如果要播放新的视频：先判断是否
        if(this.isExtraEnded)return false;
        if(this.isTimeUp){
            // 已经超时，不更新？
            return false;
        }
        let videoTarget=false;
        // 查找playlist
        videoTarget=direction==1?this.next:this.prev;
        if(videoTarget){
            // 加载下一个src&load
            this.now=videoTarget;
            return this.now;
            // play            
        }else return false;
        return false;
    }
    // prev(){return this.skip(-1)};
    // next(){return this.skip(1)};
    
    //播放控制
    // return ObjVideo
    load(objMedia){
        // this.$player.src=objMedia.src;
        // this.$player.load();
    }
    // 普通播放;
    play(){
        if(!this.isResting && this.now && this.resume()){
            this.now.paused=false;
            return this.now;
        }else{
            console.warn(`[Controller]<play>失败原因:`,`isResting=${this.isResting}`,`isTimeUp=${this.isTimeUp}`,"nowVideo",this.now)
            return false;
        }
    }
    // 继续timerPlay
    resume(){
        // this.$player.play().then(res=>{
        //     console.log(`[ControllerPlayer]$player is played`)
        // }).catch(e=>{
        //     let error=e.message;
        //     console.error(`[ControllerPlayer]$player.play()错误：`,e.message)
        //     // debugger;
        // })
        // 播放即计时；计时器会自动通知前端
        this.timerPlay = this.timerPlay || this.resetTimerPlay(this.timePlay);
        // 前端resume;前端loaddata后play；前端playExtra
        if(!this.timerPlay.isEnded){
            this.timerPlay.start();
            return true;
        }else{
            return false;
        }
    }
    // 判断是否播放结尾;
    playExtra(){
        // 允许额外播放
        this.isExtraPlayEnabled=true;
        if(this.now && !this.isExtraEnded){
            this.now.paused=false;
            return this.now;
        }else{
            return false;
        }
    }
    pause(){
        // 暂停则暂停计时；计时器会自动通知前端
        this.timerPlay = this.timerPlay || this.resetTimerPlay(this.timePlay);
        this.timerPlay.pause();
        if(this.now){
            this.now.paused=true;
            return this.now;
        }else{
            return false;
        }
    }
    
    // 添加一个新的时间控制器
    resetTimerPlay(strTimeTotal,timeInteralCycle=1000){
        const that=this;
        if(isNaN(strTimeTotal)){
            debugger;
        }
        if(that.timerPlay){
            // 记录最后一次的播放时长
            that.timePlay=that.timerPlay.timeTotalMillsec;
            that.timerPlay.kill();
        }
        that.timerPlay=new TimerDispatcher(strTimeTotal,timeInteralCycle);
        // 记录播放时长
        that.timePlay=that.timerPlay.timeTotalMillsec;

        const timer=that.timerPlay;
        function eTimer(e){
            Promise.resolve(that.cbTimerPlay && that.cbTimerPlay("PLAY",e.event,timer)).then(res=>{

            }).catch(err=>{
                debugger
            })
        }
        timer.addEventListener(TimerDispatcher.TIME_START,eTimer)
        timer.addEventListener(TimerDispatcher.TIME_PROGRESS,eTimer)
        timer.addEventListener(TimerDispatcher.TIME_OUT,eTimer)
        // timer.addEventListener(TimerDispatcher.TIME_PAUSE,(e)=>{
        //     let timer=e.target // this==timerDispatcher
        //     that.cbTimerPlay && that.cbTimerPlay("PLAY",e.event,timer);
        // })
        timer.addEventListener(TimerDispatcher.TIME_PROGRESS,eTimer)
        // if(that.isResting)timer.start();
        return timer;
    }
    // 重设一个新的休息时间控制器：更新总时间&重新计时
    resetTimerResting(strTimeTotal,timeInteralCycle=1000){
        const that=this;
        if(that.timerResting){
            // 记录最后的休息时长
            that.timeResting=that.timerResting.timeTotalMillsec;
            that.timerResting.kill();
        }
        that.timerResting=new TimerDispatcher(strTimeTotal,timeInteralCycle);
        // 记录最后的休息时长
        that.timeResting=that.timerResting.timeTotalMillsec;
        
        const timer=that.timerResting;
        function eTimer(e){
            Promise.resolve(that.cbTimerResting && that.cbTimerResting("RESTING",e.event,timer)).then(res=>{

            }).catch(err=>{
                debugger
            })
        }
        timer.addEventListener(TimerDispatcher.TIME_START,eTimer)
        timer.addEventListener(TimerDispatcher.TIME_PROGRESS,eTimer)
        timer.addEventListener(TimerDispatcher.TIME_PAUSE,eTimer)
        timer.addEventListener(TimerDispatcher.TIME_OUT,eTimer)
        timer.addEventListener(TimerDispatcher.TIME_OUT,(e)=>{
            // 时间结束就可以恢复播放了;
            that.readyToPlay(that.timePlay);
        })
        // if(that.isExtraEnded)timer.start();
        return timer;
    }
    // 开始休息:停止播放计时器（通知前端）
    restNow(inStrTime){
        // 通知停止播放:后面返回事件+objVideo
        if(this.now)this.now.paused=true;
        // 保存播放进度？
        
        // 停止播放计时器
        this.timerPlay && this.timerPlay.stop();//stop并没有结束计时器;
        
        const timerResting=this.resetTimerResting(inStrTime || this.timeResting);
        // 强制开始
        this.isResting=true;
        return {
            objVideo:this.now,
            objTimerResting:this.timerResting && this.timerResting.obj,
            objTimerPlay:this.timerPlay && this.timerPlay.obj,
        }
    }
    // 开始可以播放:停止休息计时器（通知前端）新建或
    readyToPlay(inStrTime){
        if(!inStrTime)debugger;
        // 通知停止播放:后面返回事件+objVideo
        if(this.now)this.now.paused=true;
        const timerPlay=this.resetTimerPlay(inStrTime);
        // 暂停休息计时
        this.isResting=false;

        return {
            objTimerResting:this.timerResting && this.timerResting.obj,
            objTimerPlay:this.timerPlay && this.timerPlay.obj,
            objVideo:this.now,
        }
    }
    get isResting(){
        return this.timerResting ? this.timerResting.isTiming : false;
    }
    set isResting(v){
        if(v){
            // 开始休息时间
            this.timerResting = this.timerResting || this.resetTimerResting(this.timeResting);
            this.timerResting.start();
        }else{
            this.timerResting = this.timerResting || this.resetTimerResting(this.timeResting);
            this.timerResting.stop();
        }
    }
    get isTimeUp(){
        return this.timerPlay?this.timerPlay.isEnded:false;
    }
    // 是否允许额外播放完成
    get isExtraPlayEnabled(){ return this.__isExtraPlayEnabled; }
    set isExtraPlayEnabled(v){
        if(!v){
            // 如果正在播放，停止
            if(this.now && this.isTimeUp)this.now.paused=true;
        }
        
        this.__isExtraPlayEnabled=v;
    }
    // 是否正在额外播放
    get isExtraPlaying(){
        return this.isExtraPlayEnabled && this.isTimeUp && this.now && !this.now.played;
    }
    get isExtraEnded(){
        return this.isExtraPlayEnabled && this.isTimeUp && this.now && this.now.played;
    }

    get isExtraLoop(){}
    transDataToObj(src,tar){
        if(src && src.timePlay)tar.timePlay=src.timePlay;
        if(src && src.timeResting)tar.timeResting=src.timeResting;
        tar.timeInteralCycle=src.timerInternalSync;
        tar.isExtraPlayEnabled=src.isExtraPlayEnabled;
        return tar;
    }
    get obj(){
        let tar=super.obj;
        const src=this;
        tar=this.transDataToObj(src,tar);
        // 播放状态:计算值不保存
        tar.isResting=src.isResting;
        tar.isTimeUp=src.isTimeUp;
        tar.isExtraPlaying=src.isExtraPlaying;
        tar.isExtraEnded=src.isExtraEnded;
        return tar;      
    }
    set obj(src){
        super.obj=src;
        this.transDataToObj(src,this);
    }
    // // 播放器事件
    // eVideo(e){        
    //     const event=super.eVideo(e);
    //     // 单个视频播放结束
    //     if(event=="ended"){
    //         // 考虑是否下一个
    //         this.next();
    //     }
    //     return event;
    // }
    checkStatusClientPlayer(e){
        const manager=this;
        const event=e.data.event || e.event;

        // 要发给客户端命令？
        const res={
          event:false,
          data:{},
          target:"",
        }
        const vDataClient=e.data;
        const srcClientPlayerNow=vDataClient.src;
        // 同步视频播放状态
        let videoClientPlayerNow=manager.findBySrc(srcClientPlayerNow);
        if(!videoClientPlayerNow){
          debugger;
          console.warn("[Controller]客户端上传src列表中没找到",srcClientPlayerNow,manager.length)
          return;
        }
        // 同步
        // TODO:处理seek的情况
        videoClientPlayerNow.played=vDataClient.ended;
        videoClientPlayerNow.ended=vDataClient.ended;
        videoClientPlayerNow.paused=vDataClient.paused;
        videoClientPlayerNow.volume=vDataClient.volume;
        // 单个视频播放结束
        if(event=="ended"){
            // videoClientPlayerNow.played=true;
            // 考虑是否下一个
            res.event="UPDATE_STATUS";
            res.data.objVideo=manager.next;
            // 这里开启休息?
            //   if(!res.data.objVideo || manager.isTimeUp)debugger;
            if(manager.isExtraEnded){
                // manager.isResting=true;
                manager.restNow();
            }else if(!res.data.objVideo)debugger;
        }
        
        if(event=="loadeddata"){
            res.event="UPDATE_STATUS";
            res.target="*";
        }else{
            // 播放时间只在这些情况同步
            videoClientPlayerNow.timePlayback=vDataClient.currentTime;
            videoClientPlayerNow.currentTime=vDataClient.currentTime;
            videoClientPlayerNow.duration=vDataClient.duration;
        }
    

        // 视频正在播放
        if(event=="playing" || event=="pause" || event=="play" || event=="loadeddata" || event=="timeupdate"){
            // 通知其他人
            // videoClientPlayerNow.isNow=true;
            manager.now=videoClientPlayerNow; //只改变了__idxNow 和 played=false
            //当播放准备开始时(之前被暂停或者由于数据缺乏被暂缓)被触发
            // 播放即计时；计时器会自动通知前端开始计时
            if(event=="playing" || event=="play"){
                const resPlay=manager.resume();
            }
            // 暂停则暂停计时；计时器会自动通知前端恢复当前计时
            if(event=="pause"){
                const resPause=manager.pause();
            }
            // 添加到结果
            res.data.objVideo=videoClientPlayerNow;
            if(event=="timeupdate"){
                res.event="UPDATE_STATUS";
                res.target="*";
            }else{
                res.data.objPlaylist=manager.obj;//播放列表
            }
        }
        return res;
    }
}

module.exports={
    ControllerPlaylist
} 
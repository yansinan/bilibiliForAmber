/*
 * @Author: dr 
 * @Date: 2022-05-30 05:49:41 
 * @Last Modified by: dr
 * @Last Modified time: 2022-06-05 05:56:38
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
        return arr;
    }
    get playlist(){return this};//ArrPlaylist
    // cntPlay=0;//播放次数
    // maxCntPlay=0;//最大播放次数
    dateLastPlayed=false;//Date
    // 播放计时器
    timerPlay=false;
    cbTimerPlay=false;
    // 休息计时器
    timeResting=1000*60*60*1.5;//默认1.5小时
    timerResting=false;
    cbTimerResting=false;
    //与服务器同步频率
    timerInternalSync=false;

    nowVideo=false;
    // 强制选择某一个
    set now(video){
        // 如果要播放新的视频：先判断是否
        if(this.isExtraEnded)return;
        if(this.isTimeUp){
            // 已经超时，不更新？
        }
        super.now=video;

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
    
    prev(){}
    // next(){
    //     // 判断是否符合更换的条件

    //     // 查找playlist
    //     let videoNext=this.playlist.next
    //     if(videoNext){
    //         // 加载下一个src&load
    //         this.load(videoNext)
    //         // play            
    //     }else debugger;
    //     return videoNext;
    // }
    
    //播放控制
    // return ObjVideo
    load(objMedia){
        // this.$player.src=objMedia.src;
        // this.$player.load();
    }
    play(video){
        
    }
    playNow(){
        // this.$player.play().then(res=>{
        //     console.log(`[ControllerPlayer]$player is played`)
        // }).catch(e=>{
        //     let error=e.message;
        //     console.error(`[ControllerPlayer]$player.play()错误：`,e.message)
        //     // debugger;
        // })
        // 播放即计时；计时器会自动通知前端
        this.timerPlay = this.timerPlay || this.resetTimerPlay(1000*10);
        this.timerPlay.start();
    }
    pause(){}
    pauseNow(){
        // 暂停则暂停计时；计时器会自动通知前端
        this.timerPlay = this.timerPlay || this.resetTimerPlay(1000*10);
        this.timerPlay.pause();
    }
    
    // 添加一个新的时间控制器
    resetTimerPlay(strTimeTotal,timeInteralCycle=1000){
        const that=this;
        if(that.timerPlay)that.timerPlay.kill();
        that.timerPlay=new TimerDispatcher(strTimeTotal,timeInteralCycle);
        function eTimer(that,e,timer){
            Promise.resolve(that.cbTimerPlay && that.cbTimerPlay("PLAY",e.event,timer)).then(res=>{

            }).catch(err=>{
                debugger
            })
        }
        that.timerPlay.addEventListener(TimerDispatcher.TIME_OUT,(e)=>{
            let timer=e.target;// this==timerDispatcher
            // 通知停止播放
            
            // 通知客户端同步时间
            eTimer(that,e,timer);
        })
        // this.timerPlay.addEventListener(TimerDispatcher.TIME_PAUSE,(e)=>{
        //     let timer=e.target // this==timerDispatcher
        //     that.cbTimerPlay && that.cbTimerPlay("PLAY",e.event,timer);
        // })
        that.timerPlay.addEventListener(TimerDispatcher.TIME_PROGRESS,(e)=>{
            let timer=e.target;// this==timerDispatcher
            eTimer(that,e,timer);
        })
        if(that.isResting)this.timerPlay.start();
        return that.timerPlay;
    }
    // 添加一个新的休息时间控制器
    resetTimerResting(strTimeTotal,timeInteralCycle=1000){
        const that=this;
        if(that.timerResting)that.timerResting.kill();
        that.timerResting=new TimerDispatcher(strTimeTotal,timeInteralCycle);
        function eTimer(that,e,timer){
            Promise.resolve(that.cbTimerResting && that.cbTimerResting("RESTING",e.event,timer)).then(res=>{

            }).catch(err=>{
                debugger
            })
        }
        that.timerResting.addEventListener(TimerDispatcher.TIME_OUT,(e)=>{
            let timer=e.target;// this==timerDispatcher
            // 通知停止播放
            
            // 通知客户端同步时间
            eTimer(that,e,timer);
        })
        that.timerResting.addEventListener(TimerDispatcher.TIME_PROGRESS,(e)=>{
            let timer=e.target;// this==timerDispatcher
            eTimer(that,e,timer);
        })
        if(that.isExtraEnded)this.timerPlay.start();
        return that.timerPlay;
    }
    get isResting(){
        return that.timerResting ? that.timerResting.isTiming : false;
    }
    set isResting(v){
        if(v){
            // 通知停止播放
            // this.stop();
            // 保存播放进度？
            
            // 停止播放计时器
            this.timerPlay && this.timerPlay.stop();//stop并没有结束计时器;
            // 开始休息时间
            this.timerResting = this.timerResting || this.resetTimerResting(this.timeResting);
            this.timerResting.start();
        }else{
            this.timerResting = this.timerResting || this.resetTimerResting(this.timeResting);
            this.timerResting.pause();
        }
    }
    get isTimeUp(){
        return this.timerPlay?this.timerPlay.isEnded:false;
    }
    get isExtraEnded(){
        return this.isTimeUp && this.now.isEnded;
    }

    get isExtraLoop(){}
    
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
}

module.exports={
    ControllerPlaylist
} 
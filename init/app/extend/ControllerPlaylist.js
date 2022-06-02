/*
 * @Author: dr 
 * @Date: 2022-05-30 05:49:41 
 * @Last Modified by: dr
 * @Last Modified time: 2022-06-02 11:37:17
 */
// 用于播放列表;
const {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection}  = require("./playlist");


class ControllerPlaylist extends ArrPlaylist{
    get playlist(){return this};//ArrPlaylist
    // cntPlay=0;//播放次数
    // maxCntPlay=0;//最大播放次数
    dateLastPlayed=false;//Date
    // 播放计时器
    timerPlay=false;
    // 休息计时器
    timerResting=false;
    //与服务器同步频率
    timerInternalSync=false;

    nowVideo=false;
    
    // STATUS_LIST
    // STATUS_VIDEO
    // STATUS_TIMER    
    // STATUS_RESTING
    constructor(){
        super("amber");
    }
    //播放列表管理
    clean(){}
    addByCollection(){}
    add(listVideos){}
    del(listVideos){}
    update(inData){
        this.playlist.obj=inData;
        if(inData.list)debugger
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
    play(){
        // this.$player.play().then(res=>{
        //     console.log(`[ControllerPlayer]$player is played`)
        // }).catch(e=>{
        //     let error=e.message;
        //     console.error(`[ControllerPlayer]$player.play()错误：`,e.message)
        //     // debugger;
        // })

    }
    pause(){}
    
    get isResting(){}
    get isTimeUp(){}
    get isExtra(){}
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

class ControllerPlaylistServer extends ControllerPlaylist{
    save(){

    }
    load(){
        
    }
}
module.exports={
    ControllerPlaylist,ControllerPlaylistServer
} 
/*
 * @Author: dr 
 * @Date: 2022-05-30 05:49:41 
 * @Last Modified by: dr
 * @Last Modified time: 2022-06-03 01:28:40
 */
// 用于播放列表;
const {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection}  = require("./playlist");

const MY_GROUP="amber"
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
const fs=require("fs");
const { throws } = require("assert");
// 处理服务器数据保存
class ControllerPlaylistServer extends ControllerPlaylist{
    static init(app,group){
        // const arr=super.init(group);
        const arr=new this();
        arr.id=group;
        if(app!=0 && app){
            arr.app=app;
            let isLoaded=arr.load();
        }
        return arr;
    }
    app=false;
    // 相对于upload下的路径
    get pathPlaylist(){ return `/data/${this.id}/playlist.json`; }
    // return false || {
    //  url:url.toString(),
    //  pathFile:pathFile.toString(),
    //  pathFolder:folder,
    //  isFileExist,
    //  isFolderExist,
    // }         
    get objPath(){return (this.app && this.app.files.checkPathSync(this.pathPlaylist)) || {}}

    // 保存
    save(){
        super.save();
        fs.writeFileSync(this.objPath.pathFile, this.json);
        console.log(`[ControllerPlaylistServer]<save>.idxNow:${this.idxNow}/${this.length}`);
    }
    // 读取
    load(inPathPlaylist){
        super.load(inPathPlaylist);
        if(this.objPath.isFileExist){
            // 如果有数据，则更新给对象;
            try{
                let dataPlaylist = JSON.parse(fs.readFileSync(this.objPath.pathFile, 'utf-8'));
                if(dataPlaylist){
                    this.update(dataPlaylist);
                    console.log(`[ControllerPlaylistServer]<load>.idxNow:${this.idxNow}/${this.length}`);
                }else{
                    throw new Error(`[ControllerPlaylistServer]<load>.json文件存在，读取或解析错误`);
                }
            }catch(e){
                debugger;
            }
        }
        return false;
    }
    // // 更新&实例化 列表
    // updateList(listVideos){
    //     update(inData){
    //         this.playlist.obj=inData;
    //         if(inData.list)debugger
    //     }
    // }
}
module.exports={
    ControllerPlaylist,ControllerPlaylistServer
} 
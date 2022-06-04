const {ControllerPlaylist}=require("./ControllerPlaylist");
const {
    // Timer,
    // TimerList,
    TimerDispatcher,
    // TimerPlay,
    // TimerRest
}  = require("./TimeManage");

const fs=require("fs");
const { throws } = require("assert");
// 处理服务器数据保存
class ControllerPlaylistServer extends ControllerPlaylist{
    static init(app,group){
        const arr=super.init(group);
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
    ControllerPlaylistServer,
    TimerDispatcher
} 
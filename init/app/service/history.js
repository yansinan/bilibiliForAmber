const Service = require('egg').Service;
const fs = require('fs')

// 用于播放列表;
const {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection} = require("../extend/playlist");
class User{
    name="";
    id="";
    role="";
    constructor(inData){
        Object.assign(this,inData);
    }
}
class History{
    name="";
    id="";
    dateCreated=new Date();
    dateUpdate=new Date();
    list=[];//元素是RecordHistory
    constructor(id){
        this.id=id;
        this.name=id;
    }
    update(inData){
        Object.assign(this,inData);
        this.dateUpdate=new Date();
        delete this.list;
        this.list=inData.list.map(v=>(new RecordHistory(v.user,v.data)))
        return this;
    }
}
class RecordHistory{
    user=false;
    date=new Date();
    data={}
    constructor(user,inData){
        this.user=new User(user);
        this.data=new ObjCollection(inData);
    }
}
class UserService extends Service {
    get pathRelativeJSONHistory(){
        let path="/data/history.json";
        return path;
    }
    get pathJSONHistory(){
        let path=this.service.files.joinPublic(this.pathRelativeJSONHistory);
        return path;
    }
    // // 如果成功获取，就保存到搜索历史
    // // user:{id,role}
    // // bvid：b站链接
    // async addFavoriteCollection(user,inData){
    //     let record=new RecordHistory(inData);
    //     let listHistory = await this.service.files.cacheJSON(pathJsonHistory,{tar:this,fun:addHistory, params:[pageData] },true,isUpdateAfter);
    
    // }
    // // user:{id,role}
    async getHistory(name="amber"){
        let history = new History(name);

        if(this.service.files.existsSync(this.pathRelativeJSONHistory)){
            let dataHistory = JSON.parse(fs.readFileSync(this.pathJSONHistory, 'utf-8'));
            history.update(dataHistory);
        }
        return history;
    }
    // // user:{id,role}
    // // inData:记录内容
    async addHistory(user,inData){
        let history=await this.getHistory(user);

        let record=new RecordHistory(user,new ObjCollection(inData));
        history.list.push(record);

        // 写入缓存目录:TODO错误处理
        let jsonData=JSON.stringify(history);
        fs.writeFileSync(this.pathJSONHistory, jsonData);
        
        return history;
    }
}
module.exports = UserService;
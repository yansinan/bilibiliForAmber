/*
 * @Author: dr 
 * @Date: 2022-05-30 05:53:48 
 * @Last Modified by: dr
 * @Last Modified time: 2022-06-02 22:36:50
 */
'use strict';
const url = require("url");
// const shortid = require('shortid');
const fs=require("fs");
const path=require("path");

const moment = require("moment");

class ObjMedia{
    src="";
    title="";
    poster="";
    idx=1;
    poster="";
    // 临时测试,没想好
    autoplay=true;

    constructor(inData){
        let data=inData.curData || inData.listData || inData.data || inData;
        if(data){
            this.poster=data.cover || data.pic || data.first_frame || data.poster;
            if(this.poster){
                let urlPic=this.poster.split("?url=")[1];
                if(!urlPic)this.poster=`/api/proxy?url=${this.poster}`;
            }
            this.title=data.title || data.part;
            this.page=data.page || data.idx || 1;
            this.src=data.src;

        }
    }
    // get poster(){return this.#poster && this.#poster!=""?`/proxy/?url=${this.#poster}`:""}
}
class ObjCollection extends ObjMedia{
    list=[]
    ids={}
    // inData{curData,ids,listData.pages}
    constructor(inData){
        super(inData);
        // ids
        this.ids=inData.ids || {};
        
        // 补全src
        if(!this.src)this.src=this.getSrc(1);
        let list=(inData.listData && inData.listData.pages?(inData.listData.pages):false) || inData.pages || inData.list;

        if(list){
            this.list=list.map((v,idx,arr)=>{
                let video=new ObjVideo(v);
                if(!video.src || video.src==""){
                    video.src=this.getSrc(idx+1);
                }
                return video;
            })
        }
    }
    get bvid(){return this.ids.bvid || "no_bvid"}
    getSrc(p){
        return "/api/video/"+this.bvid+"?p="+p+"&qn=16"
    }
}

class ObjVideo extends ObjMedia{
    href="";//访问地址
    link="";//外站链接

    timePlayback=0;
    volume=1;//0-1
    played=false; //至少完整播放过一遍
    // isNow=false;
    constructor(inData){
        super(inData);

    }
    // 重置播放记录:
    resetPlay(){
        this.played=false;
        this.timePlayback=0;
    }
    eChangePlayStatus(e){
        
    }

}


class ArrPlaylist extends Array{
    id=false;
    name="";
	__idxNow=0;
    __isSingle=false;
    __isRandom=false;
    __isLoop=false;
    findIndexBy(key,value){ return this.findIndex(v=>(v[key]==value));}
    findBy(key,value){ return this.find(v=>(v[key]==value));}
	findByTitle(inTitle){ return this.findBy("title",inTitle); }
	findBySrc(inSrc){return this.findBy("src",inSrc);}
    // 移动一个序号
    getIdxShift(direction=1){
        direction=direction == 1 ? 1 : -1;
        // 确定各种设置，确实播放完毕
        if(this.isEnd)return false;
        let idxShift=this.idxNow;
        if(this.isRandom){
            idxShift=this.idxRandom;
        }else if(!this.isSingle){ // 循环或顺序播放：下一个
            idxShift = (this.idxNow+ (this.length+direction) ) % this.length;
        }
        // 只有一个且循环 || (循环&&isSingle)
        if(this.idxNow==idxShift){
            // 重置播放时间
            this[idxShift].resetPlay();
        }        
        return idxShift;
    }
    
	get prev(){return this.idxPrev && this[this.idxPrev] ? this[this.idxPrev] : false};
    get idxPrev(){return this.getIdxShift(-1)}
	get next(){return this.idxNext && this[this.idxNext] ? this[this.idxNext] : false};
    get idxNext(){return this.getIdxShift(1)}
    // 第一个参数是id：属于谁
    // 第二个参数是初始化用的数组
    constructor(id,inDataObject=[]){
        super();
        this.id=id;
        // 检查服务器是否有文件记录
        // pageData.navigation = await this.service.uploadFiles.cacheJSON(`${(process.cwd() + '/app/public')}/cache/objNavigation.json`,{tar:this,fun:ctx.helper.reqJsonData, params:['contentCategory/getList', payload] },true,isUpdateAfter);
        // this.list=inList;
        // inList.forEach(video=>{
        //     this.push(new ObjVideo(video))
        // })
    }
    // 当前视频以及信息{idx,video}
	get idxNow(){
        // let idx=this.findIndex((v,idx,arr)=>{
        //     return v.isNow;
        // })
        // return idx!=-1 ? idx : 0;
        return this.__idxNow==-1 ? 0 : this.__idxNow;
    }
    set idxNow(idx){
        let video=this[idx]
        if(video)this.now=this[idx];
    }
	get now(){
        return this[this.idxNow];
    }
    // 强制选择某一个
    set now(video){
        let videoFound=false;
        // 清除正在播放记录？
        let idxFound=0;
        for( let k in video){
            idxFound=this.findIndexBy(k,video[k]);
            if(idxFound!=-1){
                videoFound=this[idxFound]
                if(videoFound)break
            }
        }
        if(videoFound){
            // // 因为循环忽略played,所以如果不是循环
            // if(!this.isLoop || this.isSingle) videoFound.resetPlay();
            // if(this.isRandom && videoFound.played)
            // videoFound.resetPlay();
            // videoFound.isNow=true;
            videoFound.played=false;
            this.__idxNow=idxFound;
        }else debugger //不在播放列表，应该添加到播放列表？
    }
    // 随机序号
    get idxRandom(){
        let idxRandom=false;
        // 优先没有播放记录的
        let listNeverPlayed=this.filter((v,idx,arr)=>(v.timePlayback==0))
        if(listNeverPlayed.length>=1)idxRandom=Math.round(Math.random()*listNeverPlayed.length-1);
        else{
            let listNeverFinished=this.filter((v,idx,arr)=>(!v.played))
            if(listNeverFinished.length>=1)idxRandom=Math.round(Math.random()*listNeverFinished.length-1);
            else if(this.isLoop && this.length>=1)idxRandom=Math.round(Math.random()*this.length-1);
        }
        return idxRandom;
    }
    // 播放列表结束:非空列表(循环：false ：（不循环=顺序播放最后一个:随机=所有都完整播放过)
    get isEnd(){
        let isEnd=this.isLast;
        // 随机的不考虑是否列表最后,而是计算是否都播放完成；
        if(this.isRandom){
            let videoNeverFinished=this.find(v=>(v.played==false));
            isEnd=videoNeverFinished ? false : true;
        }
        return isEnd;
    }
    // 播放列表结尾？
    get isLast(){
        let isEmpty= this.length==0;
        let isLast= this.length==this.idxNow+1;
        if(isEmpty){
            isLast=true;
        }else{//列表有内容
            // 循环就没有结束
            if(this.isLoop)isLast=false;
        }
        return isLast;
    }
	get isSingle(){return this.__isSingle}
    set isSingle(v){
        // 单个循环和random互斥
        this.__isSingle=v;
        if(v)this.isRandom=false;
    }
    get isRandom(){return this.__isRandom}
    set isRandom(v){
        // 单个循环和random互斥
        this.__isRandom=v;
        if(v)this.isSingle=false;
    }
	get isLoop(){return this.__isSingle;}
    set isLoop(v){this.__isLoop=v;}
    get json(){
        return JSON.stringify(this.obj)
    }
    get obj(){
        const data=this;
        let obj={
            list:JSON.parse(JSON.stringify(this)),

            id:data.id,
            name:data.name,
            idxNow:data.idxNow,
            
            // 播放状态相关
            // now:data.now,
            isSingle:data.isSingle,
            isLoop:data.isLoop,
            isRandom:data.isRandom,
        }
        return obj      
    }
    set obj(v){
        const data=v;
        let obj={
            id:data.id,
            name:data.name,            
            // 播放状态相关
            // now:data.now,
            isSingle:data.isSingle,
            isLoop:data.isLoop,
            isRandom:data.isRandom,
        }
        Object.assign(this,obj);
        this.idxNow=data.idxNow;
        // this.list=data.list;
        this.splice(0,this.length,...data.list.map(video=>(new ObjVideo(video))));
    }
    // set list(inList){

    //     debugger;
    //     inList=inList || [];
    //     this.splice(0,this.length,...inList.map(video=>(new ObjVideo(video))));
    // }
}


module.exports = {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection};
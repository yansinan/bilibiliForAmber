/*
 * @Author: dr 
 * @Date: 2022-05-30 05:53:48 
 * @Last Modified by: dr
 * @Last Modified time: 2022-06-09 05:06:33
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

// 支持prev,next的数组
class ArrShiftable extends Array{
	__idxNow=0;
    getIdxShift(direction=1){
        direction=direction == 1 ? 1 : -1;
        let idxShift= (this.idxNow+ (this.length+direction) ) % this.length;      
        return idxShift;
    }
    get prev(){return this.idxPrev && this[this.idxPrev] ? this[this.idxPrev] : false};
    get idxPrev(){return this.getIdxShift(-1)}
	get next(){return this.idxNext && this[this.idxNext] ? this[this.idxNext] : false};
    get idxNext(){return this.getIdxShift(1)}
    // 当前视频以及信息{idx,video}
	get idxNow(){
        return this.__idxNow==-1 ? 0 : this.__idxNow;
    }
    set idxNow(idx){
        let video=this[idx]
        if(video)this.now=this[idx];
    }
	get now(){
        return this[this.idxNow];
    }
    set now(v){
        let videoFound=false;
        // 清除正在播放记录？
        let idxFound=this.findIndex((k)=>(v==k));
        if(idxFound!=-1){
            videoFound=this[idxFound]
        }
        if(videoFound){
            this.__idxNow=idxFound;
        }else debugger //不在播放列表，应该添加到播放列表？
    }
}
// 可分段的数组
// set lengthSection
// set idxSectionNow
class ArrIterable extends ArrShiftable{
    __idxSectionNow=0;//取值 0-(cntSections-1)
    __lengthSection=0;//取值 1-length
    get lengthSection(){
        return this.__lengthSection==0?this.length:Math.min(this.length,Math.max(1,this.__lengthSection));
    }
    set lengthSection(v){
        if(isNaN(v)){
            debugger;
            return;
        }
        this.__lengthSection=Math.max(v,1);
        this.__lengthSection=Math.min(this.__lengthSection,this.length);
    }
    // 分段总数
    get cntSections(){//取值0-this.length
        return Math.max(0,Math.ceil(this.length/this.lengthSection));
    }
    get idxSectionNow(){
        let idxSectionNow= Math.max(0,Math.floor(this.idxNow / this.lengthSection))
        return Math.max(0,Math.min(idxSectionNow,this.cntSections));
        // return Math.max(0,Math.min(this.__idxSectionNow,this.cntSections));
    }
    set idxSectionNow(v){
        if(isNaN(v)){
            debugger;
            return;
        }
        this.__idxSectionNow=Math.max(v,0);
        this.__idxSectionNow=Math.min(this.__idxSectionNow,this.cntSections-1);
        // 计算分段对idxNow的影响:如果分段变化后，当前元素不在分段内，就重新计算新的相对位置；
        this.idxNow=this.getIdxShift(0);
    }
    // 移动一个序号
    getIdxShift(direction=1){
        direction=direction == 1 ? 1 : -1;
        let idxShift = this.__idxSectionNow*this.lengthSection + (this.idxNow+ (this.lengthSection+direction) ) % this.lengthSection;   
        return idxShift;
    }
}

class ArrPlaylist extends ArrIterable{
    static init(id,inDataObject=[]){
        const arr=new this();
        arr.id=id;
        return arr;
    }
    id=false;
    name="";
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
            // idxShift = (this.idxNow+ (this.length+direction) ) % this.length;
            idxShift= super.getIdxShift(direction);
        }
        // 只有一个且循环 || (循环&&isSingle)
        if(this.idxNow==idxShift){
            // 重置播放时间
            this[idxShift].resetPlay();
        }        
        return idxShift;
    }
    // 保存，读取
    save(){}
    load(){}
	// get prev(){return this.idxPrev && this[this.idxPrev] ? this[this.idxPrev] : false};
    // get idxPrev(){return this.getIdxShift(-1)}
	// get next(){return this.idxNext && this[this.idxNext] ? this[this.idxNext] : false};
    // get idxNext(){return this.getIdxShift(1)}
    // // 当前视频以及信息{idx,video}
	// get idxNow(){
    //     // let idx=this.findIndex((v,idx,arr)=>{
    //     //     return v.isNow;
    //     // })
    //     // return idx!=-1 ? idx : 0;
    //     return this.__idxNow==-1 ? 0 : this.__idxNow;
    // }
    // set idxNow(idx){
    //     let video=this[idx]
    //     if(video)this.now=this[idx];
    // }
	get now(){ return super.now; }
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
            // 判断是否有变化，有变化则保存playlist
            if(this.__idxNow!=idxFound)this.save();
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
	get isLoop(){return this.__isLoop;}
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
            length:this.length,
            // 播放状态相关
            // now:data.now,
            isSingle:data.isSingle,
            isLoop:data.isLoop,
            isRandom:data.isRandom,
        }
        // 分段模式
        obj.lengthSection=this.lengthSection;
        obj.idxSectionNow=this.idxSectionNow;
        obj.cntSections=this.cntSections;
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
        this.list=data.list;
        if(this[this.__idxNow])this.__idxNow=data.idxNow;
        else debugger;
        // 分段模式
        if(data.lengthSection)this.lengthSection=data.lengthSection;
        if(data.idxSectionNow)this.idxSectionNow=data.idxSectionNow;
    }
    set list(inList){
        inList=inList || [];
        this.splice(0,this.length,...inList.map(video=>(new ObjVideo(video))));
    }
}


module.exports = {ArrShiftable,ArrPlaylist,ArrIterable,ObjVideo,ObjMedia,ObjCollection};
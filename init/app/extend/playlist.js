/*
 * @Author: dr 
 * @Date: 2022-05-30 05:53:48 
 * @Last Modified by: dr
 * @Last Modified time: 2022-05-31 05:13:14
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
    href="";
    link="";

    timePlayback=false;
    volume=1;//0-1
    played=false;
    isNow=false;
    constructor(inData){
        super(inData);

    }

    eChangePlayStatus(e){
        
    }

}


class ArrPlaylist extends Array{
    id=false;
    name="";
	
	findByName(inName){

    }
	findBySrc(inSrc){

    }
	prev(){

    }
	next(){

    }
    constructor(id){
        super();
        this.id=id;
        // 检查服务器是否有文件记录
        // pageData.navigation = await this.service.uploadFiles.cacheJSON(`${(process.cwd() + '/app/public')}/cache/objNavigation.json`,{tar:this,fun:ctx.helper.reqJsonData, params:['contentCategory/getList', payload] },true,isUpdateAfter);

    }
	get now(){ return false; }
	
	get isSingle(){}
	get isLoop(){}
    get isRandom(){}
    get json(){
        let obj={
            list:JSON.parse(JSON.stringify(this)),

            id:this.id,
            name:this.name,
            // 播放状态相关
            now:this.naow,
            isSingle:this.isSingle,
            isLoop:this.isLoop,
            isRandom:this.isRandom,
        }
        return JSON.stringify(obj)
    }
}

module.exports = {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection};
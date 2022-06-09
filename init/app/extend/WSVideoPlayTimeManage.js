/*
 * @Author: dr 
 * @Date: 2022-05-30 06:16:35 
 * @Last Modified by: dr
 * @Last Modified time: 2022-06-09 05:40:41
 */
'use strict';
const url = require("url");
// const shortid = require('shortid');
const fs=require("fs");
// const path=require("path");
const moment = require("moment");

// 用于网站前后端的ws客户端
const {WSWebsiteClient,WSClientWrapper} = require('./websocket');
// 用于播放列表;
const {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection} = require("./playlist");
const {ControllerPlaylistServer,TimerDispatcher}  = require("./ControllerPlaylistServer.js");

// 用于发送信息
const {WSMsg} = require("./WSMsg");
// WSWebsiteClient
class WSVideoPlayTimeManage extends WSWebsiteClient{
  // 启动时初始化playerManager
  static getServer(app,server){
    super.getServer(app,server);
    const wsWrapper=this;
    // const {app}=wsWrapper;

    // 服务器初始化播放列表
      // 如果app中没有列表，初始化一个播放列表：
    // 优先使用app中的对象 TODO：针对单用户模式，将来需要修改
    if(!app.playManager){
      app.playManager = ControllerPlaylistServer.init(app,wsWrapper.id);
      // 添加回调函数
      async function cbTimer(nameTimer,event,timer){
        console.log(`[ControllerPlaylist.cbTimer][${nameTimer}(${event})].percent=>${timer.percent}%`);
        // 通知客户端同步时间
        const objDataToSend=WSMsg.msgTo("server","*",{timer:timer.obj,event:event},"SERVER_RETURN_TIMER_"+nameTimer.toUpperCase());
        wsWrapper.broadcastTo("*",objDataToSend);
      }
      app.playManager.cbTimerPlay=cbTimer;
      app.playManager.cbTimerResting=cbTimer;
  
    }
  }
  static eConnected(ws,req){  //在connection事件中，回调函数会传入一个WebSocket的实例，表示这个WebSocket连接。
    // const ip = req.connection.remoteAddress;
    let wsWrapper=new WSVideoPlayTimeManage(ws,req);
    wsWrapper.addListener("STATUS_CLIENT_PLAYER",wsWrapper.eStatusClientPlayer)
  }

  // // 消息处理：分为eBinaryMessage  eTextMessage
  // eTextMessage(inMessage,isBinary){
  //   const {ws,wsWrapper,message}=super.eTextMessage(inMessage,isBinary);

  //   // 任一方上线，互相通知
  //   if(ws.wrapper.role=="parent" || ws.wrapper.role=="video"){
  //     // 调整数据,message is Buff
  //     let {dataSent,listClientsSent}=wsWrapper.broadcastTo("*",message);
  //     console.log(`[SERVER] Received from '${ws.wrapper.id}.${ws.wrapper.role}':`,JSON.parse(dataSent).data,`,to cliets:[${listClientsSent.map(v=>(v.id)).join(",")}]`)
  //   }
  // }
  // 如果命令是一个存在的功能函数，则执行它；
  checkCommand(inMsg){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    let objFunction=super.checkCommand(inMsg);
    if(objFunction){
      // objFunction.fun(objFunction.params)
      let resFun=objFunction.fun.call(this,...(objFunction.params || []));//:TODO错误处理
      Promise.resolve(resFun).then(res=> {
        // res.event  res.data
        // 如果需要返回数据给客户端
        if(res && res.event){
          // wsWrapper.send(WSMsg.jsonTo("server",wsWrapper.id,res.data,res.event),{isBinary:false,fin:true},(e)=>{
          //   // e==undefined
          //   console.log(`[SERVER] Replied <${res.event}> to ${ws.wrapper.id}:`)
          // });//data可以是对象或者json字符串
          res.target=res.target || wsWrapper.id;
          const objDataToSend=WSMsg.msgTo("server",res.target,res.data,res.event);
          if(res.target!="*"){
            wsWrapper.send(objDataToSend,{isBinary:false,fin:true},(e)=>{
              // e==undefined
              console.log(`[SERVER][checkCommand] dispatch <${res.event}>(${Object.keys(res.data)}) to ${res.target}:`)
            })
          }else{
            wsWrapper.broadcastTo("*",objDataToSend,res.event);
            console.log(`[SERVER][checkCommand] dispatch <${res.event}>(${Object.keys(res.data)}) to ${res.target}:`)
          }
        }
      }).catch(err=>{
        debugger;
        console.error(`[WSVideoPlayTimeManage]<checkCommand>.<${inMsg.data.command}>函数执行错误：`,err,objFunction.params);
        throw new Error(err);  
      })
    }
  }

  // 请求更新各客户端状态:
  // 返回：播放列表，所有客户端id,role是否在线
  async updateStatus(){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);

    // 获取收藏夹
    let resFavorites=await this.getFavorites();
    // 获取播放列表
    let resPlaylist=await this.getPlaylist();

    // 获取所有客户端状态：
    let listClients=this.getlistRoleMember("*");//返回所有成员列表;
    let listStatusClients=listClients.map(v=>({role:v.role,id:v.id,isAlive:v.isAlive}));
    // console.log(`[WSVideoPlayTimeManage]`,app.listFavorites && app.listFavorites.length,app.playManager && app.playManager.length);
    // 有列表但是没有当前视频是不应该的
    if(app.playManager.length && !app.playManager.now)debugger
    // 需要返回数据
    return this.helperReturnEvent({
      listFavorites:resFavorites.data, //收藏夹
      objPlaylist:app.playManager.obj, //播放列表
      listClients:listStatusClients, //客户端情况
      objVideo:app.playManager.now,//当前播放器中的视频状态
      objTimerPlay:app.playManager.timerPlay && app.playManager.timerPlay.obj,//当前播放计时器信息
      objTimerResting:app.playManager.timerResting && app.playManager.timerResting.obj,//当前播放计时器信息
    })
  }
  // 播放器端或管理端链接：创建或读取播放列表
  async getPlaylist(from){      
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    // 如果播放列表空
    if(app.playManager.length==0 && app.listFavorites ){
      let listDataFavoritesVideo=[...app.listFavorites[app.listFavorites.length-1].data.list]
      // app.listFavorites.map(favorite=>{
      //   listDataFavoritesVideo.push(...favorite.data.list);
      // })
      app.playManager.push(...listDataFavoritesVideo);
    }
    // 需要返回数据
    return this.helperReturnEvent(app.playManager.obj,"SERVER_RETURN_PLAYLIST")
  }
  async getFavorites(name="amber"){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);

    if(app.listFavorites){
      // 需要返回数据
      return this.helperReturnEvent(app.listFavorites,"SERVER_RETURN_FAVORITES")
    }
    else return {}; //没有数据时返回什么？
  }
  // // 搜索bvid下的视频清单
  async getCollection(bvid){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    // {
    //   status:200,
    //   data:pageData,
    //   dom:domListVideos,
    // }
    try{
      let resBVID=await app.curl(`http://wx.z-core.cn:4001/video/list/${bvid}`,{
        dataType: 'json',
      });
      if(resBVID.status!=200)throw new Error(`videoList接口返回status${resBVID.status}`)

      // 转换成ObjCollection  TODO:保存起来
      const objCollection=new ObjCollection(resBVID.data.data.objCollection);
      // 替换掉playlist
      app.playManager.list=objCollection.list;
      // 需要返回数据
      return this.helperReturnEvent(app.playManager.obj,"SERVER_RETURN_PLAYLIST")

    }catch(err){
      debugger;
      console.error(`[WSVideoPlayTimeManage]<getVideoList>.curl error：`,err)
      throw new Error(err);
    }
  }
  // 准备弃用：新的播放计时器:manager only
  async resetTimerPlay(){ debugger; }
  // 准备弃用：新的休息计时器
  async resetTimerReststing(inTimeResting){debugger}
  // 强制现在休息：新的休息计时器:manager || player
  async restNow(inTimeResting){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    const dataReturn=manager.restNow(inTimeResting || manager.timeResting);
    // 需要返回数据
    return this.helperReturnEvent(dataReturn,"UPDATE_STATUS","*");
  }
  // 可以准备播放了（需要输入播放时间）:manager only
  async readyToPlay(inTimePlay){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    if(!inTimePlay)debugger;
    const dataReturn=manager.readyToPlay(inTimePlay);
    // 需要返回数据
    return this.helperReturnEvent(dataReturn,"UPDATE_STATUS","*");
  }
  // 请求继续播放 
  async requestPlayExtra(){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    let resVideo=manager.playExtra();
    console.log(`[requestPlayExtra]请求额外播放resVideo=>`,resVideo)
    if(!resVideo)return;
    else return this.helperReturnEvent({objVideo:resVideo,objPlayList:manager.obj,event:"REQUEST_PLAY_EXTRA"},"UPDATE_STATUS","*")
  }
  async requestPlay(){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    let resVideo=manager.play();
    console.log(`[requestPlay]请求播放resVideo=>`,resVideo)
    if(!resVideo)return;
    else return this.helperReturnEvent({objVideo:resVideo,objPlayList:manager.obj,event:"REQUEST_PLAY"},"UPDATE_STATUS","*")
  }
  async requestPause(){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    let resVideo=manager.pause();
    console.log(`[requestPause]请求播放resVideo=>`,resVideo)
    if(!resVideo)return;
    else return this.helperReturnEvent({objVideo:resVideo,objPlayList:manager.obj,event:"REQUEST_PAUSE"},"UPDATE_STATUS","*")
  }
  //移动
  async requestSkip(direction=1){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    let resVideo=manager.skip(direction);
    console.log(`[requestSkip]请求播放resVideo=>`,resVideo)
    if(!resVideo)return{};
    else return this.helperReturnEvent({objVideo:resVideo,objPlayList:manager.obj,event:"REQUEST_PAUSE"},"UPDATE_STATUS","*")

  }
  async requestNext(){return this.requestSkip(1)};
  async requestPrev(){return this.requestSkip(-1)};

  // 改变分段播放，每段长度:only manager
  async setLengthSection(lengthSection){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    manager.lengthSection=lengthSection;
    let objPlaylist=Object.assign({},manager.obj);
    delete objPlaylist.list;
    return this.helperReturnEvent({objPlaylist,event:"setLengthSection"},"UPDATE_STATUS","*")
  }
  // 改变分段播放，当前分段:only manager
  async setIdxSectionNow(inIdxSectionNow){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    manager.idxSectionNow=inIdxSectionNow;
    let objPlaylist=Object.assign({},manager.obj);
    // delete objPlaylist.list;
    return this.helperReturnEvent({objVideo:manager.now,objPlaylist,event:"setIdxSectionNow"},"UPDATE_STATUS","*")
  }
  // 改变超时播放许可:only manager
  async setControllerExtraPlay(inBool){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    manager.isExtraPlayEnabled=inBool;
    let objPlaylist=Object.assign({},manager.obj);
    delete objPlaylist.list;
    return this.helperReturnEvent({objPlaylist,event:"setControllerExtraPlay"},"UPDATE_STATUS","*")
  }
  // 改变播放列表模式：循环、单个、顺序
  async requestControllerPlayMode(inData){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    for(let k in inData){
      manager[k]=inData[k];
    }
    let objPlaylist=Object.assign({},manager.obj);
    delete objPlaylist.list;
    return this.helperReturnEvent({objPlaylist,event:"requestControllerPlayMode"},"UPDATE_STATUS","*")
  }

  //  // "getPlayerNow"——获取当前视频
  // "setPlayerNow"——请求播放某个视频
  // "setPlayerPause"——请求暂停当前视频
  // "setPlayerNext"——请求服务器播放下一个视频
  // "setPlayerVolume"——请求服务器更新音量

  // "setPlayerLoop"——请求服务器调整播放模式
  // "setPlayerSingle"——请求服务器调整播放模式
  // "setPlayerRandom"——请求服务器调整播放模式
  // 播放器端或管理端链接：创建或读取播放列表
  // async setPlayerNow(srcVideo){      
  //   const {wsWrapper,app,ws,manager}=this.helperConst(this);
  //   // 前一个停止
  //   // if(manager.now)manager.now.pause=true;
  //   // 查找新的视频，空则实例化
  //   if(manager.length>0){
  //     const videoFind=manager.findBySrc(srcVideo);
  //     if(videoFind){
  //       manager.now=videoFind;
  //     }else{
  //       // 当前列表没有
  //       manager.now=new ObjVideo()
  //     }
  //   }
  //   // 后一个播放
  //   // 需要返回数据
  //   return this.helperReturnEvent(app.playManager.obj,"SERVER_RETURN_PLAYLIST")
  // }
  helperConst(){
    const wsWrapper=this;
    const {app,ws}=wsWrapper;
    const manager=app.playManager;
    return {wsWrapper,app,ws,manager,idClientFrom:wsWrapper.id};
  }
  helperReturnEvent(data,event="UPDATE_STATUS",inTarget){
    const obj={
      event,
      data,
    }
    if(inTarget)obj.target=inTarget;
    // 需要返回数据
    return obj;
  }
  // 服务器根据指令查找客户端触发的事件
  checkEvent(inMsg){
    let {isDispatched,isEvent}=super.checkEvent(inMsg);
    const wsWrapper=this;
    // TODO:这里判断不准确，把所有video的事件都处理到STATUS_CLIENT_PLAYER
    if(isEvent && wsWrapper.role=="video")isDispatched=this.emit("STATUS_CLIENT_PLAYER",inMsg);

    return {isDispatched,isEvent,strEvent:isEvent};
  }
  // 播放器端同步触发事件到服务器
  //"playing" //当播放准备开始时(之前被暂停或者由于数据缺乏被暂缓)被触发
  //"play" //当 paused 属性由 true 转换为 false 时触发 play 事件，事件触发原因一般为 play() 方法调用，或者 autoplay 标签设置。
  //"pause" //媒体进入暂停状态，最常见的是通过pause()方法来触发。 当pause() 触发时pause状态只改变1次，并且媒体的pause变成 true。
  //"ended" //达到了媒体的未尾或者没有更多可用的数据，将会引发一个ended事件
  //"volumechange"  
  //"loadeddata"  //the frame at the current playback position of the media has finished loading; often the first frame

  eStatusClientPlayer(e){
    const {wsWrapper,app,ws,manager}=this.helperConst(this);
    const event=e.data.event || e.event;
    // 要发给客户端命令？
    const res={
      event:false,
      data:{},
      target:wsWrapper.id,
    }
    const srcClientPlayerNow=e.data.src;
    let resManager=manager.checkStatusClientPlayer(e);
    Object.assign(res,resManager);
    
    const objDataToSend=WSMsg.msgTo("server",res.target,res.data,res.event);
    if(res.event && res.data.objVideo){
      if(res.target!="*"){
        wsWrapper.send(objDataToSend,{isBinary:false,fin:true},(e)=>{
          // e==undefined
          console.log(`[SERVER] Want <${res.event}>(${res.data.objVideo && res.data.objVideo.src}) to ${res.target}:`)
        })
      }else{
        wsWrapper.broadcastTo("*",objDataToSend,"event",res.event);

      }
    }
  }
}

  module.exports = {WSVideoPlayTimeManage};
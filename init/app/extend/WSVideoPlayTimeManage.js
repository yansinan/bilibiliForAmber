/*
 * @Author: dr 
 * @Date: 2022-05-30 06:16:35 
 * @Last Modified by: dr
 * @Last Modified time: 2022-06-02 11:18:08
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
const {ControllerPlaylist}=require("./ControllerPlaylist");
// 用于发送信息
const {WSMsg} = require("./WSMsg");
// import {WSMsg} from "../public/js/WSMsg.js";
// const { WSMsg } = await import("../public/js/WSMsg.js");
// WSWebsiteClient
class WSVideoPlayTimeManage extends WSWebsiteClient{
    // 启动时初始化playerManager
    static getServer(app,server){
      super.getServer(app,server);
      const wsWrapper=this;
      // const {app}=wsWrapper;

      // 服务器初始化播放列表
      // 优先使用app中的对象 TODO：针对单用户模式，将来需要修改
      if(!app.playManager){
        // 如果app中没有列表，初始化一个播放列表：
        let dataPlaylist = {
          id:wsWrapper.id,
        }
        app.playManager = new ControllerPlaylist(dataPlaylist.id);
        // 其次查找缓存，缓存没有则创建空列表
        let pathPlaylist=`/data/${wsWrapper.id}-${wsWrapper.id}/playlist.json`
        // 因为不能获取service和helper所以手动加载;
        const {files}=app;
        if(files.existsSync(pathPlaylist)){
            // 如果有数据，则更新给对象;
            dataPlaylist = JSON.parse(fs.readFileSync(pathPlaylist, 'utf-8'));
            app.playManager.update(dataPlaylist);
        }
      }

    }
    static eConnected(ws,req){  //在connection事件中，回调函数会传入一个WebSocket的实例，表示这个WebSocket连接。
      // const ip = req.connection.remoteAddress;
      let wsWrapper=new WSVideoPlayTimeManage(ws,req);
      wsWrapper.addListener("STATUS_CLIENT_PLAYER",wsWrapper.eStatusClientPlayer)
    }
    // // 各个客户端播放列表 暂时指向app.playManager
    // playManager=false;
    // constructor(inWebsocketClient,initRequest){
    //   super(inWebsocketClient,initRequest)
    // }
    // 消息处理：分为eBinaryMessage  eTextMessage
    eTextMessage(inMessage,isBinary){
      const {ws,wsWrapper,message}=super.eTextMessage(inMessage,isBinary);

      // 任一方上线，互相通知
      if(ws.wrapper.role=="parent" || ws.wrapper.role=="video"){
        // 调整数据,message is Buff
        let {dataSent,listClientsSent}=wsWrapper.broadcastTo("*",message);
        console.log(`[SERVER] Received from '${ws.wrapper.id}.${ws.wrapper.role}':`,JSON.parse(dataSent).data,`,to cliets:[${listClientsSent.map(v=>(v.id)).join(",")}]`)
      }
    }
    // 如果命令是一个存在的功能函数，则执行它；
    checkCommand(inMsg){
      const ws=this.ws;
      const wsWrapper=this;

      let objFunction=super.checkCommand(inMsg);
      if(objFunction){
        // objFunction.fun(objFunction.params)
        let res=objFunction.fun.call(this,...(objFunction.params || []));//:TODO错误处理
        // res.event  res.data
        // 如果需要返回数据给客户端
        if(res.event){
          ws.send(WSMsg.jsonTo("server",wsWrapper.id,res.data,res.event),{isBinary:false,fin:true},(e)=>{
            // e==undefined
            console.log(`[SERVER] Replied <${res.event}> to ${ws.wrapper.id}:`)
          });//data可以是对象或者json字符串
        }
      }
    }
    // 服务器根据指令查找客户端触发的事件
    checkEvent(inMsg){
      let {isDispatched,isEvent}=super.checkEvent(inMsg);
      const wsWrapper=this;
      if(isEvent && wsWrapper.role=="video")isDispatched=this.emit("STATUS_CLIENT_PLAYER",inMsg);

      return {isDispatched,isEvent};
    }
    // 请求更新各客户端状态:
    // 返回：播放列表，所有客户端id,role是否在线
    updateStatus(){
      const wsWrapper=this;
      const {app}=wsWrapper;

      // 获取收藏夹
      let resFavorites=this.getFavorites();
      // 获取播放列表
      let resPlaylist=this.getPlaylist();
      // 如果播放列表空
      if(app.playManager.length==0 && app.listFavorites ){
        let listDataFavoritesVideo=[...app.listFavorites[app.listFavorites.length-1].data.list]
        // app.listFavorites.map(favorite=>{
        //   listDataFavoritesVideo.push(...favorite.data.list);
        // })
        app.playManager.push(...listDataFavoritesVideo);
      }

      // 获取所有客户端状态：
      let listClients=this.getlistRoleMember("*");//返回所有成员列表;
      let listStatusClients=listClients.map(v=>({role:v.role,id:v.id,isAlive:v.isAlive}));
      console.log(`[WSVideoPlayTimeManage]`,app.listFavorites && app.listFavorites.length,app.playManager && app.playManager.length);
      // 需要返回数据
      return {
        event:"UPDATE_STATUS",
        data:{
          listFavorites:resFavorites.data, //收藏夹
          objPlaylist:app.playManager.obj, //播放列表
          listClients:listStatusClients, //客户端情况
          objVideo:app.playManager.now,//当前播放器中的视频状态
        },
      }
    }
    // 播放器端或管理端链接：创建或读取播放列表
    getPlaylist(from){      
      const wsWrapper=this;
      const {app}=wsWrapper;
      // 需要返回数据
      return {
        event:"SERVER_RETURN_PLAYLIST",
        data:app.playManager,
      }
        // 返回播放列表给来源
      debugger;
      // this.playManager = this.app.service.uploadFiles.cacheJSON(`${(process.cwd() + '/app/public')}/data/playlist.json`,{tar:this,fun:xxxx, params:[] },true,isUpdateAfter);//isLocalFirst=true,isUpdateAfter=true
      
    }
    getFavorites(name="amber"){
      const wsWrapper=this;
      const {app}=wsWrapper;
      if(app.listFavorites){
        // 需要返回数据
        return {
          event:"SERVER_RETURN_FAVORITES",
          data:app.listFavorites,
        }
      }
      else return {}; //没有数据时返回什么？
    }

    // 发送播放命令
    // play(objVideo)
    // pause()
    // volume()
    // stop()
    brodcastPlayerCommand(strFunName,params){
      const wsWrapper=this;
      const {app}=wsWrapper;
      let dataCommand={
        command:strFunName,
        params:params, //ObjMedia
        msg:"服务器发出的播放命令",
      }
      let msg=WSMsg.jsonTo("server","*",dataCommand)
      ws.send(msg,{isBinary:false,fin:true},(e)=>{
        // e==undefined
        console.log(`[SERVER] Send to ${ws.wrapper.id}:${WSMsg.jsonTo("server",wsWrapper.id,res.data,res.event)}`)
      });//data可以是对象或者json字符串     
    }
    //  // "getPlayerNow"——获取当前视频
    // "setPlayerNow"——请求播放某个视频
    // "setPlayerPause"——请求暂停当前视频
    // "setPlayerNext"——请求服务器播放下一个视频
    // "setPlayerVolume"——请求服务器更新音量

    // "setPlayerLoop"——请求服务器调整播放模式
    // "setPlayerSingle"——请求服务器调整播放模式
    // "setPlayerRandom"——请求服务器调整播放模式
    helperConst(){
      const wsWrapper=this;
      const {app,ws}=wsWrapper;
      const manager=app.playManager;
      return {wsWrapper,app,ws,manager,idClientFrom:wsWrapper.id};
    }
    helperReturnEvent(data,event="UPDATE_STATUS"){
      // 需要返回数据
      return {
        event,
        data,
      }
    }
    setPlayerNow(){
      const {wsWrapper,app,ws,manager}=this.helperConst(this);

      let lastVideo=manager.now;
      manager.now=dataObjVideo;
      return this.helperReturnEvent({
        objPlaylist:manager.obj, //播放列表
        objVideo:manager.now,//当前播放器中的视频状态
      })
    }
    // 只是指向下一个：前端控制是否播放？
    setPlayerNext(){
      const {wsWrapper,app,ws,manager}=this.helperConst(this);
      const objPlaylist=manager.obj;//播放列表
      const objVideo=manager.next;//播放器可能的下一个视频
      
      return this.helperReturnEvent({
        objPlaylist, 
        objVideo,
      })
    }
    // 播放器端同步触发事件到服务器
    eStatusClientPlayer(e){
      const {wsWrapper,app,ws,manager}=this.helperConst(this);
      const event=e.data.event || e.event;
      // 要发给客户端命令？
      const res={
        event:false,
        data:{
          objPlaylist:manager.obj,//播放列表
        },
        target:""
      }
      const srcClientPlayerNow=e.data.src;
      // 同步视频播放状态
      let videoClientPlayerNow=manager.findBySrc(srcClientPlayerNow);
      if(!videoClientPlayerNow){
        debugger;
        return;
      }
      // 同步
      videoClientPlayerNow.timePlayback=e.data.currentTime;
      videoClientPlayerNow.played==e.data.ended;
      videoClientPlayerNow.paused==e.data.paused;
      videoClientPlayerNow.volume==e.data.volume;

      // 单个视频播放结束
      if(event=="ended"){
        // videoClientPlayerNow.played=true;
        // 考虑是否下一个
        res.event="UPDATE_STATUS";
        res.data.objVideo=manager.next;
        console.log(`[SERVER]<${event}>===>before`,videoClientPlayerNow.src,manager.now);
      }
      // 视频正在播放
      if(event=="playing" || event=="pause" || event=="play"){
        // 通知其他人
        // console.log(`[SERVER]<${event}>===>before`,videoClientPlayerNow.src,manager.now);
        // videoClientPlayerNow.isNow=true;
        manager.now=videoClientPlayerNow; //只改变了__idxNow 和 played=false
        // console.log(`[SERVER]<${event}>===>after`,videoClientPlayerNow.src,manager.now);

      }
      if(res.event){
        ws.send(WSMsg.jsonTo("server",wsWrapper.id,res.data,res.event),{isBinary:false,fin:true},(e)=>{
          // e==undefined
          // console.log(`[SERVER] Want <${res.event}> to ${ws.wrapper.id}:`)
          console.log(`[SERVER] Want <${res.data.objVideo.src}> to ${ws.wrapper.id}:`)
        });//data可以是对象或者json字符串
      }
    }
    // // 搜索bvid下的视频清单
    // getVideoList(bvid){
    //   const wsWrapper=this;
    //   const {app}=wsWrapper;
    //   app.curl(`http://wx.z-core.cn:4001/video/list/${bvid}`)
    //   debugger
    //   // 需要返回数据
    //   return {
    //     event:"SERVER_RETURN_PLAYLIST",
    //     data:this.playManager,
    //   }
    // }
  }

  module.exports = {WSVideoPlayTimeManage};
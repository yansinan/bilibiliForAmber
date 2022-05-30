/*
 * @Author: dr 
 * @Date: 2022-05-30 06:16:35 
 * @Last Modified by: dr
 * @Last Modified time: 2022-05-30 07:12:00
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
const {ArrPlaylist,ObjView} = require("../public/js/playlist");

// WSWebsiteClient
class WSVideoPlayTimeManage extends WSWebsiteClient{
    static eConnected(ws,req){  //在connection事件中，回调函数会传入一个WebSocket的实例，表示这个WebSocket连接。
      // const ip = req.connection.remoteAddress;
      let wsWrappe=new WSVideoPlayTimeManage(ws,req);

    }

    arrPlaylist=false;
    // constructor(inWebsocketClient,initRequest){
    //   super(inWebsocketClient,initRequest)
    // }
    ePing(buf){ 
      super.ePing(buf);
      if(this.role=="player"){
        let wsWrapper=this;
        let {dataSent,listClientsSent}=wsWrapper.broadcastTo("view",buf,"ping","PING");
        console.log(`[SERVER] ePing:`,dataSent,listClientsSent.length)
      }
    }    
    ePong(buf){       
      super.ePing(buf);
      if(this.role=="player"){
        let wsWrapper=this;
        let {dataSent,listClientsSent}=wsWrapper.broadcastTo("view",buf,"pong","PONG");
        console.log(`[SERVER] ePong:`,dataSent,listClientsSent.length)
      }
    }
    // 消息处理：分为eBinaryMessage  eTextMessage
    eTextMessage(inMessage,isBinary){
      const {ws,wsWrapper,message}=super.eTextMessage(inMessage,isBinary);

      // 如果命令是一个存在的功能函数，则执行它；
      let objFunction=this.checkCommand(inMessage);
      if(objFunction){
        objFunction(objFunction.params)
      }
      // 任一方上线，互相通知
      if(ws.wrapper.role=="parent" || ws.wrapper.role=="video"){
        // 调整数据,message is Buff
        let {dataSent,listClientsSent}=wsWrapper.broadcastTo("*",message);
        console.log(`[SERVER] Received from ${ws.wrapper.role}:${dataSent},to Views:[${listClientsSent.map(v=>(v.id)).join(",")}]`)
      }
    }

    // 播放器端或管理端链接：创建或读取播放列表
    getPlaylist(){      

      // 客户端连接服务器时初始化播放列表
      const {app}=wsWrappe;
      const {files}=app;
      // 初始化一个播放列表：
      // 优先使用缓存，缓存没有则创建空列表
      let pathPlaylist=`/data/${wsWrappe.id}-${id}/playlist.json`
      let dataPlaylist = {
        id:"",
      }
      if(files.existsSync(pathPlaylist)){
          // 同步读取:TODO错误处理
          dataPlaylist = JSON.parse(fs.readFileSync(pathPlaylist, 'utf-8'));
      }
      this.arrPlaylist = new ArrPlaylist(dataPlaylist.id);
      this.arrPlaylist.json;
      debugger;
      // this.arrPlaylist = this.app.service.uploadFiles.cacheJSON(`${(process.cwd() + '/app/public')}/data/playlist.json`,{tar:this,fun:xxxx, params:[] },true,isUpdateAfter);//isLocalFirst=true,isUpdateAfter=true
      
    }
  }

  module.exports = {WSVideoPlayTimeManage};
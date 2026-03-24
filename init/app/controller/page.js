'use strict';

const Controller = require('egg').Controller;

// 用于播放列表;
const {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection} = require("../extend/playlist");

class HomeController extends Controller {
  // 播放页
  async video() {
    const { ctx } = this;
    const {bvid}=ctx.params;
    const {p}=ctx.query;
    if(!bvid)debugger;  //如果没有vbid处理
    // 页面数据
    let pageData={
      player:{
        src:"/api/video/"+bvid+"?p="+p+"&qn=16",
      }
    }
    // 获取视频信息
    // let objVideo=await this.service.bilibili.video(bvid);
    // pageData.player.first_frame=""+pageData.objVideo.curData.cover;

    // pageData.objCollection=new ObjCollection(objVideo);

    // objVideo.listData.pages[]={
    //     part:标题
    //     first_frame:截图
    //     cid:
    //     page:1
    // }
    
    // 读取收藏的专辑
    pageData.listFavorites=await this.service.favorites.getFavorites("amber");

    // 模板路径  //process.cwd() + 
    //console.log(process.cwd());///home/node/init
    // 渲染
    try {
        await ctx.render("video.nj", pageData);
    } catch (err) {
      debugger
      ctx.throw(500,"模板渲染错误");
    }

    // const patternPlayInfo = new RegExp(/<script>window.__playinfo__.*?<\/script>/g)
    // const patternInitialState = new RegExp(/<script>window.__INITIAL_STATE__.*?\(function/g)
    // const playInfoStr = patternPlayInfo.exec(res.data).toString().replace(/<script>window.__playinfo__=|<\/script>/g, '')
    // const patternInitialStateStr = patternInitialState.exec(res.data).toString().replace(/<script>window.__INITIAL_STATE__=|;\(function/g, '')
    // const playInfo = JSON.parse(playInfoStr)
    // const InitialState = JSON.parse(patternInitialStateStr)
    // debugger
    // console.log(playInfo,InitialState);

    // ctx.body = playInfo;
  }

  // 获取bvid的视频信息及视频列表
  async listVideos(){
    const { ctx } = this;
    const {bvid}=ctx.params;
    const {p,name,role}=ctx.query;
    if(!bvid)debugger;  //如果没有vbid处理
    // 页面数据
    let pageData={
      collection:{
        src:"/video/"+bvid+"?p="+(p || 1)+"&qn=16",
      }
    }
    // 获取视频信息
    let objVideo=await this.service.bilibili.video(bvid);
    pageData.objCollection=new ObjCollection(objVideo);

    // debugger;
    // objVideo.listData.pages[]={
    //     part:标题
    //     first_frame:截图
    //     cid:
    //     page:1
    // }
    // 模板路径  //process.cwd() + 
    //console.log(process.cwd());///home/node/init

    // 添加搜索记录
    let user={
      id:name || "dr",
      name:name || "dr",
      role:role || "parent",
    }
    let resHistory=await this.service.history.addHistory(user,pageData.objCollection);

    // 读取收藏的专辑//为了同步到app
    let listFavorites=await this.service.favorites.getFavorites("amber");

    // 渲染
    try {
        let domListVideos=await ctx.renderView("components/Collection.nj", pageData);
        ctx.body={
          status:200,
          data:pageData,
          dom:domListVideos,

        }
    } catch (err) {
      debugger
      ctx.throw(500,"模板渲染错误");
    }
  }

  // 可浏览的收藏夹列表
  async favorites(){
    const {name}=ctx.params;
    name =name || "amber";

    let pageData={
      favorites:[],
    }
    // 读取收藏的专辑
    pageData.listFavorites=await this.service.favorites.getFavorites("amber");
    // 渲染
    try {
      let dom = await this.ctx.renderView("favorites.nj", pageData);
        ctx.body={
          status:200,
          data:pageData,
          dom,
        }
    } catch (err) {
      debugger
      ctx.throw(500,"模板渲染错误");
    }
  }
}

module.exports = HomeController;

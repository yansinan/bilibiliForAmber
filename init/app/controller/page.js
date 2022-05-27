'use strict';

const Controller = require('egg').Controller;

class HomeController extends Controller {
  // 播放页
  async video() {
    const { ctx } = this;
    const {bvid}=ctx.params;
    if(!bvid)debugger;  //如果没有vbid处理
    // 页面数据
    let pageData={
      player:{
        src:"/api/video/"+bvid,
      }
    }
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
  // 输入管理
  async manage(){
    
  }
}

module.exports = HomeController;

'use strict';

const Controller = require('egg').Controller;

class HomeController extends Controller {
  // 输入管理
  async manage(){
    let pageData={
      listFavorites:[],
    }
    // 读取收藏的专辑
    pageData.listFavorites=await this.service.favorites.getFavorites("amber");

    // 渲染
    try {
        await this.ctx.render("manage.nj", pageData);
    } catch (err) {
      debugger
      ctx.throw(500,"模板渲染错误");
    }
  }
}

module.exports = HomeController;

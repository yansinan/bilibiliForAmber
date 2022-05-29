'use strict';

const Controller = require('egg').Controller;

class HomeController extends Controller {
  // 输入管理
  async manage(){
    // 渲染
    try {
        await this.ctx.render("manage.nj", {});
    } catch (err) {
      debugger
      ctx.throw(500,"模板渲染错误");
    }
}
}

module.exports = HomeController;

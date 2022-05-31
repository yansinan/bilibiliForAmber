const Service = require('egg').Service;

class UserService extends Service {
    async getFavorites(name="amber"){
        let history=await this.service.history.getHistory(name);
        let listCollections=[];
        history.list.forEach(v=>{
            let isFiltered=listCollections.find(c=>{
                if(!v.objVideo.ids || !c.objVideo.ids)debugger
                return v.objVideo.ids.bvid==c.objVideo.ids.bvid;
            }) 
            if(!isFiltered)listCollections.push(v);
        })
        //保存到app
        this.app.listFavorites=listCollections;
        return listCollections;
    }
}
module.exports = UserService;
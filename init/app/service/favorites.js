const Service = require('egg').Service;

class UserService extends Service {
    async getFavorites(name="amber"){
        let history=await this.service.history.getHistory(name);
        let listRecords=[];
        history.list.forEach(v=>{
            let isFiltered=listRecords.find(c=>{
                if(!v.data.ids || !c.data.ids)debugger
                return v.data.ids.bvid==c.data.ids.bvid;
            }) 
            if(!isFiltered)listRecords.push(v);
        })
        //保存到app
        this.app.listFavorites=listRecords;
        return listRecords;
    }
}
module.exports = UserService;
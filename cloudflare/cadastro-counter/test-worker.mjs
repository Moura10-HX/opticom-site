// Miniflare only. This class is never deployed; production entry is worker.mjs.
import worker,{CadastroCounter} from "./worker.mjs";
export default worker;
export class TestCounter extends CadastroCounter {
  inspect(){
    return {rows:this.sql.exec("SELECT bucket, expires, count FROM counters ORDER BY bucket").toArray(),columns:this.sql.exec("PRAGMA table_info(counters)").toArray().map(x=>x.name)};
  }
  expire(){
    this.sql.exec("UPDATE counters SET expires = ?",Date.now()-1);
  }
  clearExpired(){
    return this.alarm();
  }
}

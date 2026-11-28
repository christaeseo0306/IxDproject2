import {createPairApi,D1PairStore} from '../server/pair-api.mjs';

export default {
 async fetch(request,env) {
  const url=new URL(request.url);
  if(url.pathname.startsWith('/api/pair/')){
   if(!env.DB)return Response.json({error:'The paired-session database is not connected.'},{status:503});
   return createPairApi(new D1PairStore(env.DB))(request);
  }
  if(url.pathname.startsWith('/api/ai/'))return Response.json({available:false,error:'This paired prototype uses prepared questions. No paid AI calls are enabled.'},{status:503});
  const aliases={'/':'/index.html','/tv':'/tv.html','/ipad':'/ipad.html','/solo':'/solo.html'};
  if(aliases[url.pathname])url.pathname=aliases[url.pathname];
  return env.ASSETS.fetch(new Request(url,request));
 }
};

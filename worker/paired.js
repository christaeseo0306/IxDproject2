import {createPairApi,D1PairStore} from '../server/pair-api.mjs';

export default {
 async fetch(request,env) {
  const url=new URL(request.url);
  if(url.pathname.startsWith('/api/pair/')){
   if(!env.DB)return Response.json({error:'The paired-session database is not connected.'},{status:503});
   return createPairApi(new D1PairStore(env.DB))(request);
  }
  if(url.pathname.startsWith('/api/ai/'))return Response.json({available:false,error:'This paired prototype uses prepared questions. No paid AI calls are enabled.'},{status:503});
  if(url.pathname.startsWith('/api/questions/'))return Response.json({available:false,adultRoleplayOnly:true,remainingCalls:0,reason:'The written example is available here. Live API testing runs in the local question lab on your Mac using the existing project key and allowance.'},{status:url.pathname==='/api/questions/status'?200:503,headers:{'Cache-Control':'no-store'}});
  if(url.pathname==='/api/usage')return Response.json({error:'The usage dashboard is available with the local API-enabled prototype.'},{status:503,headers:{'Cache-Control':'no-store'}});
  const aliases={'/':'/index.html','/tv':'/tv.html','/ipad':'/ipad.html','/solo':'/solo.html','/questions':'/questions.html','/usage':'/usage.html'};
  if(aliases[url.pathname])url.pathname=aliases[url.pathname];
  return env.ASSETS.fetch(new Request(url,request));
 }
};

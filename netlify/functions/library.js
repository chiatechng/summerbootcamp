const headers={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const reply=(statusCode,data)=>({statusCode,headers,body:JSON.stringify(data)});
exports.handler=async event=>{
 if(event.httpMethod!=='POST')return reply(405,{ok:false,message:'POST required.'});
 const url=process.env.AONE_SCRIPT_URL,key=process.env.AONE_PROXY_KEY;
 if(!key||!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url||''))return reply(503,{ok:false,message:'The publishing service has not been connected.'});
 let payload;try{payload=JSON.parse(event.body)}catch{return reply(400,{ok:false,message:'Invalid request.'})}
 if(!payload||!['catalog','login','publish','unpublish','settings','logout'].includes(payload.action))return reply(400,{ok:false,message:'Unknown action.'});
 try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...payload,proxyKey:key}),signal:AbortSignal.timeout(24000)});const j=await r.json();return reply(j.ok?200:400,j)}catch{return reply(502,{ok:false,message:'Publishing service unavailable. Reload before retrying a change.'})}
};
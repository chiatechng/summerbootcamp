const headers = {"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const reply = (statusCode,data) => ({statusCode,headers,body:JSON.stringify(data)});
const validEndpoint = url => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url || "");
async function request(url, body) {
  const response = await fetch(url, {method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(body),signal:AbortSignal.timeout(24000)});
  if (!response.ok) throw Error("Service unavailable");
  return response.json();
}
exports.handler = async event => {
  if(event.httpMethod !== "POST") return reply(405,{ok:false,message:"POST required."});
  const url=process.env.AONE_SCRIPT_URL, proxyKey=process.env.AONE_PROXY_KEY;
  if(!proxyKey || !validEndpoint(url)) return reply(503,{ok:false,message:"The publishing service has not been connected."});
  let body;
  try {body=JSON.parse(event.body)} catch {return reply(400,{ok:false,message:"Invalid request."})}
  if(!body || !["catalog","login","publish","unpublish","settings","logout","classDownloads","download","requestPayment","paymentQuote","requests","approvePayment","collectPayment"].includes(body.action))
    return reply(400,{ok:false,message:"Unknown action."});
  try {
    let payload={...body,proxyKey};
    delete payload.verifiedLevel;
    delete payload.expiresAt;
    if(body.action==="publish") payload.action="publishV2";
    if(body.action==="download" || body.action==="classDownloads"){
      const endpoint=process.env.APPS_SCRIPT_URL || process.env.APP_SCRIPT_URL || process.env.GOOGLE_APPS_SCRIPT_URL;
      if(!validEndpoint(endpoint))return reply(503,{ok:false,message:"Learner verification is unavailable."});
      if(!body.code || !body.deviceId)return reply(401,{ok:false,message:"Sign in with your learner account."});
      const access=await request(endpoint,{action:"subscriptionStatus",payload:{code:body.code,deviceId:body.deviceId}});
      const levels={jss1:"JSS1",jss2:"JSS2",jss3:"JSS3",sss1:"SS1",sss2:"SS2",sss3:"SS3",college:"College"};
      if(!access.ok || !Object.hasOwn(levels,access.level) || !(Date.parse(access.expiresAt)>Date.now()))
        return reply(403,{ok:false,message:access.message||"An active 30-day class subscription is required."});
      if(!Array.isArray(access.subjects) || !access.email)return reply(503,{ok:false,message:"The centre must update learner subscription verification."});
      payload={action:body.action==="download"?"subscriberDownload":"subscriberFiles",id:body.id,verifiedLevel:levels[access.level],subjects:access.subjects,email:access.email,expiresAt:access.expiresAt,proxyKey};
    }
    const data=await request(url,payload);
    if(body.action==="catalog" && Array.isArray(data.records)){
      for(const record of data.records){
        if(Number(record.price)>0){
          record.hasDownload=Boolean(record.hasDownload || record.url || record.fileId);
          delete record.url;
        }
        delete record.fileId;
      }
    }
    if(payload.expiresAt && Date.parse(payload.expiresAt)<=Date.now())return reply(403,{ok:false,message:"Your subscription has expired."});
    return reply(data.ok?200:400,data);
  } catch {return reply(502,{ok:false,message:"Service unavailable. Reconnect and try again."})}
};

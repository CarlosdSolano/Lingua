export const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
export const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,'Content-Type':'application/json'}});
export function authorize(req:Request){const token=req.headers.get('Authorization');if(!token?.startsWith('Bearer '))throw Error('Unauthorized');return token;}
export const languages:Record<string,string>={'en-US':'en','fr-FR':'fr','it-IT':'it','ja-JP':'ja','es-ES':'es','de-DE':'de'};

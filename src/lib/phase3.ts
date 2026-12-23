import {supabase} from './supabase';
export type Level='A1'|'A2'|'B1'|'B2';
export type Message={role:'user'|'assistant';content:string};
async function invoke<T>(name:string,body:object):Promise<T>{if(!supabase)throw Error('Configura Supabase e inicia sesión para usar este servicio.');const {data,error}=await supabase.functions.invoke(name,{body});if(error)throw Error('Servicio no disponible. Verifica tu sesión y la configuración del backend.');return data as T;}
export const sam=(messages:Message[],level:Level,language:string)=>invoke<{reply:string}>('sam-chat',{messages,level,language});
export const transcribe=(audio:string,language:string)=>invoke<{text:string}>('transcribe',{audio,language});
export async function reward(eventId:string,kind:string,score:number){if(!supabase)throw Error('Inicia sesión para guardar XP.');const {data,error}=await supabase.rpc('lingua_reward',{event_id:eventId,event_kind:kind,score});if(error)throw Error('No se pudo guardar el progreso.');return data as {xp:number;level:number;award:number};}
export function eventId(){return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;}

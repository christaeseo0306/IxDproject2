const MODEL='eleven_v4_turbo';
export const voiceModel=MODEL;
export const voiceUsdPerCharacter=.04/1000;

export async function synthesizeVoice(text,{apiKey,voiceId,fetchImpl=fetch}){
 if(!apiKey||!voiceId)throw new Error('ElevenLabs voice is not configured.');
 const response=await fetchImpl(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/stream?output_format=mp3_44100_128`,{
  method:'POST',headers:{'xi-api-key':apiKey,'Content-Type':'application/json','Accept':'audio/mpeg'},
  body:JSON.stringify({text,model_id:MODEL,voice_settings:{stability:.45,similarity_boost:.78,style:.25,use_speaker_boost:true,speed:.96}})
 });
 if(!response.ok){let message='ElevenLabs could not create the voice.';try{const data=await response.json();message=data?.detail?.message||data?.detail||data?.message||message;}catch{}throw new Error(String(message).slice(0,240));}
 return {bytes:Buffer.from(await response.arrayBuffer()),contentType:response.headers.get('content-type')||'audio/mpeg'};
}

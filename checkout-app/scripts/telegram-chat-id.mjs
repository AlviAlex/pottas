const token=process.env.TELEGRAM_BOT_TOKEN;
if(!token){
  console.error('Set TELEGRAM_BOT_TOKEN in this terminal first.');
  process.exitCode=1;
}else{
  try{
    const response=await fetch('https://api.telegram.org/bot'+token+'/getUpdates',{signal:AbortSignal.timeout(10000)});
    const data=await response.json();
    if(!response.ok||!data.ok)throw new Error();
    const ids=new Set(data.result.map(update=>update.message?.chat).filter(chat=>chat?.type==='private').map(chat=>chat.id));
    if(!ids.size)console.log('Open your bot in Telegram, press Start, then run this again.');
    else for(const id of ids)console.log('Telegram chat ID:',id);
  }catch{
    console.error('Could not retrieve Telegram chats. Check the bot token and try again.');
    process.exitCode=1;
  }
}

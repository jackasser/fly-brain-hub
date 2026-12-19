/** Center-crop a texture without stretching it. */
export function coverUv(width:number,height:number,targetWidth:number,targetHeight:number){
  const aspect=width/height,target=targetWidth/targetHeight;
  if(!Number.isFinite(aspect)||aspect<=0||!Number.isFinite(target)||target<=0)return {repeatX:1,repeatY:1,offsetX:0,offsetY:0};
  const repeatX=Math.min(1,target/aspect),repeatY=Math.min(1,aspect/target);
  return {repeatX,repeatY,offsetX:(1-repeatX)/2,offsetY:(1-repeatY)/2};
}

export function portalPlacement(distance:number){
  return {x:distance*4.9,z:-7.5-Math.abs(distance)*5.8,rotation:distance===0?0:-Math.sign(distance)*.23};
}

// Poster URLs and dimensions verified against the corresponding official X
// syndication responses. Images stay on X's CDN; these are not live views.
export const previewImages={
  "design-iphone":{"url":"https://pbs.twimg.com/amplify_video_thumb/2097371445835784193/img/qpTL2lTXeVfv2gCM.jpg","width":1920,"height":1600},
  "unusual-suspects":{"url":"https://pbs.twimg.com/amplify_video_thumb/2095158472916819968/img/R1eoGaaQCzHULCQw.jpg","width":1280,"height":852},
  "wiki-spy":{"url":"https://pbs.twimg.com/media/HLWPv7YWMAAoNrS.jpg","width":3052,"height":1618},
  "size-of-life":{"url":"https://pbs.twimg.com/amplify_video_thumb/1998783890295599104/img/H-MGBreB9vwHf-8n.jpg","width":2396,"height":1604},
  "token-town":{"url":"https://pbs.twimg.com/amplify_video_thumb/2100627707239497730/img/cIouRDo9WdrT4Rrh.jpg","width":1436,"height":1080},
  "slow-roads":{"url":"https://pbs.twimg.com/ext_tw_video_thumb/1583849842215985152/pu/img/r-aeiYncpoS2i8x4.jpg","width":1280,"height":720},
  bruno:{url:'https://pbs.twimg.com/amplify_video_thumb/1998361396510162944/img/GJTxu_Zz8I3iJQHm.jpg',width:1920,height:1080},
  summer:{url:'https://pbs.twimg.com/ext_tw_video_thumb/1614983582073724928/pu/img/OswkeiwsBD7ESyhT.jpg',width:1280,height:720},
  clearwater:{url:'https://pbs.twimg.com/amplify_video_thumb/2102783637837983744/img/eJmAr-w5IxYId2P0.jpg',width:1424,height:1080},
  arkenfall:{url:'https://pbs.twimg.com/amplify_video_thumb/2102834028202115072/img/j9ozpKxLLwbIU5ix.jpg',width:1281,height:720},
  'hop-earth':{url:'https://pbs.twimg.com/amplify_video_thumb/2084134441455099904/img/IawCQ7KzvPr68xp7.jpg',width:1280,height:720},
  'infinite-craft':{url:'https://pbs.twimg.com/ext_tw_video_thumb/1752712988207796224/pu/img/bgKtpN8eLadOCZgi.jpg',width:842,height:602},
  townscaper:{url:'https://pbs.twimg.com/tweet_video_thumb/FFhnZEJXMAUCRuY.jpg',width:640,height:640},
};

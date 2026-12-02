import timing from './timing.json';
import {FPS, sec} from '../lib/anim';
export type Chapter={n:number;title:string;sub?:string};
export const CHAPTERS:Chapter[]=[
  {n:0,title:'The group was never missing',sub:'A DR failover asked the wrong array for the right data'},
  {n:1,title:'Two sites, two names',sub:'One group, two IDs, and one record that should carry both'},
  {n:2,title:'The site that disappeared',sub:'Nodes suspended, then the source array powered off'},
  {n:3,title:'The record that arrived incomplete',sub:'The destination ID never made the trip'},
  {n:4,title:'The wrong number at the wrong array',sub:"Promotion asks VSA-B for VSA-A's group"},
  {n:5,title:'Four applications, one wall',sub:'FailedToPromote on every group'},
  {n:6,title:'The missing handover',sub:'What Ramen did not save, and upstream fixed'},
];
export type Segment={type:'chapter';chapter:Chapter;from:number;dur:number}|{type:'beat';id:string;chapter:Chapter;from:number;dur:number;audio:number;afterChapter:boolean};
export const PAD_BEFORE=sec(.35);
export const buildTimeline=(chapters:number[])=>{
  const t=timing as Record<string,{seconds:number;pause?:number}>;
  const ids=Object.keys(t).filter(id=>chapters.includes(Number(id.split('.')[0]))).sort((a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);return x[0]-y[0]||x[1]-y[1];});
  const segs:Segment[]=[];let f=0,last=-1;
  for(const id of ids){const ch=CHAPTERS[Number(id.split('.')[0])];const afterChapter=ch.n!==last&&ch.n>0;
    if(afterChapter){segs.push({type:'chapter',chapter:ch,from:f,dur:sec(2.6)});f+=sec(2.6);}
    last=ch.n;const audio=Math.ceil(t[id].seconds*FPS);const dur=PAD_BEFORE+audio+sec(t[id].pause??.8);
    segs.push({type:'beat',id,chapter:ch,from:f,dur,audio,afterChapter});f+=dur;
  }
  return{segs,total:f,beatOrder:ids};
};

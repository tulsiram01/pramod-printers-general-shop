import { useEffect,useState } from "react";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import { supabase } from "./lib/supabase";
type Release={version_code:number;version_name:string;minimum_version_code:number;download_url:string;release_notes:string};
export default function UpdateChecker(){
 const [release,setRelease]=useState<Release|null>(null);
 const [current,setCurrent]=useState(4);
 const [dismissed,setDismissed]=useState(0);
 const [error,setError]=useState("");
 useEffect(()=>{
 if(!Capacitor.isNativePlatform()||!supabase)return;
 let active=true;
 const check=async()=>{try{
 const info=await App.getInfo();const code=Number(info.build);
 if(!Number.isSafeInteger(code))return;
 const {data, error}=await supabase!.from("mobile_releases").select("version_code,version_name,minimum_version_code,download_url,release_notes").eq("published",true).order("version_code",{ascending:false}).limit(1).maybeSingle();
 if(error||!active)return;
 setCurrent(code);setRelease(data&&data.version_code>code?data:null);
 }catch{/* network failure must not block startup */}};
 void check();const listener=App.addListener("appStateChange",s=>{if(s.isActive)void check();});
 return()=>{active=false;void listener.then(l=>l.remove());};
 },[]);
 if(!release)return null;
 const required=current<release.minimum_version_code;
 if(!required&&dismissed===release.version_code)return null;
 const download=async()=>{try{const url=new URL(release.download_url);if(url.protocol!=="https:"||url.hostname!=="github.com"||!url.pathname.startsWith("/tulsiram01/pramod-printers-general-shop/releases/download/")||!url.pathname.endsWith(".apk"))throw new Error("Invalid release URL");await Browser.open({url:url.href});}catch{setError("Download unavailable. Please try again.");}};
 return <div role="dialog" aria-modal="true" aria-label="App update" style={{position:"fixed",inset:0,zIndex:99999,background:"rgba(0,0,0,.7)",display:"grid",placeItems:"center",padding:20}}><div style={{background:"white",color:"#222",padding:24,borderRadius:18,width:"100%",maxWidth:400,maxHeight:"85vh",overflow:"auto"}}><h2>{required?"Update required":"New update available"}</h2><h3>Pramod Printers {release.version_name}</h3><p style={{whiteSpace:"pre-wrap"}}>{release.release_notes}</p><button className="btn btn-primary" onClick={()=>void download()}>Download APK</button>{!required&&<button className="btn btn-outline-dark" onClick={()=>setDismissed(release.version_code)}>Later</button>}{error&&<p role="alert">{error}</p>}<p>Android will ask for installation confirmation.</p></div></div>;
}

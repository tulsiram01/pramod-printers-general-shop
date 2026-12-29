import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig={appId:"com.pramodprinters.app",appName:"Pramod Printers",webDir:"dist",plugins:{SplashScreen:{launchShowDuration:3000,launchAutoHide:true,backgroundColor:"#ffffff",showSpinner:false},StatusBar:{style:"DARK",backgroundColor:"#ffffff"}}};
export default config;

import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig={appId:"com.pramodprinters.app",appName:"Pramod Printers",webDir:"dist",plugins:{SplashScreen:{launchShowDuration:3000,launchAutoHide:true,backgroundColor:"#760b18",showSpinner:false},StatusBar:{style:"LIGHT",backgroundColor:"#760b18"}}};
export default config;

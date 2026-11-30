const {app,BrowserWindow}=require("electron");
const path=require("node:path");
function create(){const win=new BrowserWindow({width:1440,height:960,minWidth:960,minHeight:700,backgroundColor:"#f4f7f4",title:"Caterings Log",webPreferences:{contextIsolation:true,sandbox:true}});win.loadFile(path.join(__dirname,"../dist/index.html"));}
app.whenReady().then(()=>{create();app.on("activate",()=>{if(BrowserWindow.getAllWindows().length===0)create()})});
app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit()});

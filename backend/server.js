import express from "express"; import cors from "cors"; import fs from "node:fs"; import path from "node:path"; import {fileURLToPath} from "node:url";
const app=express(), PORT=5000, dir=path.dirname(fileURLToPath(import.meta.url)), file=path.join(dir,"data","tasks.json");
app.use(cors()); app.use(express.json());
const read=()=>JSON.parse(fs.readFileSync(file,"utf8")), save=x=>fs.writeFileSync(file,JSON.stringify(x,null,2));
app.get("/api/tasks",(q,s)=>s.json(read()));
app.post("/api/tasks",(q,s)=>{const title=String(q.body.title||"").trim();if(!title)return s.status(400).json({message:"Title required"});const a=read(),t={id:Date.now().toString(),title,description:String(q.body.description||""),priority:["Low","Medium","High"].includes(q.body.priority)?q.body.priority:"Medium",completed:false};a.unshift(t);save(a);s.status(201).json(t)});
app.put("/api/tasks/:id",(q,s)=>{const a=read(),i=a.findIndex(t=>t.id===q.params.id);if(i<0)return s.sendStatus(404);a[i]={...a[i],...q.body,id:a[i].id};save(a);s.json(a[i])});
app.delete("/api/tasks/:id",(q,s)=>{const a=read(),b=a.filter(t=>t.id!==q.params.id);if(a.length===b.length)return s.sendStatus(404);save(b);s.json({ok:true})});
app.listen(PORT,()=>console.log("API running: http://localhost:"+PORT));
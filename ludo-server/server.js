const express=require('express');
const http=require('http');
const {Server}=require('socket.io');
const cors=require('cors');
const app=express();
app.use(cors());
app.use(express.static('public'));
const server=http.createServer(app);
const io=new Server(server,{cors:{origin:'*'}});
const rooms={};
io.on('connection',socket=>{
 socket.on('createRoom',name=>{
  const code=Math.random().toString(36).slice(2,8).toUpperCase();
  rooms[code]={players:[{id:socket.id,name}],turn:0,dice:0};
  socket.join(code);
  socket.emit('roomCreated',{code,room:rooms[code]});
 });
 socket.on('joinRoom',({code,name})=>{
  const r=rooms[code];
  if(!r||r.players.length>=4)return socket.emit('errorMsg','Room unavailable');
  r.players.push({id:socket.id,name});
  socket.join(code);
  io.to(code).emit('roomUpdate',r);
 });
 socket.on('rollDice',code=>{
  const r=rooms[code];
  if(!r)return;
  if(r.players[r.turn]?.id!==socket.id)return;
  r.dice=Math.floor(Math.random()*6)+1;
  const result={dice:r.dice,turn:r.turn};
  if(r.dice!==6)r.turn=(r.turn+1)%r.players.length;
  io.to(code).emit('gameUpdate',result);
 });
 socket.on('disconnect',()=>{
  for(const code in rooms){
   rooms[code].players=rooms[code].players.filter(p=>p.id!==socket.id);
   if(!rooms[code].players.length)delete rooms[code];
   else io.to(code).emit('roomUpdate',rooms[code]);
  }
 });
});
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('UshanuWORLD Ludo server running'));

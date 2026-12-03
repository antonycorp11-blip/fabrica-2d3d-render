/** Ilustrações vetoriais animadas para cutaways e cartões narrativos 2D. */
import { ease } from '../05_movimentos/movimentos.js';

export const ILUSTRACOES_2D_CATALOGO = [
  { id: 'volante_trancado', descricao: 'Volante de bunker travado com faíscas e cadeado vermelho' },
  { id: 'alarme_vermelho', descricao: 'Giroflex de emergência com feixes e cronômetro' },
  { id: 'cafe_antidoto', descricao: 'Café antídoto, vapor molecular e mente estabilizada' },
  { id: 'gravacao_audio', descricao: 'Gravador retrô com bobinas e áudio ao vivo' },
  { id: 'cftv_invasores', descricao: 'Câmera de segurança com três invasores no quintal' },
  { id: 'oxigenio_critico', descricao: 'Manômetro caindo à zona crítica e vazamento de gás' },
  { id: 'frasco_cura', descricao: 'Frasco blindado esmeralda com DNA e raios dourados' },
  { id: 'batidas_escotilha', descricao: 'Escotilha tremendo com impactos e fresta vermelha' },
  { id: 'chuva_cartas', descricao: 'Vinte envelopes invadindo o quarto pela janela às 06:42' },
  { id: 'carta_rasurada', descricao: 'Pergaminho com tarja raspada e nome TONY em tinta azul' },
  { id: 'selo_dourado_30_anos', descricao: 'Selo antigo de cera dourada, estrela e faixa de aniversário' },
  { id: 'chapeu_bugado', descricao: 'Chapéu Seletor em curto com placa glitch' },
  { id: 'mapa_pegadas', descricao: 'Mapa antigo com pegadas até o terceiro andar' },
  { id: 'mochila_voando', descricao: 'Feitiço cyan levitando mochila e cachecol' },
  { id: 'correntes_soltando', descricao: 'Correntes se abrindo sobre porta de carvalho' },
  { id: 'duas_sombras_porta', descricao: 'Porta entreaberta com duas silhuetas misteriosas' },
];

const INK = '#1F1829';
const GOLD = '#FFD166';
const CYAN = '#65DDF2';
const GREEN = '#58E3A3';
const RED = '#EF5562';
const TAU = Math.PI * 2;
const font = (size, weight = 900) => `${weight} ${size}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
const phase = (t, speed = 1) => (t * speed % 1 + 1) % 1;

function path(ctx, points, fill, stroke = INK, line = 5, close = true) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  if (close) ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function round(ctx, x, y, w, h, r, fill, stroke = INK, line = 5) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function ellipse(ctx, x, y, rx, ry, fill, stroke = INK, line = 5, rotation = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function line(ctx, points, color = INK, width = 5) { path(ctx, points, null, color, width, false); }
function text(ctx, value, x, y, size = 22, color = '#F8FAFC', width = 340) {
  ctx.font = font(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(value, x, y, width);
}
function star(ctx, x, y, r, color = GOLD, spin = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
  path(ctx, [[0,-r], [r*.19,-r*.19], [r,0], [r*.19,r*.19], [0,r], [-r*.19,r*.19], [-r,0], [-r*.19,-r*.19]], color, '#FFF9DB', 1.5);
  ctx.restore();
}
function rays(ctx, t, color = GOLD, count = 12, radius = 116) {
  ctx.save(); ctx.rotate(t * .35); ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const a = i * TAU / count;
    ctx.globalAlpha = .34 + .17 * Math.sin(t * 4 + i);
    ctx.lineWidth = i % 3 ? 4 : 7;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * radius*.65, Math.sin(a) * radius*.65);
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius); ctx.stroke();
  }
  ctx.restore();
}
function plaque(ctx, label, x = 0, y = 100, color = GOLD, w = 175) {
  round(ctx, x-w/2, y-18, w, 36, 9, '#1E2B36', color, 3);
  text(ctx, label, x, y+1, 19, '#FFF9ED', w-12);
}
function bolt(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  path(ctx, [[-7,-23],[5,-23],[-1,-3],[12,-3],[-11,25],[-5,4],[-16,4]], CYAN, '#FFFFFF', 2);
  ctx.restore();
}
function person(ctx, x, y, s = 1, shift = 0) {
  ctx.save(); ctx.translate(x+shift,y); ctx.scale(s,s);
  ellipse(ctx, 0, -29, 11, 12, '#15202A', '#A9E8A9', 2);
  path(ctx, [[-11,-17],[10,-17],[15,19],[-15,19]], '#15202A', '#A9E8A9', 2);
  line(ctx, [[-7,17],[-11,42]], '#A9E8A9', 4); line(ctx, [[8,17],[12,42]], '#A9E8A9', 4);
  line(ctx, [[-11,-9],[-26,9]], '#A9E8A9', 4); line(ctx, [[12,-9],[23,6]], '#A9E8A9', 4);
  ctx.restore();
}
function envelope(ctx, x, y, a = 0, s = 1) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.scale(s,s);
  round(ctx,-42,-28,84,56,5,'#FFF0CF',INK,4);
  path(ctx,[[-40,-25],[0,3],[40,-25]],null,'#BE9970',3,false);
  path(ctx,[[-40,25],[0,-3],[40,25]],null,'#D2AD7F',2,false);
  ellipse(ctx, 5, 3, 10, 9, RED, '#8C2C3C', 2);
  ctx.restore();
}
function woodDoor(ctx) {
  round(ctx,-103,-109,206,221,9,'#4C3027','#D69A56',7);
  round(ctx,-87,-101,174,205,5,'#8B583A',INK,6);
  for (const x of [-67,-29,23,59]) line(ctx,[[x,-92],[x+4,96]],'#AD7546',3);
  round(ctx,-73,-77,146,66,5,null,'#563627',4);
  round(ctx,-73,2,146,82,5,null,'#563627',4);
  ellipse(ctx,55,-2,7,7,GOLD,INK,3);
}

function drawArt(ctx, tipo, t) {
  switch (tipo) {
    case 'volante_trancado': {
      rays(ctx,t,'#7AE8AF',11,126);
      ellipse(ctx,0,-6,108,108,'#253D43','#94E8B7',8);
      ellipse(ctx,0,-6,82,82,'#2E7062',INK,9);
      ctx.save(); ctx.translate(0,-6); ctx.rotate(ease('snappyOut',Math.min(1,t/1.5))*.52 + Math.sin(t*2)*.025);
      for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*TAU/6);round(ctx,-12,-79,24,71,8,'#83C9A0',INK,5);ctx.restore();}
      ellipse(ctx,0,0,33,33,'#C1E9AE',INK,7); ellipse(ctx,0,0,13,13,GOLD,INK,4); ctx.restore();
      for(let i=0;i<5;i++) star(ctx,105+Math.sin(t*8+i)*12,-75+i*27,5+i%2*3,'#FFEAA0',t+i);
      round(ctx,56,37,68,70,11,Math.sin(t*8)>0?RED:'#B9364A',INK,6);
      ctx.strokeStyle='#FFB5B5';ctx.lineWidth=8;ctx.beginPath();ctx.arc(90,38,19,Math.PI,TAU);ctx.stroke();
      ellipse(ctx,90,72,6,6,INK,null); plaque(ctx,'TRANCADO',0,116,RED,170); break;
    }
    case 'alarme_vermelho': {
      const spin=t*3.6;
      for(let i=0;i<4;i++){ctx.save();ctx.rotate(spin+i*TAU/4);path(ctx,[[-20,-49],[20,-49],[94,-129],[-94,-129]],'rgba(255,67,88,0.18)',null);ctx.restore();}
      ellipse(ctx,0,91,99,14,'#182434',INK,4);
      round(ctx,-92,59,184,40,11,'#8993A4',INK,6);
      round(ctx,-65,-48,130,111,[57,57,9,9],RED,INK,7);
      round(ctx,-46,-35,34,60,18,'rgba(255,222,219,0.48)',null);
      line(ctx,[[-52,35],[52,35]],'#FA9B91',4);
      for(let i=0;i<7;i++) star(ctx,Math.cos(spin+i)*105,Math.sin(spin+i)*65,3+i%2*2,'#FF9B70',spin);
      plaque(ctx,'10s',0,117,RED,102); break;
    }
    case 'cafe_antidoto': {
      ellipse(ctx,0,98,106,17,'#203746',INK,5);
      round(ctx,-91,-39,170,127,17,'#F7E5C5',INK,7);
      ellipse(ctx,-6,-39,84,17,'#442E2B',INK,5);
      ctx.strokeStyle=INK;ctx.lineWidth=17;ctx.beginPath();ctx.arc(81,13,37,-Math.PI/2,Math.PI/2);ctx.stroke();
      ctx.strokeStyle='#F7E5C5';ctx.lineWidth=9;ctx.stroke();
      for(let i=0;i<3;i++){const x=-49+i*45;ctx.strokeStyle=i%2?GOLD:GREEN;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x,-57);ctx.bezierCurveTo(x-22,-83-Math.sin(t*3+i)*10,x+19,-104,x,-124);ctx.stroke();star(ctx,x+Math.sin(t*2+i)*13,-107,5,GOLD,t);}
      for(let i=0;i<5;i++){const x=-100+i*50,y=-85+Math.sin(t*3+i)*8;ellipse(ctx,x,y,4,4,GREEN,null);if(i)line(ctx,[[x-50,y-8],[x,y]],'rgba(100,235,166,.55)',2);}
      ctx.save();ctx.translate(100,-60);ellipse(ctx,0,0,33,29,'#D9A4C7',INK,5);for(let i=0;i<3;i++)line(ctx,[[-18,-8+i*8],[18,-11+i*7]],'#9F648D',3);star(ctx,0,0,11,GREEN,t);ctx.restore();
      plaque(ctx,'AMOSTRA 00',0,119,GREEN,200); break;
    }
    case 'gravacao_audio': {
      round(ctx,-151,-94,302,185,16,'#AFB8A5',INK,7);
      round(ctx,-134,-76,268,112,8,'#243B40',INK,5);
      for(const x of [-73,73]){ellipse(ctx,x,-20,41,41,'#D8DBBD',INK,5);ctx.save();ctx.translate(x,-20);ctx.rotate(t*3.5*(x<0?1:-1));for(let i=0;i<3;i++)ellipse(ctx,Math.cos(i*TAU/3)*23,Math.sin(i*TAU/3)*23,7,7,'#57777A',INK,2);ctx.restore();ellipse(ctx,x,-20,8,8,INK,null);}
      line(ctx,[[-73,-20],[73,-20]],'#C6DFB9',2);
      round(ctx,-125,49,250,27,5,'#152D32',INK,3);
      ctx.strokeStyle=GREEN;ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<89;i++){const x=-115+i*2.6,y=62+Math.sin(i*.34+t*9)*Math.sin(i*.13+t*4)*9;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
      plaque(ctx,'PLAY ▶',0,117,GREEN,130); break;
    }
    case 'cftv_invasores': {
      round(ctx,-163,-113,326,211,13,'#727D7A',INK,7);
      round(ctx,-147,-98,294,171,5,'#123E33','#A4D8A3',4);
      ctx.save();ctx.beginPath();ctx.rect(-143,-94,286,163);ctx.clip();
      path(ctx,[[-145,68],[-145,17],[-69,-16],[-35,14],[23,-31],[64,-5],[146,-52],[146,68]],'#1A5144',null);
      line(ctx,[[-135,61],[135,61]],'#83A26C',4);
      for(let i=0;i<3;i++){
        const px=-77+i*75+Math.sin(t*3+i)*9;
        person(ctx,px,20,.76);
        line(ctx,[[px+17,21],[px+41,21],[px+41,17]],'#A9E8A9',4);
        round(ctx,px+31,18,17,5,1,'#1A2427','#A9E8A9',2);
      }
      for(let i=0;i<18;i++){ctx.fillStyle='rgba(202,255,178,.11)';ctx.fillRect(-142,-91+i*9,284,1.5);}
      const scan=-90+phase(t,.25)*162;ctx.fillStyle='rgba(162,255,180,.25)';ctx.fillRect(-142,scan,284,5);
      ctx.restore();
      if(Math.sin(t*7)>-.2){ellipse(ctx,-113,-73,5,5,RED,null);text(ctx,'REC',-78,-72,16,'#FF8585',45);}
      round(ctx,-30,99,60,11,3,'#8E9B91',INK,3); plaque(ctx,'QUINTAL',0,120,GREEN,138); break;
    }
    case 'oxigenio_critico': {
      ellipse(ctx,0,-4,111,111,'#91A8AD',INK,8);
      ellipse(ctx,0,-4,91,91,'#F3EBD4',INK,5);
      ctx.lineWidth=17;ctx.beginPath();ctx.arc(0,-4,67,Math.PI*.78,Math.PI*1.56);ctx.strokeStyle=GREEN;ctx.stroke();
      ctx.beginPath();ctx.arc(0,-4,67,Math.PI*1.56,Math.PI*2.24);ctx.strokeStyle=RED;ctx.stroke();
      for(let i=0;i<11;i++){const a=Math.PI*.78+i*Math.PI*1.46/10;line(ctx,[[Math.cos(a)*55, -4+Math.sin(a)*55],[Math.cos(a)*64,-4+Math.sin(a)*64]],INK,3);}
      const k=ease('snappyOut',Math.min(1,t/2));const a=Math.PI*1.03+k*Math.PI*.98;
      line(ctx,[[0,-4],[Math.cos(a)*60,-4+Math.sin(a)*60]],RED,7);ellipse(ctx,0,-4,10,10,INK,null);
      round(ctx,74,62,58,22,5,'#6B8589',INK,4);line(ctx,[[132,73],[158,73]],'#A8CAD2',8);
      for(let i=0;i<6;i++){const p=phase(t*.65+i*.17);ellipse(ctx,158+p*25,72-p*82,4+p*4,4+p*4,'rgba(171,235,239,.75)','#D5FAFF',1);}
      plaque(ctx,'68% → 38%',0,118,RED,190); break;
    }
    case 'frasco_cura': {
      rays(ctx,t,GOLD,15,132);ctx.shadowColor=GOLD;ctx.shadowBlur=26;
      round(ctx,-66,-103,132,205,23,'rgba(166,246,223,.28)','#C8FFED',7);ctx.shadowBlur=0;
      round(ctx,-44,-121,88,30,6,'#708C91',INK,5);
      ctx.save();ctx.beginPath();ctx.roundRect(-56,-91,112,181,15);ctx.clip();
      const liquid=ctx.createLinearGradient(0,0,0,100);liquid.addColorStop(0,'#7BFFD0');liquid.addColorStop(1,'#08795D');
      ctx.fillStyle=liquid;ctx.beginPath();ctx.moveTo(-56,-13+Math.sin(t*3)*4);ctx.quadraticCurveTo(0,-27,56,-13-Math.sin(t*3)*4);ctx.lineTo(56,95);ctx.lineTo(-56,95);ctx.fill();
      for(let i=0;i<8;i++){const y=83-i*25+phase(t*.6)*25;const x=Math.sin(y*.08+t*3)*21;ellipse(ctx,x,y,5,5,GOLD,null);ellipse(ctx,-x,y,5,5,'#D8FFF0',null);line(ctx,[[x,y],[-x,y]],'#C4FFE5',2);}
      ctx.restore();round(ctx,-66,-103,132,205,23,null,'#DAFFF0',5);
      for(let i=0;i<5;i++)star(ctx,Math.cos(t+i*TAU/5)*108,Math.sin(t+i*TAU/5)*91,5,GOLD,t);
      plaque(ctx,'CURA 100%',0,118,GREEN,174); break;
    }
    case 'batidas_escotilha': {
      const hit=Math.pow(Math.max(0,Math.sin(t*10)),10), shake=hit*5;
      ctx.save();ctx.translate(Math.sin(t*40)*shake,shake);
      ellipse(ctx,0,33,146,82,'#6D7780',INK,8);ellipse(ctx,0,25,122,67,'#9AA5AE',INK,7);
      ellipse(ctx,0,16,94,48,'#374551',INK,6);ellipse(ctx,0,13,76,31,'#26313B','#708591',4);
      round(ctx,-45,-5,90,22,9,'#A3B0AF',INK,5);
      for(let i=0;i<8;i++){const a=i*TAU/8;ellipse(ctx,Math.cos(a)*111,27+Math.sin(a)*56,5,5,GOLD,INK,2);}
      path(ctx,[[-87,57],[89,57],[77,66],[-74,66]],Math.sin(t*8)>0?RED:'#8E2439',null);
      ctx.restore();
      for(let i=0;i<3;i++){const p=phase(t*1.8+i/3);ctx.globalAlpha=1-p;ellipse(ctx,0,-7,48+p*120,30+p*77,null,GOLD,4);ctx.globalAlpha=1;}
      text(ctx,'TUM!  TUM!  TUM!',0,-91,25,'#FFE8A7'); break;
    }
    case 'chuva_cartas': {
      round(ctx,-171,-112,97,112,3,'#22384A','#EED9A0',5);
      line(ctx,[[-123,-110],[-123,-2]],'#EED9A0',4);
      line(ctx,[[-169,-57],[-76,-57]],'#EED9A0',4);
      for(let i=0;i<20;i++){
        const col=i%7,row=Math.floor(i/7),drift=Math.sin(t*2+i*1.7)*9;
        envelope(ctx,-105+col*39+drift,-78+row*49+Math.sin(t*1.5+i)*7,(i%5-2)*.13+Math.sin(t+i)*.06,.36+(i%3)*.035);
      }
      for(let i=0;i<6;i++)line(ctx,[[-135+i*46,88+i%2*7],[-158+i*46,99+i%2*7]],'#E1C799',3);
      star(ctx,110,-100,11,GOLD,t);star(ctx,-126,94,7,GOLD,-t);
      plaque(ctx,'20 CARTAS',0,117,RED,175); break;
    }
    case 'carta_rasurada': {
      ctx.save();ctx.rotate(-.055+Math.sin(t*2)*.008);
      round(ctx,-132,-110,264,211,9,'#EBD6A5',INK,7);
      for(let i=0;i<5;i++)line(ctx,[[-107,-69+i*31],[105,-69+i*31]],'#C7A775',2);
      round(ctx,-101,-51,203,42,3,'#27303B',INK,3);
      for(let i=0;i<8;i++)line(ctx,[[-89+i*25,-43],[-77+i*25,-16]],'#57626A',2);
      ctx.font='italic 900 57px cursive';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#2367BC';ctx.fillText('TONY',0,1);
      ctx.strokeStyle='#62B4F2';ctx.lineWidth=2;ctx.strokeText('TONY',0,1);
      ellipse(ctx,80,21,4,4,'#2367BC',null);
      ctx.restore();ctx.shadowColor=GOLD;ctx.shadowBlur=18;text(ctx,'?',111,-92,57,GOLD,55);ctx.shadowBlur=0;
      break;
    }
    case 'selo_dourado_30_anos': {
      rays(ctx,t,GOLD,16,131);
      const edge=[];for(let i=0;i<32;i++){const a=i*TAU/32,r=i%2?101:109;edge.push([Math.cos(a)*r,Math.sin(a)*r-13]);}
      path(ctx,edge,'#D79B39','#6B3D25',7);ellipse(ctx,0,-13,89,89,'#E9B752','#FFF2BD',5);
      ellipse(ctx,0,-13,72,72,'#B87432','#7A492A',3);
      star(ctx,0,-37,39,'#FFF0AB',t*.18);text(ctx,'30',0,29,47,'#FFF3D2',100);
      path(ctx,[[-145,66],[145,66],[123,112],[-123,112]],'#9B482F',INK,6);
      text(ctx,'HÁ 30 ANOS',0,87,24,'#FFF1CC',260);
      for(let i=0;i<5;i++)star(ctx,Math.cos(t+i*TAU/5)*128,Math.sin(t+i*TAU/5)*114,4,GOLD,t);
      break;
    }
    case 'chapeu_bugado': {
      ctx.save();ctx.translate(Math.sin(t*19)*3,Math.cos(t*16)*2);ctx.rotate(Math.sin(t*12)*.045);
      path(ctx,[[-36,-106],[-6,-128],[10,-92],[40,-80],[63,31],[-71,31]],'#81563D',INK,7);
      path(ctx,[[-140,35],[-72,16],[68,16],[140,39],[92,58],[-107,58]],'#62402F',INK,7);
      line(ctx,[[-61,-12],[-10,1],[35,-11]],'#A77750',4);
      path(ctx,[[-42,13],[0,27],[42,13]],'#271C27',INK,3);
      ellipse(ctx,-31,-24,7,9,'#211824',null);ellipse(ctx,32,-24,7,9,'#211824',null);
      ctx.restore();
      for(let i=0;i<8;i++)star(ctx,Math.sin(i*3+t*5)*121,Math.cos(i*2+t*4)*75-15,4+i%3*2,'#BC7CFF',t*4);
      ctx.save();ctx.translate(Math.sin(t*22)*3,0);plaque(ctx,'5ª SALA?!',0,110,'#B078FF',185);ctx.restore(); break;
    }
    case 'mapa_pegadas': {
      round(ctx,-137,-111,274,217,9,'#E4CC91',INK,7);
      for(let i=0;i<5;i++)line(ctx,[[-109,-68+i*34],[106,-68+i*34]],'#C5A970',2);
      path(ctx,[[-92,78],[-92,-15],[-47,-15],[-47,-53],[3,-53],[3,-88],[79,-88]],null,'#6D6B56',10,false);
      for(let i=0;i<4;i++)round(ctx,-99+i*25,62-i*22,38,13,2,'#B59361','#716047',2);
      for(let i=0;i<7;i++){const p=phase(t*.8), active=i/7<=p;const x=-79+i*25,y=63-i*20;
        ctx.save();ctx.translate(x,y);ctx.rotate(-.7);ellipse(ctx,0,0,7,12,active?GOLD:'#897651',null);ellipse(ctx,9,-10,3,4,active?'#FFF0A0':'#897651',null);ctx.restore();}
      round(ctx,44,-107,92,33,6,'#392D35',GOLD,3);text(ctx,'3º ANDAR',90,-90,15,GOLD,85);
      star(ctx,84,-62,7,GOLD,t); break;
    }
    case 'mochila_voando': {
      line(ctx,[[-136,95],[-70,28]],'#A97B55',12);star(ctx,-70,28,10,CYAN,t);
      bolt(ctx,-36,6,1.5);line(ctx,[[-54,21],[37,-33],[95,-66]],CYAN,8);
      ctx.save();ctx.translate(25,-13+Math.sin(t*3)*12);ctx.rotate(Math.sin(t*2)*.1);
      round(ctx,-55,-53,110,109,23,'#CE6657',INK,7);round(ctx,-42,-75,84,32,14,'#9B4F47',INK,5);
      round(ctx,-42,-12,84,47,9,'#E58D61',INK,5);round(ctx,-9,-20,18,55,4,GOLD,INK,3);
      ctx.restore();
      ctx.save();ctx.translate(97,27+Math.sin(t*2+1)*12);ctx.rotate(.32+Math.sin(t*2)*.12);
      round(ctx,-13,-75,25,137,8,'#B3485E',INK,4);
      for(let i=0;i<5;i++)round(ctx,-13,-63+i*25,25,9,1,GOLD,null);
      ctx.restore();for(let i=0;i<6;i++)star(ctx,Math.sin(t+i*3)*137,Math.cos(t+i*4)*90,5,CYAN,t);
      break;
    }
    case 'correntes_soltando': {
      woodDoor(ctx);rays(ctx,t,GOLD,12,130);
      ctx.shadowColor=GOLD;ctx.shadowBlur=26;ellipse(ctx,0,-7,40+Math.sin(t*5)*7,40+Math.sin(t*5)*7,'rgba(255,224,114,.62)',null);ctx.shadowBlur=0;
      for(let side of [-1,1]){ctx.save();ctx.translate(side*79,-5);ctx.rotate(side*(.28+ease('snappyOut',Math.min(1,t/.8))*.4));
        for(let i=0;i<4;i++){ellipse(ctx,side*(i*21),i*15,21,12,'#ADB5B8',INK,5,side*.65);}
        ctx.restore();}
      for(let i=0;i<9;i++)star(ctx,Math.cos(i*TAU/9+t)*70,Math.sin(i*TAU/9+t)*65,4+i%3,GOLD,t);
      break;
    }
    case 'duas_sombras_porta': {
      round(ctx,-116,-115,232,235,10,'#46372C',INK,7);
      const glow=ctx.createLinearGradient(-65,0,114,0);glow.addColorStop(0,'#8F5B29');glow.addColorStop(.55,'#FFE8A4');glow.addColorStop(1,'#FFF4C1');
      round(ctx,-91,-98,187,205,4,glow,null);
      for(let i=0;i<8;i++){ctx.strokeStyle=`rgba(255,230,140,${.13+.08*Math.sin(t*3+i)})`;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(45,0);ctx.lineTo(145,(i-4)*30);ctx.stroke();}
      person(ctx,22+Math.sin(t*1.6)*5,19,1.04);person(ctx,69+Math.sin(t*1.3+1)*4,34,.79);
      ctx.save();ctx.translate(-69,-1);ctx.transform(1,0,-.3,1,0,0);
      round(ctx,-53,-99,108,206,5,'#805235',INK,7);
      for(let i=0;i<4;i++)line(ctx,[[-38+i*26,-90],[-38+i*26,95]],'#AD7648',2);
      round(ctx,-43,-76,83,69,5,null,'#593628',4);round(ctx,-43,8,83,78,5,null,'#593628',4);
      ellipse(ctx,37,-2,6,6,GOLD,INK,2);ctx.restore();
      path(ctx,[[-14,107],[97,107],[146,139],[-54,139]],'rgba(255,220,119,.45)',null);
      break;
    }
  }
}

/** Desenha uma ilustração em coordenadas de tela; spec.largura é fração de W. */
export function desenharIlustracao2D(ctx, W, H, spec, localT = 0) {
  if (!ctx || !spec || !ILUSTRACOES_2D_CATALOGO.some(item => item.id === spec.tipo) || !(W > 0 && H > 0)) return;
  const destaque = spec.modo === 'destaque';
  const retrato = H > W;
  const ux = retrato ? .5 : destaque ? .5 : (spec.x ?? .78);
  const uy = retrato ? .24 : destaque ? .4 : (spec.y ?? .34);
  const uw = retrato ? .72 : destaque ? .44 : (spec.largura ?? .33);
  const margem = Math.max(10, Math.min(W,H)*.016);
  const largura = Math.min(Math.max(100, W*uw), W-2*margem);
  const altura = largura*.72;
  const limite = retrato ? H*.65 : H*.76;
  const cx = Math.max(margem+largura/2,Math.min(W-margem-largura/2,W*ux));
  const cy = Math.max(margem+altura/2,Math.min(limite-margem-altura/2,H*uy));
  const entrada = ease('overshootPop',Math.min(1,Math.max(0,localT)/.36));
  if (entrada <= .001) return;
  ctx.save();
  if (destaque) { ctx.fillStyle='rgba(10,12,20,0.42)';ctx.fillRect(0,0,W,H); }
  ctx.globalAlpha = ease('snappyOut',Math.min(1,Math.max(0,localT)/.22));
  ctx.translate(cx,cy+Math.sin(localT*2.5)*Math.min(W,H)*.003);
  ctx.scale(largura/400*entrada,largura/400*entrada);
  const border = spec.tipo.includes('cura') || spec.tipo.includes('cafe') ? GREEN
    : spec.tipo.includes('alarme') || spec.tipo.includes('trancado') || spec.tipo.includes('critico') ? RED
    : spec.tipo.includes('mapa') || spec.tipo.includes('cftv') || spec.tipo.includes('audio') ? CYAN : GOLD;
  ctx.shadowColor='rgba(6,5,18,.65)';ctx.shadowBlur=22;ctx.shadowOffsetY=11;
  round(ctx,-200,-144,400,288,25,'rgba(15,20,34,0.92)',INK,11);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  round(ctx,-195,-139,390,278,21,null,border,5);
  round(ctx,-185,-129,370,258,16,null,'rgba(255,255,255,0.22)',2);
  ctx.save();ctx.beginPath();ctx.roundRect(-185,-135,370,270,13);ctx.clip();
  if (spec.legenda) { ctx.translate(0,-20);ctx.scale(.85,.85); }
  drawArt(ctx,spec.tipo,Math.max(0,localT));ctx.restore();
  if (spec.legenda) {
    const label=String(spec.legenda).slice(0,34).toLocaleUpperCase('pt-BR');
    round(ctx,-181,105,362,32,7,'rgba(7,10,20,.88)',border,2);
    text(ctx,label,0,122,17,'#FFFFFF',342);
  }
  ctx.restore();
}

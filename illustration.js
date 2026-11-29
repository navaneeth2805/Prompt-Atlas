// An isometric file box drawn in local canvas units.
(() => {
  const canvas = document.getElementById("atlas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const ink = "#323d34";
  const project = ([x, y, z]) => [340 + x * 1.08 - y * .84, 258 + x * .31 + y * .46 - z];
  function shape(points, fill, stroke = ink, width = 2) {
    ctx.beginPath();
    points.map(project).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function line(a, b, color = ink, width = 2) {
    const start = project(a), end = project(b);
    ctx.beginPath(); ctx.moveTo(...start); ctx.lineTo(...end);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  ctx.lineJoin = "round";
  shape([[-83,-54,-84],[180,-54,-84],[170,105,-84],[-82,105,-84]],"#9aa98f",null);
  shape([[-125,-83,-72],[142,-83,-72],[142,-83,64],[-125,-83,64]],"#c2714c");
  shape([[-125,-83,-72],[-125,75,-72],[-125,75,69],[-125,-83,64]],"#9a4b31");
  const cards = [
    [-69,144,"#a1b4c7",90],[-47,133,"#f7df8b",8],[-25,123,"#f5edcf",-78],
    [-4,115,"#9fbcb0",78],[16,101,"#f4e8c4",4],[36,88,"#f6ba81",-77]
  ];
  cards.forEach(([y,h,color,tab]) => {
    const x=-117, r=134;
    shape([[x,y,-51],[r,y,-51],[r,y,h],[tab+33,y,h],[tab+30,y,h+12],[tab-25,y,h+12],[tab-29,y,h],[x,y,h]],color);
    line([x+9,y,h-8],[r-9,y,h-8],"#596454",1.15);
    line([tab-17,y,h+5],[tab+20,y,h+5],"#475349",1.4);
    for(let i=0;i<3;i++) line([x+16,y,h-24-i*8],[x+83-i*8,y,h-24-i*8],"#6c705d",1);
  });
  shape([[142,-83,-72],[142,76,-72],[142,76,48],[142,37,48],[142,12,62],[142,-83,62]],"#ba5938");
  shape([[-125,76,-72],[142,76,-72],[142,76,48],[-125,76,48]],"#ef875b");
  shape([[-125,76,48],[142,76,48],[142,73,53],[-125,73,53]],"#ffc59c");
  shape([[-53,77,-38],[70,77,-38],[70,77,16],[-53,77,16]],"#b96342");
  shape([[-58,78,-33],[65,78,-33],[65,78,20],[-58,78,20]],"#f8eecb");
  line([-48,78,11],[54,78,11],"#a8a487",1);
  const [tx,ty]=project([-43,78,-14]);
  ctx.save();ctx.transform(1.08,.31,0,1,tx,ty);ctx.fillStyle=ink;ctx.font="bold 17px Consolas, monospace";ctx.fillText("PROMPTS",0,0);ctx.restore();
  for(let i=0;i<10;i++) line([142,-72+i*12,-65],[142,-67+i*12,-53],"#975339",1);
  const ticks=[[120,82],[607,84],[134,398],[605,394]];
  ctx.strokeStyle="#82957c";ctx.lineWidth=1.2;
  for(const [x,y] of ticks){ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(x+6,y);ctx.moveTo(x,y-6);ctx.lineTo(x,y+6);ctx.stroke();}
})();

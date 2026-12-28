/* ================================================================== MAP: DEPOSITO */
MAPS.deposito={id:'deposito',name:'Deposito 7',desc:'Scalo container al tramonto: corridoi stretti, bunker e molta copertura.',b:50,seed:20261,
  spawn:[[0,42],[0,-44],[-42,0],[42,0],[-30,32],[30,-32]],   // [0] = where the squad starts, the others: far corners (duels, enemy team)
  pts:{A:[-32,20],B:[0,-1],C:[31,-22],extract:[42,42]},                                           // named places used by modes and missions
  env:{el:16,turb:10,ray:2.8,mie:.0045,mieG:.71,sunC:[1,.67,.39],sunI:8.8,hemi:[0x8fb0d0,0x6a4a36,.9],fog:[.44,.35,.29],fogD:.003,skyI:.45,skySat:1.35,exp:.74,envI:1.6,rays:.3,   // low golden sun (see ENV0 in 14-sky.js)
    cLit:[1.0,.68,.48],cSun:[2.2,1.25,.65],cShade:[.32,.27,.33],grade:{con:1.12,sat:1.06,lift:[-.004,.002,.016],gain:[1.05,1,.94]}},
  build(){
    groundPlane(M.ground);perimeter();
    [[-20,12,'z',0],[-20,12,'z',1,1],[-23.6,4,'x',2],[20,-12,'z',2],[20,-12,'z',3,1],[23.6,-4,'x',0],
     [-14,-24,'x',3],[-7.6,-24,'x',1],[-10.8,-24,'x',0,1],[14,25,'x',1],[7.6,25,'x',2],
     [-35,-31,'z',2],[35,31,'z',0],[34,-32,'x',3],[-34,31,'x',1],[-34,31,'x',2,1],
     [2,-38,'x',0],[32,7,'z',1],[-32,-9,'z',3],[-40,-9,'z',0],[40,7,'z',2],[-3,-41,'x',3]
    ].forEach(c=>container(...c));
    { // central shelter
      for(const sx of[-1,1])for(const sz of[-1,1])addBox(sx*5.2,0,sz*3.6,.6,4,.6,M.concrete,{ts:3});
      addBox(0,4,0,12.4,.4,9.2,M.concrete,{ts:3});
      addBox(0,0,-3.6,6,1.1,.4,M.concrete,{ts:3});addBox(-5.2,0,0,.4,1.1,4,M.concrete,{ts:3});addBox(3,0,3.6,3.6,1.1,.4,M.concrete,{ts:3});
      contact(0,0,11,8);
    }
    [[-5,33,0],[5,33,0],[-13,17,1],[13,17,1],[0,14,0],[-9,-10,1],[9,-10,1],[0,-17,0],[-27,24,0],[27,-24,0],[-27,-20,1],[27,20,1],[-40,10,1],[40,-10,1],[16,-34,0],[-16,36,0],[-3.3,14,0],[3.3,-17,0]].forEach(b=>barrier(...b));
    [[-32,-1,'+x'],[32,-1,'-x'],[0,-31,'+z'],[-24,40,'+x']].forEach(b=>bunker(...b));
    scatterCrates(26);scatterBarrels(15,9);
    for(const [x,z] of [[-26,-26],[26,26],[-26,30],[26,-30]])lightPole(x,z);
    for(let z=-44;z<=44;z+=8){stripe(-8.5,z,.18,4.5);stripe(8.5,z,.18,4.5);}
    for(let x=-44;x<=44;x+=8){if(Math.abs(x)>10){stripe(x,8.8,4.5,.18);stripe(x,-8.8,4.5,.18);}}
    // outside: hangars, chimneys, mountains
    for(const h of [[-88,-78,54,17,36],[80,-88,46,13,30],[96,28,30,21,58],[-98,34,36,15,62],[4,98,74,16,30]])hangar(...h);
    for(const c of [[-150,-170,70],[-132,-176,58],[170,-120,64]])chimney(...c);
    ring(520,14,120,901,0x3c3a36);ring(1100,60,330,933,0x44423f);
  }
};

import { diningNiche, structure, unit, X, Z } from "./plan";
import { modelKit, type Kit } from "./materials";

const trim = "#fffaf1", oak = "#d3a367", walnut = "#885c37";
const brass = "#b38b4e", ink = "#312e2b", teal = "#07505a", marine = "#275779";
const gold = "#e9aa11";
const halfPi = Math.PI / 2;

function lamp({ cylinder, contact }: Kit, x: number, z: number, shade: string) {
  cylinder(ink, x, .015, z, .146, .04);
  cylinder(brass, x, .04, z, .018, 1.17);
  cylinder(shade, x, 1.16, z, .203, .225, .165);
  cylinder("#f8dca1", x, 1.385, z, .143, .004);
  contact(x,z,.65,.65);
}

function living(kit: Kit) {
  const { box, ball, mat, rod, cylinder, contact } = kit;
  mat("rug", -2.02, .012, -1.51, 1.98, 2.65);
  // Tufted Chesterfield and the three accent cushions.
  const flax = "#b6a28f";
  const taupe = "#c8b7a6";
  contact(-.64,-1.66,1.94,3.3);
  for (const x of [-.26,-1.02]) for (const z of [-2.71,-.64]) {
    cylinder(ink, x, 0, z, .043, .14);
  }
  box(flax, -.63,.115,-1.67, 1.03,.2,2.4,.12);
  box(taupe,-.247,.25,-1.67,.3,.54,2.14,.2,0,-.1);
  for (let i = 0; i < 3; i++) box("#d1c2b2",-.738,.29,-2.33+i*.66,.82,.17,.665,.16);
  for (let i = 0; i < 9; i++) {
    ball("#9e8b75",-.389,.625,-2.55 + i*.22,.026,.026,.026);
    ball("#a18a71",-1.14,.2,-2.55 + i*.22,.016,.018,.018);
  }
  for (const z of [-2.75,-.59]) {
    box(flax,-.65,.18,z,1,.48,.241,.2);
    box(taupe,-.65,.525,z,1.07,.183,.265,.3);
  }
  for (const [i,color] of [gold,flax,"#175247"].entries()) {
    box(color,-.54,.445,-1.61 + i*.342,.19,.4,.39,.2,.08*i,-.25,.16 * (i-1));
  }

  // Pull the wingback forward so the matching floor lamp fits behind its back.
  const chairX = -1.09;
  contact(chairX-.02,.006,1.38,1.1);
  for (const x of [chairX+.31,chairX-.31]) for (const z of [-.232,.254]) cylinder(ink,x,0,z,.026,.178,.045);
  box("#edb316",chairX,.141,.035,.842,.28,.764,.21,-.19);
  box(gold,chairX+.328,.27,.092,.23,.72,.716,.2,-.19,-.12);
  box("#f6c535",chairX-.1,.362,.02,.63,.126,.605,.21,-.19);
  for (const z of [-.287,.33]) box(gold,chairX+(z<0?.07:-.03),.25,z,.78,.362,.154,.24,-.19);
  box("#dfccb5",chairX+.125,.45,.035,.15,.37,.372,.2,-.19,-.27);

  lamp(kit,-.435,-3.05,trim);
  lamp(kit,-.31,.095,trim);
  for (const [index, color] of ["#648688","#cf9753","#708453"].entries()) {
    const pos = -2.54 + index * 1.01;
    box(brass,-.103,.919,pos,.054,.49,.54,.034);
    box("#fff2dd",-.13,.96,pos,.02,.41,.46);
    box(color,-.145,1.02,pos,.01,.29,.35);
    ball("#f6cc85",-.157,1.22,pos-.073,.009,.052,.052);
  }

  // Nesting tables and a woven tray.
  for (const [x,z,r,height] of [[-1.87,-1.79,.35,.394],[-2.03,-1.205,.277,.325]]) {
    contact(x,z,r*3,r*3);
    cylinder(oak,x,height,z,r,.05);
    for (let j=0; j<3; j++) {
      const dx = r * Math.cos(2*j*Math.PI/3), dz = r * Math.sin(2*j*Math.PI/3);
      rod(walnut,[x+dx*.8,.02,z+dz*.8],[x+dx*.57,height,z+dz*.57],.023);
    }
  }
  box("#a7733f",-1.865,.45,-1.827,.27,.083,.195,.15,.1);
  box("#e4c8a3",-1.865,.533,-1.827,.21,.005,.149,.15,.1);
}

function mediaWall({ box, ball, rod, cylinder, contact }: Kit) {
  // TV and oak console.
  contact(-3.58,-1.73,1.08,2.5);
  box(oak,-3.582,.045,-1.714,.51,.525,1.953,.037);
  box("#35302c",-3.318,.145,-1.714,.03,.31,.65);
  cylinder("#e9e1d1",-3.527,.571,-2.513,.078,.128,.103);
  for (let j=0; j<12; j++) {
    const a = j*Math.PI/6;
    const dx = Math.cos(a), dz = Math.sin(a);
    rod(j%2 ? "#67783a" : "#788648",[-3.527,.665,-2.513],
      [-3.527+dx*.155,.791+(j%3)*.046,-2.513+dz*.155],.038);
  }
  for (const z of [-2.375,-1.05]) {
    box("#d4ab76",-3.311,.096,z,.028,.419,.622);
    box(walnut,-3.29,.425,z,.021,.035,.18);
  }
  box(ink,-3.588,.643,-1.7,.066,.762,1.346,.045);
  box("#283038",-3.55,.665,-1.7,.01,.724,1.31);
  for (const z of [-2.185,-1.215]) rod(ink,[-3.575,.655,z],[-3.49,.57,z],.024);
  cylinder(gold,-3.43,.28,-.368,.22,.11);
  for (const x of [-3.536,-3.34]) for (const z of [-.48,-.264]) rod(ink,[x,0,z],[x,.28,z],.014);
  // A six-string acoustic beside the opening to the kitchen.
  ball("#c46b22",-3.644,.275,.128,.092,.215,.19);
  ball("#da862e",-3.65,.446,.128,.083,.148,.153);
  ball(ink,-3.566,.385,.128,.014,.075,.075);
  box("#593621",-3.624,.468,.128,.059,.53,.066);
  box(walnut,-3.628,.938,.128,.064,.143,.112,.12);
  for (let i=0;i<6;i++) rod(brass,[-3.548,.23,.097+i*.012],[-3.596,1,.106+i*.008],.002);
}

// The oak display and the narrow charcoal cupboard share a recess. Looking
// from the table, the charcoal door is on the right, next to the kitchen door.
function diningCabinet({ place, box, cylinder, rod, glassPane }: Kit) {
  const { hallSide, livingSide, front, back } = diningNiche;
  const width = unit(livingSide-hallSide-9), depth = unit(back-front-8);
  const display = width*.68, cupboard = width-display;
  const oakCenter = -cupboard/2, split = display-width/2;
  const stile = .069, inset = display-2*stile;
  place(X((hallSide+livingSide)/2), Z(back-4.5), Math.PI, 1, 1, () => {
    box(ink,0,.001,depth/2,width-.04,.052,depth-.05);
    box("#45474a",display/2,.053,depth/2,cupboard-.008,1.374,depth,.018);
    box("#343639",display/2,1.427,depth/2,cupboard-.008,.017,depth);

    for (const side of [-1,1]) {
      box(oak,oakCenter+side*(display-stile)/2,.053,depth/2,stile,1.344,depth);
    }
    box(oak,oakCenter,1.397,depth/2,display,.047,depth+.01);
    box(oak,oakCenter,1.174,depth/2,inset,.221,depth);
    for (const y of [.053,.265]) box(oak,oakCenter,y,depth/2,inset,.205,depth,.018);

    // Recessed shelves, a vase and a stack of books behind the tinted glass.
    box("#604731",oakCenter,.47,(depth-.18)/2,inset,.704,depth-.18);
    for (const y of [.47,.708,.94]) box("#ae8c64",oakCenter,y,depth-.095,inset,.016,.173);
    cylinder("#bd9155",oakCenter-.14,.486,depth-.1,.061,.114,.045);
    cylinder("#cba368",oakCenter-.14,.6,depth-.1,.029,.055);
    for (const [i,color] of ["#dcc185","#8e4536","#33383d"].entries()) {
      box(color,oakCenter+.077,.486+i*.034,depth-.1,.206,.033,.128);
    }
    glassPane(oakCenter,.47,depth-.008,inset,.704,.22);

    for (const x of [split-.036,split+.061]) {
      for (const y of [.65,.798]) rod(ink,[x,y,depth],[x,y,depth+.037],.009);
      rod(ink,[x,.65,depth+.037],[x,.798,depth+.037],.012);
    }
  });
}

// Local X runs along the kitchen units towards the hall.
const kitchenOrigin = 443, kitchenScale = 53.6;

// The front loader faces the table (+X), with the detergent drawer on the left.
function washingMachine({ box, rod, ball }: Kit, z: number) {
  const front = -3.27, enamel = "#f5f5f0";
  box(enamel,front-.02,.01,z,.04,.698,.55,.035);
  box(enamel,front-.02,.712,z,.04,.13,.55,.035);
  box("#bdc1c1",front,.74,z+.166,.007,.033,.123,.12);
  rod("#b2b7b8",[front,.774,z],[front+.012,.774,z],.038);
  rod(enamel,[front+.012,.774,z],[front+.026,.774,z],.03);
  box("#24292c",front,.752,z-.186,.01,.058,.085,.08);

  // Raised white door rim, rubber seal and tinted drum window.
  const y = .44;
  rod("#d3d4d0",[front,y,z],[front+.015,y,z],.237,32);
  rod(enamel,[front+.015,y,z],[front+.047,y,z],.23,32);
  rod("#373d40",[front+.047,y,z],[front+.053,y,z],.162,32);
  ball("#536168",front+.053,y,z,.019,.144,.149);
  box(enamel,front+.05,y-.048,z-.167,.019,.096,.05,.2);
}

function kitchen(kit: Kit) {
  const { box, cylinder, rod, mat, contact } = kit;
  const graphite = "#545353", face = "#636061";
  // Fit the fridge and oven against the doorway wall. Only the run between
  // the oven and the corner changes length when that wall moves.
  const fridge = (diningNiche.front-kitchenOrigin)/kitchenScale - .414;
  const oven = fridge - .662;
  const counterEnd = oven - .327;
  const bay = (counterEnd + 3.25)/3;
  // L-shaped worktop, shaker doors, oven and integrated dishwasher.
  box(graphite,(counterEnd-3.86)/2,0,3.336,counterEnd+3.86,.87,.566);
  box(graphite,-3.586,0,1.849,.566,.87,2.493);
  box(oak,(counterEnd-3.87)/2,.866,3.329,counterEnd+3.87,.054,.623);
  box(oak,-3.571,.866,1.85,.613,.054,2.493);
  for (let i=0; i<4; i++) {
    const z = 1.02 + i * .576;
    if (i === 2) {
      washingMachine(kit, z);
      continue;
    }
    box(face,-3.297,.079,z,.05,.761,.551);
    box(graphite,-3.266,.152,z,.018,.613,.43);
    box(brass,-3.24,.76,z,.04,.023,.167);
  }
  for (const [i,color] of [face, "#f1eee7",face].entries()) {
    const x = -3.25 + (i+.5)*bay;
    box(color,x,.08,3.05,bay-.024,.766,.038);
    if (i !== 1) box(graphite,x,.175,3.026,bay-.14,.575,.022);
    box(i === 1 ? ink : brass,x,.756,3.005,.26,.036,.035);
  }
  // This counter runs along local Z. The two rings line up front to back
  // along X, with the controls facing the dining table.
  const hob = 1.646;
  box("#171b1e",-3.563,.921,hob,.534,.021,.304,.07);
  for (const [x,radius] of [[-3.69,.109],[-3.46,.091]]) {
    cylinder("#a9aaab",x,.942,hob,radius,.003);
    cylinder("#262a2e",x,.945,hob,radius-.009,.003);
  }
  for (const dz of [-.055,0,.055]) cylinder("#b3bbc0",-3.326,.942,hob+dz,.009,.004);

  const sink = 2.72;
  box("#c0c5c4",-3.575,.921,sink,.456,.014,.554,.075);
  box("#656f71",-3.551,.935,sink,.357,.006,.47,.075);
  box("#939e9e",-3.546,.941,sink,.314,.004,.43,.075);
  cylinder("#535a5c",-3.556,.945,sink,.035,.004);
  rod("#adb3b0",[-3.784,.935,sink],[-3.784,1.163,sink],.018);
  rod("#adb3b0",[-3.784,1.163,sink],[-3.581,1.163,sink],.018);
  rod("#adb3b0",[-3.581,1.163,sink],[-3.581,1.09,sink],.018);

  box(graphite,oven,.01,3.322,.653,1.47,.602,.035);
  box("#202325",oven,.38,3.01,.561,.48,.043,.035);
  box("#abb0ac",oven,.836,2.99,.55,.081,.03);
  box(brass,oven,.753,2.97,.438,.023,.04);
  box(face,oven,.951,3.01,.59,.457,.018);
  box("#ebeeed",fridge,.01,3.322,.65,1.485,.618,.035);
  box("#919496",fridge,.487,3.005,.65,.012,.012);
  box(graphite,-3.583,0,.925,.582,1.46,.622,.035);
  box(brass,-3.267,.562,.732,.031,.258,.032);

  const coffee = counterEnd-.59;
  box("#272527",coffee,.932,3.345,.19,.257,.218,.2);
  cylinder(ink,coffee-.005,.927,3.267,.09,.035);
  cylinder("#bdbab4",-2.649,.92,3.366,.116,.236,.083);
  cylinder(ink,-2.649,1.156,3.366,.078,.019);
  for (const x of [counterEnd-.14,counterEnd-.31]) cylinder(trim,x,.924,3.366,.068,.123);

  mat("rug",-1.856,.012,1.613,1.756,2.092);
  box("#deb47e",-1.853,.748,1.676,.828,.068,1.339,.045);
  for (const x of [-2.18,-1.533]) for (const z of [1.11,2.23]) {
    rod(oak,[x,.757,z],[x + (x< -1.85 ? -.076 : .076),.016,z],.041);
  }
  for (const z of [1.257,1.666,2.075]) box("#817565",-1.864,.819,z,.477,.009,.297,.046,.24);
  for (let i = 0; i < 4; i++) {
    const yaw = i * halfPi;
    const x = -1.853 + Math.sin(yaw) * .731;
    const z = 1.682 + Math.cos(yaw) * .894;
    contact(x,z,.822,.822);
    cylinder(teal,x,.39,z,.24,.096,.253);
    for (let j = -5; j <= 5; j++) {
      const a = yaw + j*.254;
      box(teal,x + .227*Math.sin(a),.42,z + .227*Math.cos(a),.091,.416 - .009*j*j,.087,.22,a);
    }
    for (const dx of [-.144,.144]) for (const dz of [-.144,.144]) {
      rod(ink,[x + dx,.404,z + dz],[x+dx*1.32,.02,z+dz*1.32],.017);
    }
  }
}

function bedroom(kit: Kit) {
  const { box, contact, ball } = kit;
  const upholstery = "#bca891", linen = "#fffdfa";
  const cream = "#e9e2d2";
  contact(1.16,-1.735,3.32,2.764);
  box(upholstery,1.163,.06,-1.735,2.092,.346,1.78,.12);
  box(upholstery,.189,.05,-1.735,.19,.824,1.85,.185);
  box(linen,1.235,.397,-1.735,2.042,.205,1.82,.16);
  box("#336788",1.838,.604,-1.735,.681,.047,1.845,.067);
  for (const z of [-2.667,-.808]) {
    box(marine,1.838,.256,z,.681,.39,.049,.12);
  }
  for (const z of [-2.14,-1.33]) {
    box(trim,.514,.603,z,.51,.126,.748,.21,0,-.15);
    box("#174868",.643,.66,z,.22,.298,.392,.21,0,.4);
    for (let j = 0; j < 2; j++) box(linen,1.846,.652 + j * .048,z,.252,.045,.385,.13);
  }
  box(walnut,.094,.98,-1.735,.038,.44,.92);
  box("#988064",.119,1.004,-1.735,.017,.392,.875);
  box(marine,.136,1.064,-1.735,.03,.1,.542,.21);
  box("#4c7083",.136,1.14,-1.706,.024,.07,.315,.21);
  for (const z of [-1.56,-1.92]) ball(ink,.15,1.065,z,.015,.049,.049);
  lamp(kit,.359,-.581,ink);
  box(cream,.327,0,-2.963,.367,.609,.349,.06);
  box("#b4a088",.327,.607,-2.963,.389,.028,.372);
  for (let j = 0; j < 27; j++) box(j%2 ? "#563e2d" : cream,1.426,.006,-2.718-j*.019,1.295,.015,.018);

  // The mirrored wardrobe sits south of the door, opposite the windows.
  box(cream,1.72,0,.349,1.573,1.471,.54,.032);
  box("#b8a593",1.72,1.472,.349,1.594,.032,.558);
  for (let j=0; j<3; j++) {
    const x = 1.203 + j*.515;
    box(trim,x,.092,.067,.491,1.31,.036);
    box(j===1 ? "#adc0c1" : cream,x,.139,.04,.41,1.206,.023);
    box(brass,x-.154,.638,.015,.037,.076,.03);
  }
  box(cream,3.92,.041,-.771,.422,.778,1.315,.025);
  box("#b4a088",3.92,.818,-.771,.456,.036,1.348);
  for (let j=0; j<3; j++) {
    box(trim,3.696,.104+j*.23,-.771,.022,.218,1.238);
    box(brass,3.666,.204+j*.23,-.771,.026,.024,.176);
    box([ink,walnut,marine][j],3.91,.858+.042*j,-.354,.287,.042,.2,.02,.12*j);
  }
}

// In the bedroom photo the black hoop slopes down to the front of the seat.
// Local +Z faces out of the nook, with the brass table to the right.
function readingChair({ box, pillow, rod, contact }: Kit) {
  const frame = "#211f1e";
  const rim = (a: number): [number, number, number] =>
    [.41*Math.cos(a), .63-.265*Math.sin(a), .36*Math.sin(a)];
  const seat = (a: number): [number, number, number] =>
    [.22*Math.cos(a), .36-.02*Math.sin(a), .067+.155*Math.sin(a)];

  contact(0,.035,1.1,1);
  // Open radial weave between the tilted rim and the lower support ring.
  const cords = 48, step = 2*Math.PI/cords;
  for (let i=0; i<cords; i++) {
    const a = i*step;
    rod(frame,rim(a),rim(a+step),.016);
    rod(frame,seat(a),seat(a+step),.011);
    rod("#302e2b",seat(a),rim(a),.005);
  }
  for (let i=0; i<4; i++) {
    const a = (i+.5)*halfPi;
    const x = .39*Math.cos(a), z = .03+.4*Math.sin(a);
    rod(frame,seat(a),[x,.008,z],.011);
    rod(frame,[x,0,z],[x,.029,z],.016);
  }

  // Blue-grey fitted seat pad and a single ivory throw pillow.
  box("#688a96",0,.367,.099,.48,.065,.403,.36,0,0,.13);
  pillow("#e5e2db",0,.592,-.09,.435,.398,.172,-.57,.055);
}

function nook({ box, cylinder, rod, mat }: Kit) {
  mat("rug",3.106,.009,-2.65,1.134,1.463);
  box("#e6dbca",3.68,0,-1.48,1.131,1.141,.389,.03);
  box(oak,3.68,1.14,-1.48,1.147,.054,.398);
  for(let i=0; i<4; i++) {
    box(trim,3.68,.078 + i*.249,-1.695,1.069,.232,.065);
    box(brass,3.68,.172 + i*.249,-1.739,.168,.032,.04);
  }
  box(walnut,4.366,.79,-2.773,.043,.529,.873);
  box("#608270",4.332,.827,-2.773,.032,.458,.795);
  box(gold,4.304,.919,-2.808,.025,.161,.446,.12);
  cylinder(brass,3.683,.451,-2.024,.207,.031);
  for (let i=0; i<3; i++) rod(brass,[3.683,.45,-2.024],[3.683+.17*Math.sin(i*2.1),0,-2.024+.17*Math.cos(i*2.1)],.015);
}

function hall({ box, cylinder, rod, glassPane }: Kit) {
  // Bench and storage cabinet by the front door.
  box(oak,X(458),.012,Z(443),.355,.397,1.003,.036);
  box("#434446",X(469),.067,Z(443),.03,.183,.954);
  box(oak,X(448),.424,Z(443),.066,.762,.98);
  for(const z of [423,443,463]) box(ink,X(452),.877,Z(z),.094,.05,.036);
  box(oak,X(590),0,Z(535),1.418,.794,.371,.035);
  box("#434446",X(609),.285,Z(524),.659,.456,.03);
  box("#af896a",X(565),.799,Z(535),.336,.151,.235,.08);
  cylinder("#ede4d0",X(600),.804,Z(536),.071,.202,.045);
  for(let i=0; i<5; i++) {
    rod("#758563",[X(600),.98,Z(536)],[X(593+i*3),1.19+(i%2)*.08,Z(535+i)],.01);
  }

  // Tall mirror beside the kitchen door, with a raised silver frame.
  const x = X(571), y = .18, z = Z(diningNiche.front+3.5);
  const width = .62, height = 1.14, frame = .085;
  box("#aaa8a2",x,y,z+.012,width,height,.024);
  for (const side of [-1,1]) {
    const edge = x + side*(width-frame)/2;
    box("#e6e5df",edge,y,z+.035,frame,height,.034,.06);
    box("#f9f8f3",edge+side*.028,y,z+.052,.008,height,.006);
  }
  for (const base of [y,y+height-frame]) {
    box("#e6e5df",x,base,z+.035,width-2*frame,frame,.034,.06);
  }
  glassPane(x,y+frame,z+.026,width-2*frame,height-2*frame);
}

function bathroom({ box, cylinder, rod, ball, contact }: Kit) {
  // Walk-in shower, stone-look wall tiles, glass screen and vanity.
  for (let i=0; i<6; i++) for (let j=0; j<3; j++) {
    box("#edeae6",3.958-j*.599,i*.241,.818,.59,.234,.043);
  }
  for (let i=0; i<5; i++) for (let j=0; j<4; j++) {
    box("#eae7e2",4.19,j*.247,1.066+i*.566,.057,.242,.558);
  }
  const endWall = .836, divider = 1.65, shower = (endWall + divider)/2;
  box("#baab98",3.33,.026,shower,1.647,.025,divider-endWall);
  box("#7e7f80",3.33,.051,divider,1.657,.039,.055);
  box("#b1c4c3",3.884,.09,divider,.578,1.12,.029,.028);
  box("#8b8b82",3.334,.051,shower,.095,.003,.068);

  // Handheld shower on the vanity wall. The rail is fixed above the mixer.
  const chrome = "#979fa3";
  for (const y of [.72,1.31]) rod(chrome,[4.2,y,shower],[4.092,y,shower],.025);
  rod(chrome,[4.092,.72,shower],[4.092,1.31,shower],.016);
  const handle = shower-.08, head = handle-.045;
  rod(chrome,[4.092,.993,shower],[4.005,.993,handle],.027);
  rod(chrome,[4.026,.97,handle],[3.8,1.225,head],.022);
  rod("#b9c2c6",[3.792,1.251,head],[3.778,1.212,head],.08,32);
  rod("#7e8789",[3.778,1.212,head],[3.775,1.204,head],.069,32);
  for (const side of [-.062,.062]) rod(chrome,[4.17,.5,shower+side],[4.065,.5,shower+side],.023);
  rod(chrome,[4.065,.5,shower-.09],[4.065,.5,shower+.09],.034);
  // The hose hangs in a loose loop from the handle to the mixer.
  const hose = (t: number): [number,number,number] =>
    [4.026 + .039*t, .97 - .47*t - 2.08*t*(1-t), handle + .08*t - .084*Math.sin(Math.PI*t)];
  for (let i=0; i<16; i++) rod("#71797d",hose(i/16),hose((i+1)/16),.011);

  contact(3.721,2.41,1,1.23);
  box("#dfded7",3.907,.067,2.396,.483,.706,.724,.045);
  box("#fffefa",3.891,.77,2.396,.53,.125,.771,.081);
  box("#b9bbb4",3.862,.891,2.396,.329,.015,.532,.123);
  cylinder("#868783",4.061,.897,2.396,.025,.134);
  rod("#868783",[4.061,1.021,2.396],[3.936,1.021,2.396],.017);
  box("#f7e4ba",4.101,.976,2.396,.062,.489,.689,.047);
  box("#b6c7ce",4.055,1.012,2.396,.022,.41,.622);
  box("#f7f6f0",3.926,.035,3.26,.247,.732,.382,.15);
  ball("#f8f6ef",3.581,.26,3.26,.295,.198,.217);
  box("#fefdf7",3.59,.413,3.26,.528,.053,.397,.26);
  contact(3.56,3.261,.98,.83);
}

export function buildApartment() {
  const kit = modelKit();
  structure(kit);
  hall(kit);
  diningCabinet(kit);

  // The seating follows the partition. The TV and guitar stay on the
  // opposite wall alongside the kitchen units.
  kit.place(X(754), Z(diningNiche.back), -halfPi, unit(53.6), unit(64.9), () => living(kit));
  kit.place(X(754), Z(443), -halfPi, unit(53.6), unit(64.9), () => mediaWall(kit));
  kit.place(X(748), Z(kitchenOrigin), -halfPi, unit(kitchenScale), unit(56), () => kitchen(kit));
  kit.place(X(405), Z(551), halfPi, unit(51.7), unit(51.8), () => bedroom(kit));
  kit.place(X(376), Z(489), halfPi, 1, 1, () => nook(kit));
  kit.place(X(219), Z(278), .432, 1, 1, () => readingChair(kit));
  kit.place(X(241), Z(461), halfPi, unit(54), unit(80.45), () => bathroom(kit));
  return kit.finish();
}

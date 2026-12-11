import { modelKit, type Kit } from "./materials";

const plaster = "#ede5d8", trim = "#fffaf1", oak = "#d3a367", walnut = "#885c37";
const brass = "#b38b4e", ink = "#312e2b", teal = "#07505a", marine = "#275779";
const dark = "#424347", gold = "#e9aa11";
const halfPi = Math.PI / 2;

function structure({ box, mat, cylinder, rod, contact }: Kit) {
  // x runs from the TV wall to the bedroom. Negative z faces the street.
  box("#aa947f", .16, -.32, .08, 8.38, .26, 7.42, .035);
  box("#e6d9c8", .16, -.092, .08, 8.38, .085, 7.42);
  mat("wood", -1.98, .001, .08, 3.96, 7.32);
  for (let i = 0; i < 21; i++) {
    box(["#dec29f","#e9cfb1","#e1c7aa","#ead2b4"][i % 4], .12 + i * .205, -.05, -1.4, .202, .05, 4.32);
  }
  for (let i = 0; i < 17; i++) box(i % 2 ? "#a88a6d" : "#b39579", .14 + i * .25, -.05, 2.22, .245, .05, 2.94);

  function wall(x: number, z: number, w: number, d: number, h: number) {
    box(plaster, x, 0, z, w, h, d);
    box(trim, x, h, z, w + .008, .028, d + .008);
    box("#cbb699", x, 0, z, w + .025, .078, d + .025);
  }
  // Cut down the foreground walls to keep the interior visible.
  wall(-3.95, .08, .15, 7.41, 1.46);
  wall(.15, 3.71, 8.35, .15, .39);
  wall(4.27, .04, .15, 7.35, .75);
  wall(0, -.97, .14, 5.3, 1.55);
  wall(0, 3.18, .14, 1.06, .86);
  wall(.29, .73, .66, .14, .73);
  wall(2.9, .73, 2.73, .14, .73);
  wall(2.4, 1.03, .13, .6, 1.15);
  wall(2.4, 2.97, .13, 1.49, 1.15);
  wall(-3.58, .49, .6, .16, 1.45);
  wall(-.31, .49, .6, .16, 1.45);
  // The bedroom is reached via the short hall next to the kitchen.
  for (const x of [.62, 1.53]) box(walnut, x, 0, .73, .07, .8, .17);
  for (const z of [1.68, 2.64]) box(walnut, 0, 0, z, .17, .86, .07);
  box(walnut, 1.66, .415, 3.7, .96, .55, .15);
  box("#aa7952", 1.66, .44, 3.61, .82, .44, .04);
  box(brass, 1.93, .73, 3.56, .18, .035, .07);

  // Glazing with white mullions and pleated blue-green curtains.
  for (const x of [-1.97, 1.97]) {
    wall(x, -3.55, 3.92, .14, x < 0 ? .55 : .12);
    box("#a1bec7", x, .16, -3.57, 3.85, 1.5, .06);
    box(trim, x, 1.64, -3.55, 3.9, .06, .18);
    for (let i = -2; i <= 2; i++) box(trim, x + i * .94, 0, -3.551, .064, 1.68, .166);
    box(trim, x, 1.31, -3.57, 3.85, .057, .135);
    if (x > 0) {
      // Exterior window sills flank the glazed balcony door.
      for (const [cx, w] of [[1.01,1.9], [3.395,.96]]) {
        box("#e1d8c7",cx,.09,-3.624,w,.55,.093);
        box(trim,cx,.64,-3.642,w,.056,.164);
      }
      box(trim,2.445,.132,-3.61,.908,.051,.072);
      box(ink,2.103,.734,-3.628,.16,.025,.046);
    }
    if (x > 0) box(plaster, 4.07, 0, -3.54, .4, 1.68, .14);
    for (const pos of [-1.66, -.36, .66, 1.66]) {
      for (let i = 0; i < 6; i++) {
        const cx = x + pos + i * .069 - .17;
        cylinder(i % 2 ? "#425456" : "#526568", cx, .02, -3.36 + (i % 2) * .042, .058, 1.71, .043);
      }
    }
    rod(brass, [x-1.88,1.75,-3.37],[x+1.88,1.75,-3.37],.022);
  }

  // Tiled balcony and the metal rail above the parapet.
  box("#b5aa99", 1.72, -.25, -4.12, 3.48, .21, 1.15);
  for (let i = 0; i < 6; i++) {
    box("#918e8b", .27 + .58*i, -.04, -4.12, .571, .033, 1.13);
  }
  wall(1.72, -4.65, 3.49, .095, .46);
  for (const x of [0, 3.43]) {
    wall(x, -4.13, .095, 1.12, .46);
    for (const y of [.61, .8]) rod(dark, [x,y,-4.66], [x,y,-3.55], .018);
  }
  for (const y of [.61, .8]) rod(dark, [0,y,-4.66], [3.43,y,-4.66], .018);
  for (let i = 0; i <= 10; i++) rod(dark, [i*.343,.47,-4.66], [i*.343,.8,-4.66], .012);
  contact(.38,.31,13.8,12.9,-.38);
}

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
  for (let i = 0; i < 3; i++) box(trim,-.765,.463 + i*.047,-2.36,.346,.045,.23,.16);

  // Wingback, angled slightly towards the coffee tables.
  const chair = "#edb316";
  contact(-.79,.006,1.38,1.1);
  for (const x of [-.46,-1.08]) for (const z of [-.232,.254]) cylinder(ink,x,0,z,.026,.178,.045);
  box(chair,-.77,.141,.035,.842,.28,.764,.21,-.19);
  box(gold,-.442,.27,.092,.23,.72,.716,.2,-.19,-.12);
  box("#f6c535",-.87,.362,.02,.63,.126,.605,.21,-.19);
  for (const z of [-.287,.33]) box(gold,-.75+(z<0?.05:-.05),.25,z,.78,.362,.154,.24,-.19);
  box("#dfccb5",-.645,.45,.035,.15,.37,.372,.2,-.19,-.27);
  lamp(kit,-.435,-3.05,trim);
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

function kitchen({ box, cylinder, rod, mat, contact }: Kit) {
  const graphite = "#545353", face = "#636061";
  // L-shaped worktop, shaker doors, oven and integrated dishwasher.
  box(graphite,-2.536,0,3.336,2.647,.87,.566);
  box(graphite,-3.586,0,1.849,.566,.87,2.493);
  box(oak,-2.55,.866,3.329,2.641,.054,.623);
  box(oak,-3.571,.866,1.85,.613,.054,2.493);
  for (let i=0; i<4; i++) {
    const z = 1.02 + i * .576;
    box(face,-3.297,.079,z,.05,.761,.551);
    box(graphite,-3.266,.152,z,.018,.613,.43);
    box(brass,-3.24,.76,z,.04,.023,.167);
  }
  for (const [i,color] of [face, "#f1eee7",face].entries()) {
    const x = -2.93 + i * .614;
    box(color,x,.08,3.05,.586,.766,.038);
    if (i !== 1) box(graphite,x,.175,3.026,.47,.575,.022);
    box(i === 1 ? ink : brass,x,.756,3.005,.26,.036,.035);
  }
  box("#24292a",-3.563,.922,2.72,.487,.022,.52,.07);
  for (const x of [-3.67,-3.46]) for (const z of [2.59,2.83]) {
    cylinder("#626364",x,.946,z,.091,.006);
    cylinder("#35373a",x,.953,z,.081,.005);
  }
  box("#b5b6b4",-3.575,.922,1.646,.455,.01,.58,.075);
  box("#7e8585",-3.558,.936,1.644,.39,.01,.493,.075);
  rod("#adb3b0",[-3.784,.921,1.65],[-3.784,1.163,1.65],.018);
  rod("#adb3b0",[-3.784,1.163,1.65],[-3.581,1.163,1.65],.018);
  rod("#adb3b0",[-3.581,1.163,1.65],[-3.581,1.09,1.65],.018);

  box(graphite,-1.076,.01,3.322,.653,1.47,.602,.035);
  box("#202325",-1.076,.38,3.01,.561,.48,.043,.035);
  box("#abb0ac",-1.076,.836,2.99,.55,.081,.03);
  box(brass,-1.076,.753,2.97,.438,.023,.04);
  box(face,-1.076,.951,3.01,.59,.457,.018);
  box("#ebeeed",-.414,.01,3.322,.65,1.485,.618,.035);
  box("#919496",-.414,.487,3.005,.65,.012,.012);
  box(graphite,-3.583,0,.925,.582,1.46,.622,.035);
  box(brass,-3.267,.562,.732,.031,.258,.032);

  box("#272527",-2.216,.932,3.345,.19,.257,.218,.2);
  cylinder(ink,-2.221,.927,3.267,.09,.035);
  cylinder("#bdbab4",-2.649,.92,3.366,.116,.236,.083);
  cylinder(ink,-2.649,1.156,3.366,.078,.019);
  for (const x of [-1.656,-1.826]) cylinder(trim,x,.924,3.366,.068,.123);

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
  const { box, cylinder, rod, contact, ball } = kit;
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

  // Mirrored wardrobe, dresser and the chair by the second window.
  box(cream,2.461,0,.349,1.573,1.471,.54,.032);
  box("#b8a593",2.461,1.472,.349,1.594,.032,.558);
  for (let j=0; j<3; j++) {
    const x = 1.944 + j*.515;
    box(trim,x,.092,.067,.491,1.31,.036);
    box(j===1 ? "#adc0c1" : cream,x,.139,.04,.41,1.206,.023);
    box(brass,x-.154,.638,.015,.037,.076,.03);
  }
  box(plaster,3.537,0,-1.58,1.358,.966,.114);
  box(cream,3.064,.041,-.771,.422,.778,1.315,.025);
  box("#b4a088",3.064,.818,-.771,.456,.036,1.348);
  for (let j=0; j<3; j++) {
    box(trim,2.84,.104+j*.23,-.771,.022,.218,1.238);
    box(brass,2.81,.204+j*.23,-.771,.026,.024,.176);
    box([ink,walnut,marine][j],3.054,.858+.042*j,-.354,.287,.042,.2,.02,.12*j);
  }
  contact(3.653,-2.715,1,1);
  for (const dx of [-.17,.17]) for (const dz of [-.17,.17]) {
    rod(ink,[3.644+dx,.418,-2.712+dz],[3.644+dx*1.32,.006,-2.712+dz*1.32],.021);
  }
  cylinder(ink,3.644,.374,-2.712,.319,.082,.34);
  box("#eee8dd",3.645,.44,-2.712,.611,.088,.589,.264,.33);
  box(ink,3.937,.381,-2.839,.096,.446,.63,.265,.432);
  box("#d6d4c8",3.711,.509,-2.75,.162,.362,.375,.21,.432,-.133);
  cylinder(brass,3.683,.451,-2.024,.207,.031);
  for (let i=0; i<3; i++) rod(brass,[3.683,.45,-2.024],[3.683+.17*Math.sin(i*2.1),0,-2.024+.17*Math.cos(i*2.1)],.015);
}

function entryAndBath({ box, cylinder, rod, ball, contact }: Kit) {
  // Low shoe bench, hooks, cabinet and the mirror opposite.
  box(oak,.584,.016,3.431,.933,.386,.366,.037);
  box(dark,.584,.084,3.235,.846,.14,.032);
  box(oak,.584,.423,3.583,.933,.762,.063);
  for (let i=0; i<3; i++) box(ink,.311+.272*i,.876,3.517,.034,.057,.09);
  box(oak,2.092,0,2.88,.378,.794,1.293,.035);
  box(dark,1.893,.293,2.63,.028,.446,.556);
  box("#af896a",2.111,.806,3.23,.263,.166,.316,.09);
  box("#e6e5df",.094,.118,1.197,.028,1.316,.667);
  box("#9fadb1",.116,.164,1.197,.021,1.218,.571);

  // Walk-in shower, stone-look wall tiles, glass screen and vanity.
  for (let i=0; i<6; i++) for (let j=0; j<3; j++) {
    box("#edeae6",3.958-j*.599,i*.241,.818,.59,.234,.043);
  }
  for (let i=0; i<5; i++) for (let j=0; j<4; j++) {
    box("#eae7e2",4.19,j*.247,1.066+i*.566,.057,.242,.558);
  }
  box("#baab98",3.33,.026,1.364,1.647,.025,1.056);
  box("#7e7f80",3.33,.055,1.909,1.657,.039,.055);
  box("#b1c4c3",3.884,.087,1.91,.578,1.12,.029,.028);
  rod("#969ca1",[3.439,.21,.879],[3.439,1.273,.879],.022);
  rod("#969ca1",[3.439,1.273,.879],[3.439,1.273,1.124],.018);
  cylinder("#a4a8a3",3.439,1.238,1.127,.108,.038);
  box("#8b8b82",3.334,.055,1.281,.095,.003,.095);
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
  entryAndBath(kit);
  bedroom(kit);
  kitchen(kit);
  living(kit);
  return kit.finish();
}

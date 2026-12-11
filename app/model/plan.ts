import type { Kit } from "./materials";
import { property } from "../property";

// The owner's drawing is the reference grid, with the entrance at the bottom.
// Keep the original coordinates so wall openings and camera targets agree.
// Scale is approximate. One drawing unit is 1/58 of a scene metre.
export const unit = (value: number) => value / 58;
export const X = (value: number) => unit(value - 578);
export const Z = (value: number) => unit(value - 458);

const trim = "#fffaf2", plaster = "#efe8de";
const frame = "#956b49", rail = "#424948";

export function structure(kit: Kit) {
  const { box, cylinder, mat, rod, contact } = kit;

  function slab(color: string, left: number, top: number, right: number, bottom: number,
    y: number, height: number) {
    box(color, X((left + right)/2), y, Z((top + bottom)/2), unit(right - left), height, unit(bottom - top));
  }

  // Two connected slabs leave the open space south of the entrance intact.
  for (const [left, top, right, bottom] of [[165,227,992,555],[653,555,992,689]]) {
    slab("#ae9680",left,top,right,bottom,-.296,.216);
    slab("#e4d7c7",left,top,right,bottom,-.08,.065);
  }
  contact(X(577),Z(400),22,9.8,-.32);
  contact(X(810),Z(551),9.4,8.1,-.321);

  // Oak in the bedroom and its north-west reading nook.
  const boards = ["#e2c7a4","#e9cfb0","#dfc39f","#e7ccaa"];
  for (let x=169, i=0; x<444; x+=11,i++) {
    const top = x < 300 ? 231 : 332;
    slab(boards[i%4],x,top,x+10.9,x<221 ? 336 : 551,-.02,.02);
  }
  // A continuous floor around the turn from the entrance to the kitchen.
  for (let z=332, i=0; z<551; z+=12,i++) {
    const color = i%2 ? "#b9a084" : "#b1977a";
    slab(color,443,z,540,Math.min(z+11.9,551),-.02,.02);
    if (z+12>443) slab(color,540,Math.max(z,443),657,Math.min(z+11.9,551),-.02,.02);
  }
  for (let i=0; i<8; i++) slab(i%2 ? "#b59e89" : "#bfa995",300,232+i*12.5,540,244.3+i*12.5,-.02,.02);
  mat("wood",X(764),.001,Z(337),unit(448),unit(212));

  // Low partitions reveal the layout from an oblique camera position.
  function wall(x1: number, z1: number, x2: number, z2: number, h: number, color = plaster) {
    const x=X((x1+x2)/2), z=Z((z1+z2)/2);
    const w=unit(x2-x1+7), d=unit(z2-z1+7);
    box(color,x,0,z,w,h,d);
    box(trim,x,h,z,w+.007,.027,d+.007);
    box("#d1bfa7",x,0,z,w+.012,.066,d+.012);
  }
  // North wall, bathroom and the recess at the head of the bedroom.
  wall(169,231,988,231,1.49);
  wall(300,231,300,332,1.18);
  wall(300,332,474,332,.76);
  wall(520,332,540,332,.76);
  wall(540,231,540,443,1.31);
  wall(169,231,169,336,1.23);
  wall(169,336,221,336,1.12);

  // The hall is continuous. Its left door leads to the bedroom, the door
  // ahead to the bathroom and the opening around the corner to the kitchen.
  wall(443,332,443,343,1.08);
  wall(443,389,443,551,.99);
  wall(221,551,389,551,1.465);
  wall(389,551,464,551,.64);
  wall(520,551,657,551,.53);
  wall(540,443,600,443,1.17);
  wall(646,443,721,443,.82);
  wall(721,426,721,443,.97);
  wall(721,443,988,443,1.48);

  function jamb(x: number, z: number, alongX: boolean, h = .8) {
    box(frame,X(x),0,Z(z),alongX ? .05 : .16,h,alongX ? .16 : .05);
  }
  for(const x of [474,520]) jamb(x,332,true);
  for(const x of [600,646]) jamb(x,443,true);
  for(const z of [343,389]) jamb(443,z,false,1.08);

  // Open front door and brass threshold. Keep the path through the hall clear.
  for (const x of [464,520]) jamb(x,551,true,1.07);
  slab("#b58e5a",464,547,520,555,0,.033);
  box("#7e5338",X(470),0,Z(525),.066,1.037,unit(52),0,-.175);
  box("#cfac71",X(477),.773,Z(505),.106,.042,.116);

  // The second bedroom is reached only from the hall. Its balcony faces
  // east, with a single opening in the bedroom wall and no living-room door.
  wall(657,443,657,479,.76);
  wall(657,527,657,685,.76);
  wall(657,685,938,685,.42);
  wall(938,443,938,474,.9);
  wall(938,517,938,685,.9);
  for(const z of [479,527]) jamb(657,z,false,.92);
  for(const z of [474,517]) box(trim,X(938),0,Z(z),.13,.94,.055);
  if (property.secondBedroomAvailable) {
    mat("wood",X(797.5),.002,Z(564),unit(281),unit(242));
    slab("#999693",938,443,988,685,-.027,.028);
  } else {
    slab("#938476",655,479,659,527,0,.84);
    box("#d6b875",X(657),.658,Z(488),.152,.035,.123);
    mat("closed",X(822.5),.002,Z(564),unit(331),unit(242));
    slab("#93a7a6",937,474,939,517,.01,.84);
  }

  // The long sides of the two occupied rooms face opposite ends of the plan.
  function glazing(x: number, top: number, bottom: number, inside: 1 | -1, openings: number[]) {
    const u = X(x);
    const start = Z(top), end = Z(bottom);
    const stops = [top,...openings,bottom];
    for(let i=0; i<stops.length-1; i++) {
      const a = stops[i], b = stops[i+1];
      // This opening leads from the bedroom to the first balcony.
      if(x === 221 && a === 366) continue;
      const mid=Z((a+b)/2), width=unit(b-a);
      box(plaster,u,0,mid,.126,.56,width);
      box(trim,u,.56,mid,.18,.04,width);
      box("#acc5cf",u,.6,mid,.055,.985,width);
      box(trim,u,1.265,mid,.09,.044,width);
    }
    for (const z of stops) box(trim,u,0,Z(z),.147,1.62,.05);
    box(trim,u,1.585,(start+end)/2,.137,.045,end-start);
    const curtainRod = u + inside*.128;
    rod("#b38b4e",[curtainRod,1.69,start],[curtainRod,1.69,end],.018);
    const curtains = x === 221 ? [347,424,540] : [243,315,367,431];
    for (const center of curtains) {
      for (let i=0; i<6; i++) {
        cylinder(i%2 ? "#435858" : "#53696a",curtainRod+inside*(i%2)*.048,.018,
          Z(center)+.062*(i-2.5),.055,1.64,.04);
      }
    }
  }
  glazing(221,336,551,1,[366,411,478]);
  glazing(988,231,443,-1,[285,337,390]);

  function balcony(outer: number, inner: number, top: number, bottom: number) {
    const x=X(outer);
    if(outer===169) {
      for(let i=0; i<6; i++) {
        slab(i%2 ? "#928f8c" : "#999693",outer,top+i*(bottom-top)/6,
          inner,top+(i+1)*(bottom-top)/6-.45,-.027,.028);
      }
    }
    wall(outer,top,outer,bottom,.395);
    wall(Math.min(inner,outer),bottom,Math.max(inner,outer),bottom,.395);
    for(const y of [.555,.755]) {
      rod(rail,[x,y,Z(top)],[x,y,Z(bottom)],.017);
      rod(rail,[x,y,Z(bottom)],[X(inner),y,Z(bottom)],.017);
    }
    for(let i=0; i<=10; i++) {
      const z=Z(top+(bottom-top)*i/10);
      rod(rail,[x,.42,z],[x,.755,z],.012);
    }
  }
  balcony(169,221,336,551);
  balcony(988,938,443,685);
}

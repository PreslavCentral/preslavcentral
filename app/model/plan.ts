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

const wallHeight = 1.5;
const cap = .027;
const wallWidth = unit(7);

// Wall centre lines around the dining cabinet, in the owner's drawing.
export const diningNiche = { hallSide: 657, livingSide: 721, front: 426, back: 460 };

type DoorStyle = "wood" | "kitchen" | "front" | "balcony";

// The first endpoint is the hinge jamb. Swing about that edge so the
// hardware and panels follow the leaf, even when a room is closed.
function door(kit: Kit, x1: number, z1: number, x2: number, z2: number,
  degrees: number, style: DoorStyle = "wood") {
  const { box, cylinder, rod, place } = kit;
  const length = unit(Math.hypot(x2 - x1, z2 - z1));
  const axis = Math.atan2(z1 - z2, x2 - x1);
  const swing = degrees * Math.PI / 180;
  const glazed = style === "balcony";
  const casing = glazed ? trim : "#714831";
  const leaf = glazed ? "#f4f0e6" : style === "front" ? "#67432f" : "#986447";
  const metal = glazed ? "#717873" : "#c8a35e";
  const inset = wallWidth / 2;
  const hinge = inset + .033;
  const width = length - 2 * hinge;
  const height = wallHeight - .05;

  place(X(x1), Z(z1), axis, 1, 1, () => {
    box("#b99865",length/2,0,0,length-2*inset,.022,.148);
    for (const x of [inset, length-inset]) {
      box(casing,x,0,0,.052,wallHeight+cap,.166);
    }
  });

  const side = -Math.sign(swing) * .064;
  const x = X(x1) + hinge*Math.cos(axis) + side*Math.sin(axis);
  const z = Z(z1) - hinge*Math.sin(axis) + side*Math.cos(axis);
  place(x, z, axis+swing, 1, 1, () => {
    const mid = width/2;
    box(leaf,mid,.035,0,width,height,.052);
    for (const y of [.16,1.21]) cylinder(metal,0,y,0,.016,.106);
    for (const face of [-1,1]) {
      if (glazed) {
        box("#abc3c6",mid,.15,face*.027,width-.126,height-.18,.009);
        box(leaf,mid,.56,face*.035,width-.09,.054,.015);
      } else if (style === "kitchen") {
        // Three staggered frosted panes like the door in the kitchen photos.
        for (const [i,y] of [.26,.67,1.08].entries()) {
          const center = mid + (i === 1 ? -.055 : .055);
          box(casing,center,y,face*.028,width*.56,.228,.014);
          box("#d0dbd9",center,y+.015,face*.036,width*.56-.028,.198,.006);
        }
      } else {
        for (const y of [.25,.56,.92,1.25]) {
          box(casing,mid,y,face*.027,width-.06,.012,.006);
        }
      }
      const handle = width-.07;
      rod(metal,[handle,.75,face*.026],[handle,.75,face*.088],.022);
      rod(metal,[handle,.75,face*.088],[handle-.118,.75,face*.088],.015);
    }
  });
}

export function structure(kit: Kit) {
  const { box, cylinder, mat, rod, contact } = kit;
  const { hallSide, livingSide, front, back } = diningNiche;
  const projection = back - front;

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
    if (z+12>front) slab(color,540,Math.max(z,front),hallSide,Math.min(z+11.9,551),-.02,.02);
  }
  for (let i=0; i<8; i++) slab(i%2 ? "#b59e89" : "#bfa995",300,232+i*12.5,540,244.3+i*12.5,-.02,.02);
  // The parquet runs under the hall boards at the step in the partition.
  mat("wood",X(764),-.002,Z((231+back)/2),unit(448),unit(back-231));

  // All cutaway walls, window frames and door jambs share one top level.
  function wall(x1: number, z1: number, x2: number, z2: number) {
    const x=X((x1+x2)/2), z=Z((z1+z2)/2);
    const w=unit(x2-x1)+wallWidth, d=unit(z2-z1)+wallWidth;
    box(plaster,x,0,z,w,wallHeight,d);
    box(trim,x,wallHeight,z,w+.007,cap,d+.007);
    box("#d1bfa7",x,0,z,w+.012,.066,d+.012);
  }
  // North wall, bathroom and the recess at the head of the bedroom.
  wall(169,231,988,231);
  wall(300,231,300,332);
  wall(300,332,474,332);
  wall(520,332,540,332);
  wall(540,231,540,front);
  wall(169,231,169,336);
  wall(169,336,221,336);

  // The hall is continuous. Its left door leads to the bedroom, the door
  // ahead to the bathroom and the opening around the corner to the kitchen.
  wall(443,332,443,343);
  wall(443,389,443,551);
  wall(221,551,464,551);
  wall(520,551,657,551);

  // Both jambs sit on the same line as the switch beside the dining cabinet.
  wall(540,front,600,front);
  wall(646,front,hallSide,front);
  const switchX = X((646+hallSide)/2), switchZ = Z(front)-wallWidth/2;
  box(trim,switchX,.82,switchZ-.007,.094,.094,.014);
  box("#edeae1",switchX,.837,switchZ-.017,.06,.06,.008);

  // Matching short walls frame the passage by the yellow chair and guitar.
  wall(hallSide,back,988,back);
  wall(livingSide,front,livingSide,back);
  wall(livingSide,231,livingSide,231+projection);

  // Bedroom 2 is reached from the hall. Its balcony opens only into that room.
  wall(hallSide,front,hallSide,479);
  wall(657,527,657,685);
  wall(657,685,938,685);
  wall(938,back,938,474);
  wall(938,517,938,685);

  door(kit,464,551,520,551,63,"front");
  door(kit,443,389,443,343,55); // Bedroom
  door(kit,520,332,474,332,-56); // Bathroom
  door(kit,600,front,646,front,57,"kitchen");
  door(kit,221,366,221,411,56,"balcony");
  door(kit,657,527,657,479,property.secondBedroomAvailable ? -55 : 0);
  door(kit,938,474,938,517,property.secondBedroomAvailable ? -56 : 0,"balcony");

  const bedroomCenter = Z((back+685)/2), bedroomDepth = unit(685-back);
  if (property.secondBedroomAvailable) {
    mat("wood",X(797.5),.002,bedroomCenter,unit(281),bedroomDepth);
    slab("#999693",938,back,988,685,-.027,.028);
  } else {
    mat("closed",X(822.5),.002,bedroomCenter,unit(331),bedroomDepth);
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
      box("#acc5cf",u,.6,mid,.055,wallHeight-.6,width);
      box(trim,u,1.265,mid,.09,.044,width);
    }
    for (const z of stops) box(trim,u,0,Z(z),.147,wallHeight,.05);
    box(trim,u,wallHeight,(start+end)/2,.137,cap,end-start);
    const curtainRod = u + inside*.128;
    rod("#b38b4e",[curtainRod,wallHeight,start],[curtainRod,wallHeight,end],.018);
    const curtains = x === 221 ? [347,424,540] : [243,315,367,bottom-12];
    for (const center of curtains) {
      for (let i=0; i<6; i++) {
        cylinder(i%2 ? "#435858" : "#53696a",curtainRod+inside*(i%2)*.048,.018,
          Z(center)+.062*(i-2.5),.055,wallHeight-.036,.04);
      }
    }
  }
  glazing(221,336,551,1,[366,411,478]);
  glazing(988,231,back,-1,[288,346,403]);

  function balcony(outer: number, inner: number, top: number, bottom: number) {
    const x=X(outer);
    if(outer===169) {
      for(let i=0; i<6; i++) {
        slab(i%2 ? "#928f8c" : "#999693",outer,top+i*(bottom-top)/6,
          inner,top+(i+1)*(bottom-top)/6-.45,-.027,.028);
      }
    }
    // The balcony guardrails sit on a low curb outside the walls.
    box(plaster,x,0,Z((top+bottom)/2),wallWidth,.395,unit(bottom-top)+wallWidth);
    box(plaster,X((inner+outer)/2),0,Z(bottom),unit(Math.abs(outer-inner)),.395,wallWidth);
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
  balcony(988,938,back,685);
}

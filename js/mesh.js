// Vertex: position (3), colour (3), texture layer (1: 0 = flat colour, n = layer n-1 of the world texture array), normal (3).
// A colour may carry the layer as a 4th value, e.g. [1,1,1,MAT.grass]; textured surfaces multiply the texture by the colour.
export const STRIDE=10;
export class MeshBuilder {
  constructor(){this.data=[];this.count=0}
  tri(a,b,c,color){const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ac=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],l=Math.hypot(...n)||1;n[0]/=l;n[1]/=l;n[2]/=l;const layer=color[3]||0;for(const p of [a,b,c])this.data.push(p[0],p[1],p[2],color[0],color[1],color[2],layer,n[0],n[1],n[2]);this.count+=3}
  quad(a,b,c,d,color){this.tri(a,b,c,color);this.tri(a,c,d,color)}
  box(x,y,z,w,h,d,color){const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];this.quad(p[0],p[3],p[2],p[1],color);this.quad(p[4],p[5],p[6],p[7],color);this.quad(p[4],p[7],p[3],p[0],color);this.quad(p[1],p[2],p[6],p[5],color);this.quad(p[7],p[6],p[2],p[3],color);this.quad(p[0],p[1],p[5],p[4],color)}
  sphere(x,y,z,r,color,segments=9,rings=6){for(let j=0;j<rings;j++){const a0=Math.PI*j/rings-Math.PI/2,a1=Math.PI*(j+1)/rings-Math.PI/2;for(let i=0;i<segments;i++){const b0=2*Math.PI*i/segments,b1=2*Math.PI*(i+1)/segments;const p=(a,b)=>[x+r*Math.cos(a)*Math.cos(b),y+r*Math.sin(a),z+r*Math.cos(a)*Math.sin(b)];const A=p(a0,b0),B=p(a0,b1),C=p(a1,b1),D=p(a1,b0);this.quad(A,D,C,B,color)}}}
  cylinder(x,y,z,r,h,color,segments=8){for(let i=0;i<segments;i++){const a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments,A=[x+Math.cos(a)*r,y-h/2,z+Math.sin(a)*r],B=[x+Math.cos(b)*r,y-h/2,z+Math.sin(b)*r],C=[B[0],y+h/2,B[2]],D=[A[0],y+h/2,A[2]];this.quad(A,D,C,B,color);this.tri([x,y+h/2,z],C,D,color);this.tri([x,y-h/2,z],A,B,color)}}
  roof(x,y,z,w,h,d,color){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],f=[x,y+h,z-d/2],g=[x,y+h,z+d/2];this.tri(a,f,b,color);this.tri(e,c,g,color);this.quad(a,e,g,f,color);this.quad(b,f,g,c,color)}
  disc(x,y,z,rx,rz,color,segments=16){for(let i=0;i<segments;i++){const a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments;this.tri([x,y,z],[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],color)}}
  ground(size,color){const s=size/2;this.quad([-s,0,s],[s,0,s],[s,0,-s],[-s,0,-s],color)}
  buffer(){return new Float32Array(this.data)}
}

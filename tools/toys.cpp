// Offline ray tracer for the toy racers. Unit axes: Y up, Z nose.
#include <algorithm>
#include <vector>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <png.h>
using namespace std;
struct V{
 double x=0,y=0,z=0;
 double operator[](int a)const{return a==0?x:a==1?y:z;}
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}
 V operator*(double s)const{return{x*s,y*s,z*s};}
 double dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V unit()const{return *this*(1/sqrt(dot(*this)+1e-20));}
 V rot(double a)const{return {x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z};}
};
V rgb(int c){return {double(c>>16),double(c>>8&255),double(c&255)};}
struct Solid{V p,r,c;double ang,round,shine,taper=0,fullness=0;};
vector<Solid> shapes;
void part(int c,double x,double y,double z,double a,double b,double d,double angle=0,double round=0,double shine=.12){
 shapes.push_back({{x,y,z},{a,b,d},rgb(c),angle,round,shine});
}
const int red=0xff3e28,yellow=0xffd824,white=0xfff9e8,black=0x38232a,orange=0xff7d15,gold=0xffb626;
// Smooth profile x^2+z^2=(1-y^2)(1-taper*y+fullness*y^2) in local units.
// The negative-y half bulges out, like the cheeks and body in the supplied views.
void plush(int color,double x,double y,double z,double a,double b,double d,double k,double m){
 shapes.push_back({{x,y,z},{a,b,d},rgb(color),0,0,.035,k,m});
}
void model(int i){
 int paint[]={red,0xff6097,0x18c9ad,0x8160ee},fur[]={0xffec8a,0xc98223,0xffedc8,0x935129};
 int car=paint[i],f=fur[i];
 // candy enamel chassis, split bumpers and tyres
 part(0x352e40,0,.4,0,1.02,.21,1.36,0,.17);
 part(car,0,.66,0,1.06,.39,1.35,0,.36,.48);
 part(car,0,.75,.89,.95,.38,.6,0,0,.42);
 part(white,0,.76,.9,.20,.38,.61);
 part(0xfff4d3,0,.4,1.28,1,.105,.18,0,.095,.4);
 part(car,0,.77,-1.24,1.08,.12,.23,0,.11,.48);
 part(white,0,.57,-1.34,.38,.17,.06,0,.059);
 for(int s:{-1,1}){
   for(int j:{-1,1}){
     double x=s*1.02,z=j*.84;
     part(0x3a3040,x,.45,z,.29,.45,.45,0,-.104,.24);
     part(0x302838,x,.45,z,.18,.462,.462,0,-.059,.25);
     part(white,s*1.309,.45,z,.04,.293,.293);
     part(car,s*1.34,.45,z,.048,.219,.219,0,0,.4);
     part(gold,s*1.39,.45,z,.03,.1,.1);
   }
   part(0x81342a,.64*s,.73,1.315,.21,.185,.09);
   part(0xffc64f,.64*s,.73,1.35,.18,.16,.092);
   part(0xfffee5,.64*s,.75,1.38,.15,.132,.088,0,0,.6);
   part(0x322337,.69*s,.38,-1.34,.174,.174,.16);
   part(0xff531e,.69*s,.38,-1.42,.116,.116,.11);
   part(0xffc435,.69*s,.38,-1.48,.08,.08,.071);
 }
 for(int s:{-1,1}){ // winged badge
   part(white,0,.78,s*1.437,.324,.324,.099);
   part(gold,0,.78,s*1.47,.263,.263,.099,0,0,.3);
   for(int n=0;n<5;n++){
     double a=n*1.256637;
     part(white,-.075*sin(a),.78+.075*cos(a),s*1.564,.062,.12,.018,a);
   }
 }
 // Plush drivers. The front is +Z, the seat top is at Y=1.05.
 const int milk=0xfffdf7, thread=0x211517, sunshine=0xffda26, rose=0xff9eb0;
 auto eye=[&](double x,double y,double z,double r){
   part(0x170f13,x,y,z,r,r,.051,0,0,.025);
 };
 if(i==0){
   // Rounded dome with a slightly fuller lower body. Keep the depth near the width at all yaw angles.
   constexpr double cy=2.001,cz=-.11,rx=.934,ry=.99,rz=.928,k=.382,m=.458;
   plush(f,0,cy,cz,rx,ry,rz,k,m);
   auto front=[=](double x,double y){
     double u=(y-cy)/ry;
     return cz+rz*sqrt((1-u*u)*(1-k*u+m*u*u)-x*x/(rx*rx));
   };
   for(int s:{-1,1}){
     part(0x171315,s*.084,cy+ry+.043,cz,.05,.151,.05,-s*.824,0,.015);
     part(f,s*.913,1.909,.06,.25,.184,.215,s*.615,0,.035);
     eye(s*.31,2.463,front(.31,2.463),.073);
     // Three toes stitched to the lower belly, following its curvature.
     double x=s*.399,y=1.323;
     for(int j=-1;j<=1;j++){
       double a=j*1.043;
       for(int n=0;n<7;n++){
         double u=x+.021*n*sin(a),v=y+.021*n*cos(a);
         part(0x1a1312,u,v,front(u,v)+.01,.036,.036,.038,0,0,.01);
       }
     }
   }
   // The shorter lower mandible leaves the shaded mouth visible under the rim.
   part(0xffa432,0,2.21,.792,.17,.075,.179);
   part(0xb54a12,0,2.277,.765,.169,.069,.168);
   part(0xffba29,0,2.375,.78,.232,.095,.235,0,0,.078);
   return;
 }

 const bool ril=i==1,kor=i==2,cub=i==3;
 const double scale=ril?1:kor?.92:.847;
 const double headY=1.04+scale*1.55,depth=.81*scale;
 const double width=(cub?.996:1.038)*scale;
 const int pad=ril?sunshine:kor?rose:0xffbf36;
 // Seated proportions, with the paws turned sole-first.
 part(f,0,1.04+.554*scale,-.198,.681*scale,.688*scale,.609*scale);
 if(!cub)part(milk,0,1.04+.37*scale,.26*scale,.408*scale,.424*scale,.192*scale);
 part(f,0,1.04+.226*scale,-.198-.566*scale,.166*scale,.17*scale,.151*scale);
 for(int s:{-1,1}){
   part(f,.585*s*scale,1.04+.436*scale,.222*scale,.174*scale,.339*scale,.226*scale,-s*.22);
   const double x=s*.525*scale,y=1.04+.2*scale;
   part(f,x,y,.444*scale,.235*scale,.232*scale,.329*scale,.157*s);
   if(!cub){
     part(pad,x,y,.634*scale,.211*scale,.204*scale,.15*scale);
   }else{
     // Honey-coloured embroidered bear silhouette on each sole.
     part(pad,x,y-.009,.731*scale,.109,.093,.054);
     for(int d:{-1,1})part(pad,x+d*.077,y+.064,.712*scale,.045,.045,.047);
   }
 }

 if(ril){
   // Zipper follows the convex back from the collar to the top of the tail.
   auto back=[](double y){return -.198-.609*sqrt(1-pow((y-1.594)/.688,2));};
   for(int j=0;j<=20;j++){
     double y=1.405+j*.022,z=back(y);
     part(0x62331b,0,y,z,.053,.032,.019);
     if(j%2==0)part(0xffda82,0,y,z-.018,.033,.009,.011);
   }
   part(0x773714,0,1.77,back(1.77)-.026,.081,.094,.04);
   part(0xf9bd43,0,1.771,back(1.77)-.058,.069,.073,.021);
   part(0xffd466,0,1.683,-.894,.04,.086,.026,0,.018,.42);
   part(0x73451d,0,1.648,-.918,.018,.023,.008);
 }else if(kor){
   // Four recessed thread holes inside a raised circular button rim.
   double y=1.576;
   part(0x86141a,0,y,.4,.163,.163,.043);
   part(0xff1324,0,y,.421,.156,.156,.045,0,0,.33);
   part(0xc80819,0,y,.45,.121,.121,.021);
   for(int u:{-1,1})for(int v:{-1,1})
     part(0x430c19,u*.047,y+v*.047,.467,.024,.024,.009);
 }else{
   // A soft white bib narrows to tufts in the middle of the cub's chest.
   part(milk,0,1.59,.256,.363,.198,.119);
   for(int j=-12;j<=12;j++){
     double u=j/12.,x=u*.307,y=1.391+.149*pow(abs(u),1.52);
     part(milk,x,y,.302-.062*u*u,.049,.077+.024*sin(j*11),.048,-.58*u+.13*cos(j*5));
   }
 }

 // Large, low cheeks and round outer ears. The cub has no bright inner ear patch.
 const double earR=(cub?.314:.366)*scale;
 for(int s:{-1,1}){
   double x=s*.756*scale,y=headY+.61*scale;
   part(f,x,y,-.161,earR,earR,.201*scale);
   part(cub?0x995835:pad,x+s*.018,y-.079*scale,-.012,(cub?.214:.259)*scale,(cub?.19:.235)*scale,.092*scale);
 }
 plush(f,0,headY,-.121,width,.811*scale,depth,.39,.56);
 for(int s:{-1,1}){
   double x=(cub?.409:.446)*s*scale;
   double z=-.121+depth*sqrt(1-pow(x/width,2));
   eye(x,headY+.004*scale,z,.11*scale);
 }
 // One white oval and the small stitched nose and forked mouth.
 double my=headY-.136*scale,mz=-.121+depth;
 part(milk,0,my,mz,.29*scale,.216*scale,.078*scale);
 part(thread,0,my+.084*scale,mz+.074*scale,.068*scale,.061*scale,.035*scale);
 part(thread,0,my+.029*scale,mz+.08*scale,.022,.06*scale,.016);
 for(int s:{-1,1}){
   part(thread,s*.073*scale,my-.038*scale,mz+.077*scale,.104*scale,.022*scale,.019,-s*.618);
 }
 if(!cub){
   part(0xe93327,0,my-.053*scale,mz+.075*scale,.085*scale,.04*scale,.009);
   part(thread,0,my-.088*scale,mz+.069*scale,.137*scale,.018*scale,.019);
 }
}
struct Box{
 V lo{99,99,99},hi{-99,-99,-99};int l,r,a,b;
};
Box tree[512]; int countBox;
int build(int a,int b){
 int k=countBox++;
 Box &u=tree[k];u.a=a;u.b=b;
 for(int j=a;j<b;j++){
   auto &m=shapes[j];V r=m.r;
   if(m.taper)r=r*V{1.12,1,1.12};
   double s=abs(sin(m.ang)),c=abs(cos(m.ang));
   r={r.x*c+r.y*s,r.x*s+r.y*c,r.z};
   V p=m.p-r,q=m.p+r;
   u.lo={min(u.lo.x,p.x),min(u.lo.y,p.y),min(u.lo.z,p.z)};
   u.hi={max(u.hi.x,q.x),max(u.hi.y,q.y),max(u.hi.z,q.z)};
 }
 if(b-a>3){
   V sz=u.hi-u.lo;int axis=sz.x>sz.y?0:1;if(sz.z>sz[axis])axis=2;
   int mid=(a+b)/2;
   nth_element(shapes.begin()+a,shapes.begin()+mid,shapes.begin()+b,[axis](auto&x,auto&y){return x.p[axis]<y.p[axis];});
   u.l=build(a,mid);u.r=build(mid,b);
 }
 return k;
}
struct Ray{
 V o,d,inv,n; double t; int id=-1;
 Ray(V p,V v,double t=100):o(p),d(v),inv{1/(v.x+1e-14),1/(v.y+1e-14),1/(v.z+1e-14)},t(t){}
 void cast(int k=0){
   auto &u=tree[k];V a=(u.lo-o)*inv,b=(u.hi-o)*inv;
   double entry=max({0.,min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)});
   if(entry>min({t,max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)}))return;
   if(u.b-u.a>3){cast(u.l);cast(u.r);return;}
   for(int j=u.a;j<u.b;j++){
     auto&m=shapes[j];V p=o-m.p,v=d;
     if(m.ang){p=p.rot(-m.ang);v=d.rot(-m.ang);}
     // Start rounded primitives at their own bounds, not a sibling's bounds.
     double h0=entry,h1=t;
     if(m.round){
       V a=(m.p-m.r-o)*inv,b=(m.p+m.r-o)*inv;
       h0=max({h0,min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)});
       h1=min({t,max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)});
       if(h0>h1)continue;
     }
     if(m.taper){
       // Convex profile: first contact by tangent-plane steps within the slab.
       V pad=m.r*V{1.12,1,1.12},l=(m.p-pad-o)*inv,g=(m.p+pad-o)*inv;
       double h=max({entry,min(l.x,g.x),min(l.y,g.y),min(l.z,g.z)});
       double end=min({t,max(l.x,g.x),max(l.y,g.y),max(l.z,g.z)});
       if(h>end)continue;
       V f{1/m.r.x,1/m.r.y,1/m.r.z};
       for(int s=0;s<14 && h<=end;s++){
         V q=(p+v*h)*f;
         double y=q.y,u=1-y*y,w=1-m.taper*y+m.fullness*y*y;
         double dist=q.x*q.x+q.z*q.z-u*w;
         V grad=V{2*q.x,2*y*w-u*(2*m.fullness*y-m.taper),2*q.z}*f;
         if(dist<=1e-6){t=h;id=j;n=grad.unit();break;}
         double approach=-grad.dot(v);
         if(approach<=0)break;
         h+=dist/approach;
       }
     }else if(m.round<0){
       double h=h0;
       for(int s=0;s<64 && h<=h1;s++){
         V q=p+v*h; double len=sqrt(q.y*q.y+q.z*q.z)+1e-15;
         double scale=max(0.,1-(m.r.y+m.round)/len);
         V w{q.x-clamp(q.x,-m.r.x-m.round,m.r.x+m.round),q.y*scale,q.z*scale};
         double dist=sqrt(w.dot(w))+m.round;
         if(dist<.0001){t=h;id=j;n=w.unit();break;}h+=dist;
       }
     }else if(m.round){
       V r=m.r-V{1,1,1}*m.round;
       double h=h0;
       for(int s=0;s<64 && h<=h1;s++){
         V q=p+v*h,w=q-V{clamp(q.x,-r.x,r.x),clamp(q.y,-r.y,r.y),clamp(q.z,-r.z,r.z)};
         double dist=sqrt(w.dot(w))-m.round;
         if(dist<.0001){t=h;id=j;n=w.unit();break;}
         h+=dist;
       }
     }else{
       V f{1/m.r.x,1/m.r.y,1/m.r.z};v=v*f;p=p*f;
       double aa=v.dot(v),bb=p.dot(v),cc=p.dot(p)-1,det=bb*bb-aa*cc;
       if(det<0)continue;
       double h=(-bb-sqrt(det))/aa;
       if(h<0||h>t)continue;
       t=h;id=j;n=((p+v*t)*f).rot(m.ang).unit();
     }
   }
 }
};
thread_local unsigned seed;
double rand01(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return seed*2.3283064365386963e-10;}
int main(int argc,char**argv){
 model(atoi(argv[1]));build(0,shapes.size());
 int w=atoi(argv[3]),samples=atoi(argv[4]);
 double angle=atof(argv[2])*.01745329,elev=.246;
 V side{cos(angle),0,-sin(angle)},front{sin(angle),0,cos(angle)},up=V{0,cos(elev),0}-front*sin(elev);
 V view=front*cos(elev)+V{0,sin(elev),0},light=(up*.85-side*.58+view*.61).unit();
 vector<unsigned char> pixels(w*w*4);
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<w;y++)for(int x=0;x<w;x++){
   seed=(1+x+w*y)*2654435761u;
   V o=side*((x+.5-w*.5)*4.1/w)+up*((w*.5-y-.5)*4.1/w)+view*8+V{0,1.66,0};
   Ray r(o,view*(-1));r.cast();if(r.id<0)continue;
   auto&m=shapes[r.id]; V n=r.n,hit=o+r.d*r.t+n*.0005;
   double occ=0,sun=0,phase=rand01()*6.283;
   for(int j=0;j<samples;j++){
     double a=phase+2.39996*j,z=(j+.5)*2/samples-1,rad=sqrt(1-z*z);
     V q{cos(a)*rad,sin(a)*rad,z};
     Ray ao(hit,(n+q).unit(),.78);ao.cast();occ+=1-sqrt(ao.t/.78);
     V l=(light+q*.57).unit();
     if(n.dot(l)>0){Ray shadow(hit,l,3);shadow.cast();sun+=n.dot(l)*min(1.,shadow.t*.72);}
   }
   double ao=1-occ/samples,ndl=sun/samples;
   double f=.755+.103*n.y+.324*ndl+.038*max(0.,-n.y);
   double spec=max(0.,n.dot((light+view).unit()));
   double rim=pow(max(0.,1-n.dot(view)),3);
   V col=(m.c*f+V{19,8,8}*(1-ndl)+V{255,242,219}*(m.shine*(.51*pow(spec,21)+.78*pow(spec,113))+.18*rim+.095*pow(max(0.,n.dot((up-view*.24).unit())),4)))*(ao*.78+.245);
   auto buf=&pixels[(x+y*w)*4];for(int c=0;c<3;c++)buf[c]=clamp(col[c],0.,255.);buf[3]=255;
 }
 png_image img{};img.version=PNG_IMAGE_VERSION;img.width=img.height=w;img.format=PNG_FORMAT_RGBA;
 return !png_image_write_to_file(&img,argv[5],0,pixels.data(),0,NULL);
}

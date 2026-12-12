#pragma once
#include "airframe.hpp"
#include <filesystem>
#include <sstream>
namespace fs=std::filesystem;

V lit(const Jet &jet,const Light &light,V p,V n,V eye,Surface m){
    if(m.kind==1){
        // 机身壳板共用截面的切线，消除不同采样密度造成的高光断带，玻璃不作平滑。
        n=jet.bodyNormal(p,n);
        m=jet.skin(p);
    }
    V v=(eye-p).unit();
    if(n.dot(v)<0)n=-n;
    double nv=n.dot(v), nl=n.dot(light.cam.eye);
    double sun=nl>0?light.visibility(p,nl)*nl:0;
    V h=(v+light.cam.eye).unit(),ref=n*(2*nv)-v;
    double sky=sat(.5+.5*n.z), pavement=step(-.08,-.42,ref.z);
    double fresnel=pow(1-sat(nv),4);
    V env=mix({.43,.48,.54},{.62,.735,.89},sky);
    double ao=sat((p.z+.2)/1.55)*.25+.75;
    double shade=.15*step(0.,1.,sat((5.6-p.z)/3.))*(1.-step(.15,.4,abs(p.x/jet.length-.5)));
    V color=m.c*(env*ao+V{.48,.398,.301}*sun)*(1-shade);
    double spec=pow(sat(h.dot(n)),m.gloss)*sun*m.spec;
    color+=V{235,218,185}*(spec+fresnel*.035);
    double line=exp(-sq((ref.z-.06)*10));
    color+=V{121,149,153}*(m.spec*(.23*line+.073*pavement+.03));
    double brightest=max({color.x,color.y,color.z});
    if(brightest>231) color=color*((231+23*(1-exp(-(brightest-231)/26)))/brightest);
    return color;
}

void render(const Jet& jet,const Light& light,const Cam& c,Image& im,vector<unsigned char>* mask=nullptr){
    ZBuf buffer(im.w,im.h);
    buffer.project(jet,c);
    V eye=c.aim+c.eye*c.dist;
    #pragma omp parallel for schedule(static) num_threads(4)
    for(int y=0;y<im.h;y++)for(int x=0;x<im.w;x++){
        int i=y*im.w+x;
        auto &hit=buffer.data[i];
        if(hit.idx==-1)continue;
        auto &f=jet.triangles[hit.idx];
        double u=hit.u,v=hit.v,w=1.-u-v;
        V p=f.a.p*w+f.b.p*u+f.c.p*v;
        V n=(f.a.n*w+f.b.n*u+f.c.n*v).unit();
        V c0=lit(jet,light,p,n,eye,f.m);
        if(mask)(*mask)[i]=f.tag==Jet::wingSkin?255:0;
        im.pixels[i]=rgba(c0);
    }
}
void squareOff(Cam& cam,const Jet& jet,double w,double h,double margin){
    double l=1e6,r=-1e6,t=l,b=r;
    for(const auto &f:jet.triangles){
        for(auto v:{f.a.p,f.b.p,f.c.p}){
            V p=cam.project(v);
            l=min(l,p.x);r=max(r,p.x);t=min(t,p.y);b=max(b,p.y);
        }
    }
    double m=min(w/(r-l),h/(b-t))*margin;
    cam.scale*=m;cam.cx=w*.5-(l+r-2*cam.cx)*.5*m;
    cam.cy=h*.5-(t+b-2*cam.cy)*.5*m;
}
void view(const Jet& plane,const Light& light,int width,int height,double az,double el,string name) {
    Cam cam({plane.length*.5,0,plane.wide?5.4:3.2},az,el,1,0,0);
    squareOff(cam,plane,width,height,.92);
    Image buf(width,height);
    for(auto &p:buf.pixels)p=rgba(col(0xd9e4ea));
    render(plane,light,cam,buf);
    buf.save(name+".rgba");
}

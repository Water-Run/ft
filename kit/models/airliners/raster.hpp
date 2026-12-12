// 单位为米。机头朝 -X，跨距沿 Y，向上为 Z。无依赖、离线确定性三角形渲染。
#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <iostream>
#include <limits>
#include <string>
#include <vector>
using namespace std;
constexpr double PI=3.14159265358979323846, rad=PI/180;
double sat(double x){return clamp(x,0.,1.);}
double step(double a,double b,double x){double f=sat((x-a)/(b-a));return f*f*(3-2*f);}
double sq(double a){return a*a;}
struct V{
    double x=0,y=0,z=0;
    V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
    V& operator+=(V b){x+=b.x;y+=b.y;z+=b.z;return *this;}
    V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
    V operator-()const{return {-x,-y,-z};}
    V operator*(double k)const{return {x*k,y*k,z*k};}
    V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
    V operator/(double k)const{return *this*(1/k);}
    double dot(V b)const{return x*b.x+y*b.y+z*b.z;}
    V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
    double len()const{return sqrt(dot(*this));}
    V unit()const{return *this/max(1e-12,len());}
};
constexpr V X{1,0,0},Y{0,1,0},Z{0,0,1},one{1,1,1};
V col(unsigned c){return {double(c>>16&255),double(c>>8&255),double(c&255)};}
V mix(V a,V b,double k){return a+(b-a)*k;}
struct Surface{int kind; V c; double spec,gloss;};
Surface mat(unsigned rgb,double s=.16,double g=60,int k=0){return {k,col(rgb),s,g};}
const auto alu=mat(0xb6c2ca,.58,90),steel=mat(0x657383,.46,70),dark=mat(0x2c3948,.18),black=mat(0x141b25,.1),tire=mat(0x232931,.035,12),white=mat(0xfafaf7,.3,88);
struct Vertex{V p,n;};
struct Tri{Vertex a,b,c;Surface m;int tag,part;};
struct Mesh {
    vector<Tri> triangles;
    int tag=0,part=0;
    void face(Vertex a,Vertex b,Vertex c,Surface m){triangles.push_back({a,b,c,m,tag,part});}
    void tri(V a,V b,V c,Surface m){
        auto n=(b-a).cross(c-a).unit();
        face({a,n},{b,n},{c,n},m);
    }
    void quad(V a,V b,V c,V d,Surface m){tri(a,b,c,m);tri(a,c,d,m);}
    template<class F>void grid(int nu,int nv,F f,Surface m){
        vector<Vertex> prev(nv+1),curr(nv+1);
        for(int i=0;i<=nu;i++){
            double u=double(i)/nu;
            for(int j=0;j<=nv;j++){
                double v=double(j)/nv;
                const double du=.001/nu,dv=.001/nv;
                auto n=(f(sat(u+du),v)-f(sat(u-du),v)).cross(f(u,sat(v+dv))-f(u,sat(v-dv))).unit();
                curr[j]={f(u,v),n};
                if(i&&j){
                    face(prev[j-1],curr[j-1],curr[j],m);
                    face(prev[j-1],curr[j],prev[j],m);
                }
            }
            swap(prev,curr);
        }
    }
    void ball(V p,V r,Surface m,int n=12){
        grid(n,2*n,[&](double u,double v){
            double a=(u-.5)*PI,b=2*PI*v;
            return p+r*V{sin(a),cos(a)*cos(b),cos(a)*sin(b)};
        },m);
    }
    void rod(V p,V q,double r,Surface m,int n=10,double rEnd=-1){
        if(rEnd<0)rEnd=r;
        V d=q-p,a=d.cross(abs(d.z)<.98*d.len()?Z:Y).unit(),b=d.unit().cross(a);
        auto rim=[&](double angle){return a*cos(angle)+b*sin(angle);};
        for(int i=0;i<n;i++){
            V t=rim(2*PI*i/n),s=rim(2*PI*(i+1)/n);
            V A=p+t*r,B=p+s*r,C=q+s*rEnd,D=q+t*rEnd;
            face({A,t},{B,s},{C,s},m);face({A,t},{C,s},{D,t},m);
            tri(p,A,B,m);tri(q,C,D,m);
        }
    }
    void box(V p,V d,Surface m){
        V x=X*d.x,y=Y*d.y,z=Z*d.z;
        for(int i:{0,1}){
            auto o=p+z*i;quad(o,o+x,o+x+y,o+y,m);
            o=p+x*i;quad(o,o+z,o+y+z,o+y,m);
            o=p+y*i;quad(o,o+x,o+x+z,o+z,m);
        }
    }
};
struct Cam{
    V aim,right,up,eye;
    double scale,cx,cy,dist;
    Cam(V target,double az,double elev,double s,double x,double y,double d=1e6,double bank=0):aim(target),scale(s),cx(x),cy(y),dist(d){
        az*=rad;elev*=rad;
        eye={-cos(az)*cos(elev),sin(az)*cos(elev),sin(elev)};
        right={-sin(az),-cos(az),0};
        up=eye.cross(right);
        V r=right*cos(bank*rad)+up*sin(bank*rad);
        up=eye.cross(r);right=r;
    }
    V project(V p)const{
        V d=p-aim;double z=d.dot(eye),k=scale*dist/(dist-z);
        return {cx+k*d.dot(right),cy-k*d.dot(up),z};
    }
};
struct Hit{float depth=-1e5f,u=0,v=0;int idx=-1;};
struct ZBuf{
    int w,h;
    vector<Hit> data;
    ZBuf(int width,int height):w(width),h(height),data(w*h){}
    void project(const Mesh &mesh,const Cam &cam) {
        for(size_t index=0;index<mesh.triangles.size();++index){
            const auto &tri=mesh.triangles[index];
            V v0=cam.project(tri.a.p),v1=cam.project(tri.b.p),v2=cam.project(tri.c.p);
            int x0=max(0,(int)floor(min({v0.x,v1.x,v2.x}))),x1=min(w-1,(int)ceil(max({v0.x,v1.x,v2.x}))),
                y0=max(0,(int)floor(min({v0.y,v1.y,v2.y}))),y1=min(h-1,(int)ceil(max({v0.y,v1.y,v2.y})));
            if(x1<x0||y1<y0)continue;
            V b=v1-v0,c=v2-v0;double det=b.x*c.y-b.y*c.x;
            if(abs(det)<1e-10)continue;
            double inv=1/det;
            for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
                double dx=x+.5-v0.x,dy=y+.5-v0.y;
                double u=(dx*c.y-dy*c.x)*inv,v=(dy*b.x-dx*b.y)*inv;
                if(u<0||v<0||u+v>1.0000001)continue;
                double a=(1-u-v)/(cam.dist-v0.z);
                u/=cam.dist-v1.z;v/=cam.dist-v2.z;
                double k=1./(a+u+v);u*=k;v*=k;
                double z=v0.z+b.z*u+c.z*v;
                auto &hit=data[y*w+x];
                if(z>hit.depth)hit={(float)z,(float)u,(float)v,(int)index};
            }
        }
    }
};
struct Light{
    Cam cam;
    ZBuf shadow;
    Light(const Mesh &m,double length,double az,double el,int n):cam({length*.49,0,length*.1},az,el,n/(length*1.22),n*.5,n*.5),shadow(n,n){shadow.project(m,cam);}
    double visibility(V p,double ndotl)const{
        V uv=cam.project(p);
        double shade=0,bias=.024+1.3/(cam.scale*max(.20,ndotl));
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
            int x=int(uv.x+i*.94),y=int(uv.y+j*.94);
            if(x<0||y<0||x>=shadow.w||y>=shadow.h)continue;
            const auto& other=shadow.data[y*shadow.w+x];
            shade+=other.depth>uv.z+bias;
        }
        return 1-shade/9;
    }
};
struct Pixel{unsigned char r,g,b,a;};
Pixel rgba(V c,double a=1){return {(uint8_t)clamp(c.x+.5,0.,255.),(uint8_t)clamp(c.y+.5,0.,255.),(uint8_t)clamp(c.z+.5,0.,255.),(uint8_t)(255*sat(a)+.5)};}
struct Image{
    int w,h; vector<Pixel> pixels;
    Image(int width,int height):w(width),h(height),pixels(w*h){}
    void save(string name)const{
        ofstream out(name,ios::binary);out.write(reinterpret_cast<const char*>(pixels.data()),pixels.size()*4);
        if(!out)throw runtime_error("cannot write "+name);
    }
};

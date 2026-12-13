#include "views.hpp"
#include "apron.hpp"

// 世界单位为米。X 向右、Y 远离镜头、Z 向上。五架飞机以刚体姿态变换进入同一针孔相机。
// 相机回到飞机的局部坐标系，用原机体空间计算蒙皮、反光和阴影，无二次缩放。
namespace {
constexpr double lens=2900, horizon=610;
const double tilt=atan((horizon-450)/lens);
const V eye{0,0,22}, right=X, up{0,-sin(tilt),cos(tilt)}, back=right.cross(up);
const V sunDir=V{.47,-.76,.65}.unit();
const V reference{15.30,2.09,2.54};
// 可见翼面上缘、翼尖、后缘和与挂架相交的凹口。按原画投影像素采样。
// 画板坐标 (124,52) 是画布原点，截图缩小一半后起笔仍落在 (320,180)。
const array<V,13> contour={{
    {516,308},{406,300},{312,294},{262,286},{226,298},{232,302},{368,326},
    {418,332},{448,344},{516,332},{522,322},{494,320},{516,308}
}};
// 淡色底漆和成画都使用原来的可见面。成画直接保留客机原材质的明暗。
V primer(V metal){
    return mix(metal,col(0xf4f2ea),.80);
}
bool painted(double x,double y){
    bool in=false;
    for(size_t i=1;i<contour.size();i++){
        V a=contour[i-1],d=contour[i]-a;
        double t=sat(((x-a.x)*d.x+(y-a.y)*d.y)/d.dot(d));
        if(sq(x-a.x-t*d.x)+sq(y-a.y-t*d.y)<sq(4.5))return true;
        if((a.y>y)!=(a.y+d.y>y)&&x<a.x+(y-a.y)*d.x/d.y)in=!in;
    }
    return in;
}
struct Pose {
    V x,y,z,origin;
    Pose(double az,double pitch,V center,V pivot){
        V tail{-sin(az*rad),cos(az*rad),0};
        x=tail*cos(pitch*rad)-Z*sin(pitch*rad);
        y=Z.cross(tail);z=x.cross(y);
        origin=center-rotate(pivot);
    }
    V rotate(V p)const{return x*p.x+y*p.y+z*p.z;}
    V local(V p)const{return {x.dot(p),y.dot(p),z.dot(p)};}
    Cam camera(double factor=1,double cx=480,double cy=450)const{
        Cam c({},0,0,1,cx*factor,cy*factor,1);
        c.eye=local(back);c.right=local(right);c.up=local(up);
        c.dist=(eye-origin).dot(back);c.aim=local(eye-origin)-c.eye*c.dist;
        c.scale=factor*lens/c.dist;
        return c;
    }
    Light sun(const Jet& jet,int size=2830)const{
        V v=local(sunDir);
        return Light(jet,jet.length,atan2(v.y,-v.x)/rad,asin(v.z)/rad,size);
    }
};
V ray(double x,double y){return -back+right*((x-480)/lens)+up*((450-y)/lens);}
V point(double x,double y,double depth){return eye+ray(x,y)*depth;}
V rgb(Pixel a){return {double(a.r),double(a.g),double(a.b)};}
const V paper=col(0xf9faf7);
struct Airport{
    double az=70,pitch=14.1,depth=137,parking=-18,farDepth=341,farX=525;
    Pose runway()const{return Pose(az,pitch,point(574,304,depth),reference);}
    Pose stand()const{
        V center=point(farX,450,farDepth);
        center.z=0;
        return Pose(parking,0,center,{35.33,0,0});
    }
};
void bounds(const Image& frame,const string& id,int k){
    int l=frame.w,r=0,t=frame.h,b=0;
    for(int y=0;y<frame.h;y++)for(int x=0;x<frame.w;x++)if(frame.pixels[y*frame.w+x].a){
        l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y);
    }
    cerr<<id<<" bounds "<<l/k<<" "<<t/k<<" "<<r/k<<" "<<b/k<<"\n";
    if(min({l,t,frame.w-r-1,frame.h-b-1})<=0)cerr<<"outside canvas\n";
}
// 航站楼前的三个停机位。位置和朝向均在米制世界中定义，所有机身保持原尺寸。
struct Gate{
    const char* label;
    bool wide;
    double east,north,yaw;
    unsigned fin,accent,lower,engine;
    Pose pose()const{return Pose(yaw,0,{east,north,0},{wide?35.33:19.75,0,0});}
};
const array<Gate,3> gates={{
    {"747 violet",true,-70,722,128,0x69399e,0xf178a1,0x594677,0x7542a3},
    {"737 jade",false,-10,736,121,0x008275,0x61dfba,0x017c72,0x078979},
    {"737 amber",false,82,724,229,0xff8915,0xffde57,0xc4520e,0xff9520}
}};
void repaint(Jet& jet,const Gate& gate){
    // 舱窗和舱门由机身材质逐点计算。尾翼、短舱、翼梢按网格的原材质替换。
    auto base=mat(gate.fin,.26,72),stripe=mat(gate.accent,.32,74);
    auto motor=mat(gate.engine,.4,120),lower=mat(gate.lower,.27,76);
    auto same=[](Surface a,Surface b){return (a.c-b.c).len()<.001;};
    for(auto& t:jet.triangles){
        if(same(t.m,jet.tail)){
            t.m=base;
            if(t.part==4)t.tag=70;
        }else if(same(t.m,jet.trim))t.m=stripe;
        else if(same(t.m,jet.cowling))t.m=motor;
        else if(same(t.m,jet.belly))t.m=lower;
    }
    jet.tail=base;jet.trim=stripe;jet.belly=lower;jet.cowling=motor;
}
void atGate(Image& sky,const Gate& gate,int scale){
    const int w=sky.w,h=sky.h;
    Jet jet(gate.wide);
    repaint(jet,gate);
    auto pose=gate.pose();
    auto c=pose.camera(scale);
    auto sun=pose.sun(jet,1536);
    Image im(w,h);
    // 用渲染器的可见面掩码取垂尾。小翼等部位不参与斜纹着色。
    for(auto& tri:jet.triangles)tri.tag=tri.tag==70?Jet::wingSkin:0;
    vector<unsigned char>fin(w*h,0);
    render(jet,sun,c,im,&fin);
    bounds(im,gate.label,scale);
    // 地面阴影由本机的深度图反投影。远处喷漆对比度较近处略低。
    #pragma omp parallel for schedule(static) num_threads(4)
    for(int j=560*scale;j<790*scale;j++)for(int i=0;i<w;i++){
        int idx=j*w+i;
        auto px=im.pixels[idx];
        double x=(i+.5)/scale,y=(j+.5)/scale;
        if(px.a){
            V color=rgb(px);
            if(fin[idx]){
                const V o=pose.local(eye-pose.origin),d=pose.local(ray(x,y));
                V p=o-d*(o.y/d.y);
                double sweep=p.z/(gate.wide?19.41:12.55)-(p.x/jet.length-.8)*1.22;
                if(sweep>.50&&sweep<.605)color=mix(color,col(gate.accent),.92);
                else if(sweep>.63&&sweep<.657)color=mix(color,paper,.79);
                else color=mix(color,col(gate.fin),.31);
            }
            sky.pixels[idx]=rgba(mix(color,col(0xbed3dd),.099));
        }else if(y>=684){
            V d=ray(x,y),ground=pose.local(eye-d*(eye.z/d.z)-pose.origin);
            if(abs(ground.y)>42||ground.x<-12||ground.x>jet.length+23)continue;
            V color=rgb(sky.pixels[idx]);
            double dist=ground.x/jet.length;
            if(abs(ground.y)<.22&&dist>.08&&dist<1.15)color=col(0xe7b454);
            double ao=exp(-sq((dist-.47)/.37)-sq(ground.y/(gate.wide?6.5:3.8)));
            double shade=1-sun.visibility(ground,1);
            sky.pixels[idx]=rgba(color*V{1-.34*shade,1-.32*shade,1-.28*shade}*(1-.31*ao));
        }
    }
}
// 近景上色的机翼是平整金属面。去掉通用模型为近距离结构展示添加的
// 纵横分缝细杆，保留翼梢、吊架、翼下整流罩以及飞机其余部件的材质。
void smoothWing(Jet& jet){
    if(jet.wide)throw runtime_error("only the climbing 737 is painted");
    auto& tris=jet.triangles;
    tris.erase(remove_if(tris.begin(),tris.end(),[](const Tri& tri){
        return (tri.part==2||tri.part==3)&&!tri.tag&&(tri.m.c-steel.c).len()<.001;
    }),tris.end());
    for(auto& tri:tris)if(tri.tag==Jet::wingSkin)tri.m=mat(0xe1e5e7,.235,82);
}
void scene(const Airport& a,int scale){
    const int w=960*scale,h=900*scale;
    const auto near=a.runway(),far=a.stand();
    Cam plane=near.camera(scale),deck=far.camera(scale),floor=far.camera();
    // 重投影验证。每架飞机都必须把相机和光线变回同一个世界坐标。
    for(const auto& pose:{near,far}){
        auto c=pose.camera();
        if((pose.rotate(c.aim+c.eye*c.dist)+pose.origin-eye).len()>1.e-7||
          abs(c.scale*c.dist-lens)>1.e-7)throw runtime_error("camera mismatch");
    }
    auto pin=plane.project(reference)/scale;
    if(abs(pin.x-574)+abs(pin.y-304)>1.e-6)throw runtime_error("camera moved");
    ofstream points("path.json");
    points<<"[";
    for(size_t i=0;i<contour.size();i++){
        V p=contour[i];
        int x=int((p.x+124)/2), y=int((p.y+52)/2);
        points<<(i?",":"")<<"["<<x<<", "<<y<<"]";
        cerr<<x<<","<<y<<"  ";
    }
    points<<"]\n";
    cerr<<"wing distance "<<a.depth<<" m, parked "<<a.farDepth<<" m, horizon "<<horizon<<"\n";
    Image sky(w,h),pan(2*w,h),under(w,h),ink(w,h),finished(w,h),nearJet(w,h);
    {
        Jet jumbo(true);
        auto sun=far.sun(jumbo);
        Image jumboLayer(w,h);
        render(jumbo,sun,deck,jumboLayer);
        bounds(jumboLayer,"747",scale);
        #pragma omp parallel for schedule(static) num_threads(4)
        for(int j=0;j<h;j++)for(int i=0;i<w;i++){
            int idx=j*w+i;
            double x=(i+.5)/scale,y=(j+.5)/scale;
            sky.pixels[idx]=rgba(y<684?apron::backdrop(x,y):apron::pavement(x,y,floor,sun));
        }
        // 停机位之间留出翼梢净距，前排 747 在后排上方合成。
        for(const auto& gate:gates)atGate(sky,gate,scale);
        for(int i=0;i<w*h;i++){
            auto b=jumboLayer.pixels[i];
            if(b.a)sky.pixels[i]=rgba(mix(rgb(b),col(0xc2d4e3),.085));
        }
        #pragma omp parallel for schedule(static) num_threads(4)
        for(int j=0;j<h;j++)for(int i=0;i<2*w;i++){
            const int x0=i-w/2;
            double x=(x0+.5)/scale,y=(j+.5)/scale;
            pan.pixels[j*w*2+i]=(x0>=0&&x0<w)?sky.pixels[j*w+x0]:
                rgba(y<684?apron::backdrop(x,y):apron::pavement(x,y,floor,sun));
        }
        pan.save("ground.rgba");
    }
    vector<unsigned char>mask(w*h,0);
    Jet jet(false);smoothWing(jet);
    auto sun=near.sun(jet);
    render(jet,sun,plane,nearJet,&mask);
    bounds(nearJet,"737",scale);
    int area=0,missed=0;
    for(int j=0;j<h;j++)for(int i=0;i<w;i++){
        int idx=j*w+i;
        double x=(i+.5)/scale,y=(j+.5)/scale;
        auto p=nearJet.pixels[idx];
        V c=p.a?rgb(p):rgb(sky.pixels[idx]);
        // 不上色时保留整架灰翼飞机，保留面板线及翼下结构遮挡。
        under.pixels[idx]=rgba(c);
        if(mask[idx]){
            area++;missed+=!painted(x,y);
            under.pixels[idx]=rgba(primer(c));
            ink.pixels[idx]=rgba(c);
        }
        finished.pixels[idx]=rgba(c);
    }
    cerr<<"wing samples "<<area<<", outside brush "<<missed<<"\n";
    if(area<5000||missed)throw runtime_error("contour not covering visible wing");
    under.save("base.rgba");ink.save("ink.rgba");finished.save("complete.rgba");
}
// 片头停在画板初态，片尾从成画继续。每帧都在三维空间移动，相机不变。
// 图集只是渲染缓存。单帧的裁切边界只决定写入的矩形，不影响焦距。
void flight(const Airport& a){
    constexpr int width=1152,height=384,cols=6,rows=4,count=cols*rows,frames=count*4;
    Jet jet(false);smoothWing(jet);const auto initial=a.runway();
    auto sun=initial.sun(jet);
    ofstream script("flight.json");
    script<<"{\"w\":"<<width<<",\"h\":"<<height<<",\"cols\":"<<cols<<",\"count\":"<<count<<",\"frames\":[";
    // 近侧翼面始终存在。进场用灰白底漆，离场与上色后的画板完全同色。
    for(int reel=0;reel<2;reel++){
        for(int strip=0;strip<4;strip++){
            Image sheet(width*cols,height*rows);
            for(int k=0;k<count;k++){
                int j=strip*count+k;
                double u=double(j)/(frames-1);
                // 机头方向固定。机身仰角 14.1 度，爬升轨迹略平。
                double meters=reel?32*(u-1):50*u;
                auto pose=initial;
                pose.origin+=V{sin(a.az*rad),-cos(a.az*rad),tan(10.5*rad)}*meters;
                Cam c=pose.camera();
                auto center=c.project({19.8,0,3.45});
                int ox=round(center.x)-width/2,oy=round(center.y)-height/2;
                c.cx-=ox;c.cy-=oy;
                if(j||reel)script<<",";
                script<<"["<<ox<<","<<oy<<"]";
                Image im(width,height);
                vector<unsigned char> mask(width*height,0);
                render(jet,sun,c,im,&mask);
                for(int y=0;y<height;y++)for(int x=0;x<width;x++){
                    auto p=im.pixels[y*width+x];
                    if(!p.a)continue;
                    if(x==0||x==width-1||!y||y==height-1)throw runtime_error("increase flight frame bounds");
                    if(reel&&mask[y*width+x])p=rgba(primer(rgb(p)));
                    sheet.pixels[(k/cols*height+y)*sheet.w+k%cols*width+x]=p;
                }
            }
            int n=4*reel+strip;
            sheet.save("motion"+to_string(n)+".rgba");cerr<<"flight atlas "<<n<<"\n";
        }
    }
    script<<"]}\n";
}
}
int main(int argc,char **argv){
    fs::create_directories("out/aircraft");
    fs::current_path("out/aircraft");
    Airport airport;
    double *options[]={&airport.az,&airport.pitch,&airport.depth,&airport.parking,&airport.farDepth,&airport.farX};
    for(int i=3;i<argc&&i<9;i++)*options[i-3]=stod(argv[i]);
    if(argc>1&&string(argv[1])=="flight")flight(airport);
    else scene(airport,argc>2?stoi(argv[2]):2);
}

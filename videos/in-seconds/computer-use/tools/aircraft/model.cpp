#include "views.hpp"
#include "apron.hpp"

// 两个相机生成绘画图层。起笔点按既有实验固定到画布内的 (574,304)。
void airport(const Jet& plane,const Light& sun,string id,int argc,char **argv){
    auto opt=[&](int i,double def){return argc>i?stod(argv[i]):def;};
    bool wide=plane.wide;
    int scale=int(opt(2,2));
    int w=960*scale,h=900*scale;
    Image image(w,h);
    vector<unsigned char>mask(w*h,0);
    double angle=opt(3,69),elev=opt(4,-11.7),pitch=opt(5,-13.4),distance=opt(6,174);
    double largeAngle=opt(7,-43.5),largeEl=opt(8,1.5),largeDist=opt(9,178);
    Cam cam=wide?Cam({35.33,0,5.40},largeAngle,largeEl,1,0,0,largeDist):
                 Cam({18.0,0,3.2},angle,elev,1,0,0,distance,pitch);
    if(wide){
        squareOff(cam,plane,w,418*scale,.937);
        cam.cy+=452*scale;
    }else{
        const array<V,4> corners={V{15.30,2.09,2.54},V{24.17,17.21,4.37},
                                  V{26.11,17.21,4.34},V{21.3,2.11,2.12}};
        squareOff(cam,plane,w,454*scale,opt(10,.906));
        auto p=cam.project(corners[0]);
        cam.cx+=574*scale-p.x;cam.cy+=304*scale-p.y;
        ofstream points("path.json");
        points<<"[";
        for(int i=0;i<=4;i++){
            V p=cam.project(corners[i%4])/scale;
            int a=320+3*int(round((p.x-574)/6)), b=180+3*int(round((p.y-304)/6));
            points<<(i?",":"")<<"["<<a<<", "<<b<<"]";
            cerr<<a<<","<<b<<"  ";
        }
        points<<"]\n";
    }
    render(plane,sun,cam,image,&mask);
    int x0=w,x1=0,y0=h,y1=0;
    for(int y=0;y<h;y++)for(int x=0;x<w;x++){
        auto &px=image.pixels[y*w+x];
        if(!px.a)continue;
        x0=min(x,x0);x1=max(x,x1);y0=min(y,y0);y1=max(y,y1);
    }
    cerr<<"  "<<id<<" bounds "<<x0/scale<<" "<<y0/scale<<" "<<x1/scale<<" "<<y1/scale<<"\n";
    image.save(id+"-scene.rgba");
    if(!wide){
        ofstream("wing.gray",ios::binary).write((char*)mask.data(),mask.size());
        // 移去近侧翼面，保留被机翼挡住的机身、挂架和天空，给画笔留出空位。
        Jet bare=plane;
        auto &tris=bare.triangles;
        tris.erase(remove_if(tris.begin(),tris.end(),[](const Tri& t){return t.tag==Jet::wingSkin;}),tris.end());
        Image visible(w,h);
        render(bare,sun,cam,visible);
        visible.save("unpainted.rgba");
    }else{
        // 画板上的三层。底画、由操作绘制的白色翼面、在白色之上的固定结构与明暗。
        Image under(w,h),ink(w,h),finished(w,h);
        Cam deck=cam;deck.scale/=scale;deck.cx/=scale;deck.cy/=scale;
        Image upper(w,h),behind(w,h);
        ifstream("unpainted.rgba",ios::binary).read((char*)behind.pixels.data(),behind.pixels.size()*4);
        ifstream top("737-scene.rgba",ios::binary),stencil("wing.gray",ios::binary);
        top.read((char*)upper.pixels.data(),upper.pixels.size()*4);
        stencil.read((char*)mask.data(),mask.size());
        if(!top||!stencil)throw runtime_error("missing aircraft buffers");
        #pragma omp parallel for schedule(static) num_threads(4)
        for(int j=0;j<h;j++)for(int i=0;i<w;i++){
            int idx=j*w+i;
            double x=(i+.5)/scale,y=(j+.5)/scale;
            auto a=upper.pixels[idx],b=image.pixels[idx];
            V paper=col(0xf9faf7);
            V sky=y<704?apron::backdrop(x,y):apron::pavement(x,y,deck,sun);
            V c=a.a?V{double(a.r),double(a.g),double(a.b)}:b.a?V{double(b.r),double(b.g),double(b.b)}:sky;
            if(y>560&&b.a)c=mix(c,col(0xc0cfda),.035);
            under.pixels[idx]=rgba(c);
            if(y>202&&y<397&&x>141&&x<610){
                if(mask[idx]){
                    // 在翼面上的明暗罩保留铝合金的反光。白色油漆在这一层下面。
                    V target=mix(c,paper,.67);
                    double trans=clamp(min({target.x/paper.x,target.y/paper.y,target.z/paper.z})-.055,.16,.935);
                    ink.pixels[idx]=rgba((target-paper*trans)/(1-trans),1-trans);
                    auto raw=behind.pixels[idx];
                    under.pixels[idx]=rgba(raw.a?V{double(raw.r),double(raw.g),double(raw.b)}:sky);
                    c=target;
                }else ink.pixels[idx]=rgba(c);
            }
            finished.pixels[idx]=rgba(c);
        }
        under.save("base.rgba");ink.save("ink.rgba");finished.save("complete.rgba");
    }
}
int main(int argc,char **argv){
    fs::create_directories("out/aircraft");
    fs::current_path("out/aircraft");
    for(int i=0;i<=1;i++){
        Jet jet(i);
        Light sun(jet,jet.length,i?-14:43,42,3200);
        airport(jet,sun,i?"747":"737",argc,argv);
    }
}

// 波音客机的参数化造型，坐标依据见 research/MATERIALS.md。
#pragma once
#include "raster.hpp"
struct Station{double x,half,top,low;};
struct Jet:Mesh{
    bool wide;
    double length;
    vector<Station> sections;
    Surface tail, trim, cowling, belly;
    static constexpr int wingSkin=42;
    Jet(bool jumbo):wide(jumbo),length(wide?70.66:39.47){
        tail=mat(wide?0x9e2929:0x113760,.28,72);
        trim=mat(wide?0xe46935:0x269ab7,.29);
        cowling=mat(wide?0xe4ebed:0x23577e,.42,120);
        belly=mat(wide?0xa9b8c2:0x214664,.26);
        if(wide)sections={
            {0,.013,5.50,5.46},{.12,.56,5.94,5.04},{.36,.96,6.25,4.73},
            {1,1.55,6.83,4.28},{1.95,2.05,7.39,3.77},{3.1,2.47,8.05,3.28},
            {4.08,2.70,8.62,2.99},{4.76,2.87,9.22,2.82},{6.4,3.075,9.96,2.49},
            {8.3,3.21,10.36,2.22},{11.3,3.25,10.55,2.035},{20.8,3.25,10.55,1.99},
            {22.9,3.25,10.36,1.99},{25.3,3.25,9.78,1.99},{28.5,3.25,8.87,1.99},
            {30,3.25,8.69,1.99},{34,3.25,8.65,1.99},{48.7,3.25,8.65,1.99},
            {51,3.23,8.65,2.05},{53.5,3.13,8.62,2.30},{56,2.91,8.60,2.83},
            {59.6,2.41,8.54,3.97},{63,1.80,8.42,5.21},{67.2,.94,8.17,6.65},
            {69.6,.25,7.93,7.48},{70.2,.1,7.81,7.62}};
        else sections={
            {0,.012,2.41,2.39},{.05,.23,2.58,2.24},{.22,.47,2.78,2.09},
            {.55,.77,3.02,1.91},{1.12,1.09,3.31,1.63},{1.62,1.315,3.48,1.423},
            {2.01,1.41,3.91,1.34},{2.65,1.57,4.35,1.22},{3.65,1.73,4.78,1.14},
            {5.1,1.85,5.06,1.10},{7.6,1.88,5.2,1.1},{27.7,1.88,5.2,1.1},
            {29,1.86,5.21,1.19},{30.6,1.77,5.23,1.49},{32.7,1.55,5.28,2.01},
            {34.2,1.30,5.25,2.46},{36, .91,5.19,3.20},{37.5,.54,5.12,4.01},{38.08,.31,5.06,4.47}};
        hull();wings();part=5;empennage();part=6;gear();part=7;fittings();
    }
    // 相邻断面用保形 Hermite 曲线衔接，避免尖锥与平顶圆筒的拼接痕迹。
    Station station(double x)const {
        int i=0,n=int(sections.size());
        while(i<n-2 && sections[i+1].x<x)i++;
        auto a=sections[max(0,i-1)],b=sections[i],c=sections[i+1],d=sections[min(n-1,i+2)];
        double L=c.x-b.x,t=sat((x-b.x)/L);
        auto val=[=](double Station::*m) {
            double l=b.*m,r=c.*m, slope=(r-l)/L;
            auto weighted=[&](double delta,double dx){
                if(dx==0)return slope;
                double k=delta/dx;
                return slope*k<=0?0:2*slope*k/(slope+k);
            };
            double p=weighted(l-a.*m,b.x-a.x),q=weighted(d.*m-r,d.x-c.x);
            return l+(r-l)*t*t*(3-2*t)+L*t*(1-t)*(p*(1-t)-q*t);
        };
        return {x,val(&Station::half),val(&Station::top),val(&Station::low)};
    }
    double axis(Station a)const{
        double center=(a.low+a.top)*.5;
        if(wide)center-=(max(0.,a.top-8.65))*.45;
        return center;
    }
    V ring(double x,double ang)const{
        auto s=station(x);double z=axis(s),h=cos(ang);
        double u=sin(ang);
        if(wide && h>0){
            double k=step(8.65,10.35,s.top);
            u*=1-k*(.125*step(.08,.53,h)+.03*h-.055*step(.55,.83,h));
        }
        return {x,s.half*u,z+(h>0?s.top-z:z-s.low)*h};
    }
    struct Rim{V bottom,top;double foot,head;};
    // 风挡用实测图像中的中心柱、转角柱、侧柱、后缘放样。
    // 不在壳体上按颜色阈值切窗。下沿前接鼻锥，上沿后接驾驶舱顶，玻璃与机身共边。
    void flightDeck(){
        const double end=wide?11.3:7.6;
        vector<Rim> r;
        if(wide)r={
          {{4.06,0,8.60},{4.68,0,9.17},0,0},
          {{4.53,.87,8.67},{4.99,.78,9.24},21,17},
          {{4.98,1.29,8.57},{5.32,1.14,9.23},32,25},
          {{5.68,1.59,8.47},{5.85,1.44,9.15},41,34}};
        else r={
          {{1.62,0,3.48},{2.01,0,3.91},0,0},
          {{2.12,.80,3.415},{2.50,.73,3.92},37,28},
          {{2.66,1.30,3.24},{2.92,1.18,3.925},60,47},
          {{3.39,1.60,3.44},{3.43,1.42,3.89},70,58}};
        auto last=r.back();
        for(double a:{wide?66.:92.,117.,180.}) {
            r.push_back({ring(last.bottom.x,a*rad),ring(last.top.x,a*rad),a,a});
        }
        Surface enamel=mat(0xf8f8f6,.31,88,1);
        for(int sign:{-1,1})for(size_t i=0;i+1<r.size();i++){
            auto A=r[i],B=r[i+1];
            auto reflect=[=](V p){p.y*=sign;return p;};
            auto edge=[&](double f,bool top){
                double a=top?A.head:A.foot,b=top?B.head:B.foot;
                V p=top?A.top:A.bottom,q=top?B.top:B.bottom;
                V uv=mix(p,q,f);
                if(i>=4)return ring(uv.x,(a+(b-a)*f)*rad);
                if(i==3) {
                    double k=1-step(0.,1.,f);
                    return ring(uv.x,(a+(b-a)*f)*rad)+(p-ring(p.x,a*rad))*k;
                }
                return uv;
            };
            for(int side=0;side<=1;side++){
                grid(side?28:42,18,[&](double k,double f){
                    double a=side?A.head:A.foot,b=side?B.head:B.foot;
                    V target=edge(f,side);
                    double progress=side?k:k*k;
                    double x=side ? target.x+(end-target.x)*progress : target.x*progress;
                    double angle=(a+(b-a)*f)*rad;
                    const double joinLength=wide?(side?3.4:2.7):(side?1.65:1.16);
                    double influence=1-step(0.,joinLength,abs(x-target.x));
                    return reflect(ring(x,angle)+(target-ring(target.x,angle))*influence);
                },enamel);
            }
            auto panel=[&](double k,double f){return reflect(mix(edge(f,false),edge(f,true),k));};
            if(i>=3){grid(6,18,panel,enamel);continue;}
            part=1;
            auto tint=mat(i==0?0x101e2e:i==1?0x182837:0x101822,.11,79);
            // 六扇独立窗，夹层玻璃边缘的反光比中间亮，边框有可见厚度。
            for(double height:{0.,1.})rod(panel(height,0),panel(height,1),.019,steel,8);
            for(double side:{0.,1.})rod(panel(0,side),panel(1,side),.022,alu,8);
            for(int k=0;k<12;k++){
                double a=k/12.,b=(k+1)/12.;
                auto pane=tint;
                pane.c+=V{26,47,59}*pow(b,1.65);
                quad(panel(a,0),panel(a,1),panel(b,1),panel(b,0),pane);
            }
            rod(panel(0,0),panel(1,0),i==0?.038:.030,white,9);
            if(i==0) {
                V d=panel(.065,.91),e=panel(.045,.08);
                rod(d,e,.017,black,7);
                rod(panel(0,.84),mix(d,e,.52),.014,dark,7);
            }
            part=0;
        }
    }
    void hull(){
        flightDeck();
        for(size_t i=1;i<sections.size();i++){
            double a=sections[i-1].x,b=sections[i].x;
            if(a<(wide?11.3:7.6))continue;
            grid(max(5,int((b-a)*1.4)),104,[&](double u,double v){
                return ring(a+(b-a)*u,2*PI*v);
            },mat(0xf8f8f6,.31,88,1));
        }
        const auto last=sections.back();
        rod({last.x-.04,0,axis(last)},{last.x+.04,0,axis(last)},wide?.093:.216,steel,32);
        rod({last.x+.04,0,axis(last)},{last.x+.06,0,axis(last)},wide?.078:.175,black,32);
        // 机腹整流罩两侧向后收束，根部接机翼，机腹保持平顺。
        grid(56,68,[=](double u,double v){
            double x=(wide?16.9:11.3)+u*(wide?28.2:15.9);
            double k=step(.0,.35,u)*step(1,.67,u),a=v*2*PI;
            double w=(wide?2.08:1.18)+k*(wide?1.46:1.04);
            double d=cos(a), z=(wide?3.57:2.21)+(d>0?1:.75)*w*d*.55;
            return V{x,w*sin(a),z-(wide?.41:.35)};
        },wide?mat(0xa1b1bc,.24):belly);
    }
    V bodyNormal(V p,V n)const {
        if(p.x<=(wide?11.3:7.6)){
            auto st=station(p.x);
            double h=axis(st);
            double alpha=acos(clamp((p.z-h)/(p.z>h?st.top-h:h-st.low),-1.,1.))*(p.y>0?1:-1);
            V da=ring(p.x,alpha+.003)-ring(p.x,alpha-.003);
            V dx=ring(p.x+.024,alpha)-ring(p.x-.024,alpha);
            V unit=dx.cross(da).unit();
            n=mix(n,unit*(n.dot(unit)<0?-1:1),.87).unit();
        }
        return n;
    }
    Surface skin(V p)const {
        const double x=p.x,z=p.z;
        auto coat=white;
        double waist=wide?3.73:1.615;
        double rail=waist+(wide?.09:.15)*step(5,0,x);
        rail+=(wide?1.10:1.17)*step(.69*length,.95*length,x);
        if(z<rail)coat=belly;
        if(z>rail&&z<rail+(wide?.12:.096))coat=trim;
        if(!wide&&x<1.85&&z>rail&&abs(z-2.46)<.012)coat=mat(0xd4d9dd);
        if(wide&&z>rail+.135&&z<rail+.225)coat=tail;
        if(wide&&z>5.44&&z<5.61)coat=mat(0xad3828,.18);
        double belt=wide?6.04:3.53;
        bool upper=wide && z>7.40;
        if(upper)belt=8.94;
        const double pitch=wide?.51:.508;
        const double nose=wide?1.05:6.14;
        const double rowCenter=x-remainder(x-nose,pitch);
        if(rowCenter>(upper?8.46:nose-.205)&&rowCenter<(upper?21.6:wide?58.3:31.15)&&abs(z-belt)<.28) {
            double d=abs(x-rowCenter);
            const double wx=wide?.149:.128,wz=wide?.207:.182;
            double ellipse=sq(max(0.,d-wx*.34)/(wx*.66))+sq(max(0.,abs(z-belt)-wz*.42)/(wz*.58));
            if(ellipse<1)coat=mat(z>belt+.09?0x405569:0x203246,.19);
            else if(ellipse<1.6)coat=mat(0xbac8cd);
        }
        const double sill=upper?7.78:wide?5.07:2.68;
        auto door=[&](double at,double w,double lo,double hi,bool porthole){
            double width=w*.5,half=(hi-lo)*.5,middle=lo+half;
            // 先按中心位置决定整扇窗是否存在，以免在门边留下半扇舷窗。
            if(abs(z-belt)<.28&&abs(rowCenter-at)<width+.245)coat=white;
            if(abs(x-at)>width+.08||abs(z-middle)>half+.08)return;
            double radius=.14;
            double q=hypot(max(0.,abs(x-at)-width+radius),max(0.,abs(z-middle)-half+radius))-radius;
            if(abs(q)<.021)coat=steel;
            if(porthole&&sq((x-at)/.085)+sq((z-middle-.22)/.112)<1)coat=dark;
            if(abs(z-middle+.095)<.027&&abs(x-at)<.108)coat=steel;
        };
        if(upper)door(14,1,sill,sill+1.92,true);
        else if(wide)for(double d:{9.4,19.95,31.7,43.5,54.9})door(d,1.12,sill,sill+2.12,true);
        else{
            for(double d:{4.84,32.22})door(d,.88,sill,sill+1.89,true);
            for(double d:{17.24,18.37})door(d,.6,2.99,4.01,true);
        }
        // 雷达罩拼缝和小面板。
        if(abs(x-(wide?.86:1.20))<.013)coat=mat(0xbec7cf);
        if(z<rail-.4 && abs(z-rail+1.1)<.025 && x>length*.25&&x<length*.60)coat=steel;
        if(z>rail-.8&&z<(wide?5.16:2.52)){
            for(double loc:{wide?12.3:9.4,wide?47.3:26.7}){
                double w=wide?1.61:.905;
                if(p.y>0 && (abs(abs(x-loc)-w)<.017||abs(z-rail-.49)<.017)&&abs(x-loc)<w+.02&&z<rail+.5)coat=steel;
            }
        }
        return coat;
    }
    // 每对横截面之间建立有厚度、有下反弯的翼面。表中依次为半展、前缘、后缘、高度和厚度。
    struct Foil{double d,le,te,z,t;};
    void foil(vector<Foil> a,int side,bool vertical,int role){
        auto point=[=](Foil f,double r,double v){
            double chord=f.te-f.le;
            double k=.5-.5*cos(v*2*PI);
            double thick=f.t*5*(.2969*sqrt(k)-.126*k-.3516*k*k+.2843*k*k*k-.1036*k*k*k*k);
            double x=f.le+chord*k,h=(v<.5?1:-1)*thick;
            h+=sin(k*PI)*chord*(vertical?0:.012);
            if(role==0&&!wide&&f.d<12.2)h-=max(0.,k-.76)*chord*.19;
            if(vertical)return V{x,h,f.d};
            return V{x,side*(f.d-sin(r)*h),f.z+cos(r)*h};
        };
        for(size_t i=1;i<a.size();i++){
            auto b=a[i-1],c=a[i];
            double roll=atan2(c.z-b.z,c.d-b.d);
            auto at=[=](double u,double v){
                return point({b.d+(c.d-b.d)*u,b.le+(c.le-b.le)*u,b.te+(c.te-b.te)*u,
                    b.z+(c.z-b.z)*u,b.t+(c.t-b.t)*u},roll,v);
            };
            int nu=6;
            for(auto part:array<array<double,2>,6>{{{0,.083},{.083,.36},{.36,.5},{.5,.637},{.637,.917},{.917,1}}}){
                Surface paint=mat(0xe5ebee,.26,88);
                if(role==0)paint=side>0&&!wide?white:mat(0xdbdfe0,.27,58);
                if(role==2||role==3)paint=tail;
                if(part[0]<.001||part[1]==1)paint=alu;
                if(role==2 && i==a.size()-1)paint=trim;
                if(part[0]==.36 || part[0]==.5)paint=(role==2||role==3)?tail:mat(0xbccad1,.36,80);
                tag=role==0&&side>0&&!wide?wingSkin:0;
                grid(nu,10,[&](double u,double v){return at(u,part[0]+(part[1]-part[0])*v);},paint);
            }
            tag=0;
            if(role==0||role==1){
                for(double v:{.108,.353,.647,.892})rod(at(.001,v),at(.998,v),.012,steel,5);
                if(i>1)for(int j=0;j<11;j++)rod(at(.003,j/11.),at(.003,(j+1)/11.),.011,steel,4);
            }
            if(i==a.size()-1) {
                for(int j=0;j<40;j++)tri(at(1,.5),at(1,j/40.),at(1,(j+1)/40.),alu);
            }
        }
    }
    void wings(){
        for(int side:{-1,1}){
            part=side>0?2:3;
            if(wide){
                foil({{2.08,20.12,36.60,4.38,1.95},{4.29,22.12,36.74,4.41,1.53},
                     {10.2,27.4,36.67,4.93,1.18},{13.8,30.54,37.38,5.38,.91},
                     {21.1,36.80,41.50,6.20,.55},{26,41.14,44.74,6.84,.39},
                     {31.72,46.45,48.65,7.61,.19}},side,false,0);
                foil({{31.71,46.45,48.66,7.61,.18},{31.81,46.64,48.76,7.74,.13},
                      {32.21,48.62,49.64,9.44,.05}},side,false,3);
                part=side>0?8:10;
                engine(23.43,11.14*side,2.42,1.39,6.08,5.26);
                part++;
                engine(32.52,20.52*side,3.05,1.39,6.08,6.12);
                part=side>0?2:3;
                for(auto [y,x,z]:vector<V>{{6.8,36.5,4.4},{12,36.9,4.8},{16.7,38.95,5.36},{21.78,42.1,5.99},{26.77,45.2,6.6}})
                    ball({x-.45,y*side,z},{2.26,.255,.295},alu,13);
            }else{
                foil({{1.23,14.80,21.57,2.30,1.22},{2.25,15.44,21.50,2.35,.90},
                      {4.78,17.12,21.49,2.58,.64},{6.04,17.84,21.53,2.69,.51},
                      {11.55,21.10,23.91,3.39,.33},{15.14,23.21,25.36,3.91,.20},
                      {16.95,24.08,26.07,4.22,.135},{17.32,24.32,26.13,4.4,.11}},side,false,0);
                foil({{17.31,24.27,26.13,4.39,.117},{17.55,24.59,26.18,4.69,.091},
                      {17.64,24.97,26.33,5.15,.078},{17.90,26.07,26.92,6.98,.038}},side,false,3);
                part=side>0?8:10;
                engine(13.36,4.83*side,1.52,1.04,4.22,2.72);
                part=side>0?2:3;
                for(auto [y,x,z]:vector<V>{{3.25,21.6,1.99},{6.27,21.51,2.39},{9.15,22.75,2.84},{12.04,24.16,3.22}})
                    ball({x-.42,y*side,z},{1.35,.131,.185},alu,11);
            }
            auto light=wide?V{46.55,31.71*side,7.65}:V{24.4,17.27*side,4.45};
            ball(light,{.11,.052,.042},mat(side<0?0x42d8bd:0xff4f32,.4),7);
        }
    }
    void empennage(){
        if(wide){
            part=4;
            foil({{7.64,54.1,67.82,0,1.21},{9.13,57.45,68.21,0,.91},
                  {10.25,58.88,68.52,0,.81},{18.98,66.88,70.66,0,.38},
                  {19.41,67.33,70.66,0,.27}},1,true,2);
            part=5;
            for(int i:{-1,1}) foil({{0,58.0,65.01,7.08,.88},{2.37,60,66.05,7.4,.53},
                  {11.12,67.69,70.54,8.70,.16}},i,false,1);
        }else{
            part=4;
            foil({{4.82,27.12,37.42,0,.77},{5.52,29.73,37.62,0,.60},
                  {6.39,32.94,37.82,0,.49},{6.87,33.44,37.96,0,.47},
                  {12.17,37.47,39.42,0,.22},{12.55,37.77,39.47,0,.16}},1,true,2);
            part=5;
            for(int i:{-1,1}) foil({{0,33.37,37.04,4.37,.52},{1.71,34.31,37.58,4.55,.35},
                  {7.18,38.20,39.44,5.88,.119}},i,false,1);
        }
    }
    void engine(double x,double y,double z,double r,double length,double ceiling){
        V p{x,y,z};
        auto ringAt=[=](double t,double a,double scale){
            double d=sin(a);
            if(!wide) d=d<-.64?-.64+(d+.64)*.55:d;
            return p+V{length*t,r*scale*cos(a),r*scale*d};
        };
        // 进气道内外两圈、金属唇口、整流短舱与尾喷口。
        auto band=[&](double a,double ra,double b,double rb,Surface s){
            grid(1,60,[&](double u,double v){
                return ringAt(a+(b-a)*u,v*PI*2,ra+(rb-ra)*u);
            },s);
        };
        band(.205,.77,.08,.815,dark);
        band(.08,.815,.023,.82,steel);
        band(.023,.82,.002,.85,alu);
        band(.002,.85,0,.897,white);
        band(0,.897,.018,.932,alu);
        band(.018,.932,.043,.956,alu);
        band(.043,.956,.154,1.01,cowling);
        band(.154,1.01,.38,1.028,cowling);
        band(.38,1.028,.389,1.026,steel);
        band(.389,1.026,.565,.985,cowling);
        band(.565,.985,.572,.984,steel);
        band(.572,.984,.676,.925,cowling);
        band(.676,.925,.68,.85,dark);
        band(.68,.85,.773,.729,steel);
        band(.773,.729,.773,.06,black);
        band(.76,.49,.946,.38,steel);
        band(.946,.38,.948,.16,black);
        band(.948,.16,1,.028,dark);
        V f=p+X*(length*(wide?.141:.104));
        rod(f,f+X*.02,r*.813,mat(0x0c141c,.04),48);
        for(int i=0;i<32;i++){
            double a=2*PI*i/32;
            auto blade=[&](double w,double b){return f+V{-.035,r*w*cos(b),r*w*sin(b)};};
            quad(blade(.15,a),blade(.79,a+.32),blade(.79,a+.422),blade(.17,a+.12),mat(0x354452,.09));
        }
        ball(f,{r*.21,r*.18,r*.18},dark,14);
        ball(f-X*(.208*r),{r*.025,r*.039,r*.039},white,7);
        auto above=[&](double at,double h,double side=0.){return V{x+length*at,y+r*side,h};};
        for(int i:{-1,1}){
            quad(above(.14,z+r*.99,i*.08),above(.72,ceiling+.15,i*.17),
                 above(1.4,ceiling-.14,i*.2),above(.65,z+r*.36,i*.18),mat(0xacbac7,.26));
            quad(above(.24,z+r*.95,i*.11),above(.62,z+r*.78,i*.20),
                 above(1.21,ceiling-.4,i*.16),above(.78,z+r*.31,i*.16),mat(0x8497a4,.18));
        }
        quad(above(.14,z+r*.99,.08),above(.72,ceiling+.15,.17),above(.72,ceiling+.15,-.17),above(.14,z+r*.99,-.08),white);
        quad(above(.72,ceiling+.15,.17),above(1.4,ceiling-.14,.20),above(1.4,ceiling-.14,-.20),above(.72,ceiling+.15,-.17),alu);
    }
    void wheel(V p,double radius,double half) {
        grid(18,36,[&](double u,double v){
            double s=2*u-1,a=v*PI*2,k=radius*(.54+.46*pow(max(0.,1-pow(s,4)),.48));
            return p+V{k*cos(a),s*half,k*sin(a)};
        },tire);
        for(int side:{-1,1}){
            auto axis=Y*side;
            rod(p,p+axis*(half*1.021),radius*.58,steel,28);
            rod(p+axis*half,p+axis*(half*1.084),radius*.437,alu,22);
            rod(p+axis*half,p+axis*(half*1.16),radius*.21,dark,18);
            for(int i=0;i<8;i++){
                double a=i*PI/4;
                V bolt=p+V{radius*.324*cos(a),half*1.1*side,radius*.324*sin(a)};
                ball(bolt,{.037,.028,.037},dark,4);
            }
        }
    }
    void gear(){
        const double front=wide?7.91:4.09,nr=wide?.56:.34,base=wide?2.36:1.27;
        for(int i:{-1,1}){
            wheel({front,i*nr*.52,nr},nr,nr*.34);
            V h={front,i*(wide?.55:.36),base};
            double k=wide?1.35:1;
            quad(h+V{-.6,0,.15}*k,h+V{.5,0,.14}*k,h+V{.43,0,-.31}*k,h+V{-.58,0,-.225}*k,alu);
            rod(h+V{-.61,0,-.22}*k,h+V{.42,0,-.31}*k,.025,steel);
        }
        rod({front,0,nr},{front+.13,0,base},.068,alu);
        rod({front+.12,0,.72*base},{front+.16,0,base+.32},.115,steel);
        rod({front+.05,0,nr+.28},{front+(wide?1.57:.84),0,base+.13},.065,steel);
        rod({front,0,nr},{front-.24,0,nr+.28},.038,dark);
        rod({front-.24,0,nr+.28},{front+.06,0,nr+.48},.032,steel);
        ball({front-.115,0,nr+.39},{.064,.086,.081},white,8);
        rod({front,-nr*.58,nr},{front,nr*.58,nr},.085,dark);
        for(int side:{-1,1}){
            auto bogie=[&](double x,double y,double r,double roof){
                V a={x,side*y,r}, b={x+.06,side*(y-.19),roof};
                rod(a,b,.125,alu);
                rod(mix(a,b,.48),b,.18,steel);
                rod(mix(a,b,.34),b+X*1.16-Y*side*.75,.08,dark);
                rod(mix(a,b,.45),b-Y*(side*1.16),.098,alu);
                for(int j=0;j<(wide?2:1);j++){
                    auto p=a+X*(wide?1.56*(j-.5):0);
                    rod(a,p+X*.05,.14,dark);
                    rod(p-Y*.39,p+Y*.39,.103,steel);
                    for(int k:{-1,1})wheel(p+Y*(k*(wide?.36:.325)),r,wide?.215:.195);
                }
                if(!wide)box(b+V{-.58,.31*side,-.85},{1.19,.074,.91},steel);
            };
            if(wide){bogie(32.85,5.49,.65,4.7);bogie(36.13,1.98,.65,3.0);}
            else bogie(19.69,2.86,.557,2.34);
        }
    }
    void fittings(){
        for(double t:{.204,.309,.57,.68}){
            const auto a=station(t*length);
            V p{a.x,0,a.top-.03};
            quad(p,p+X*.34,p+V{.27,0,.27},p+V{.21,0,.27},alu);
        }
        for(int i:{-1,1}) {
            auto p=V{wide?4.05:2.35,0,wide?4.4:2.50};
            auto r=station(p.x);
            p.y=i*(r.half-.15);
            rod(p,p+V{-.05,i*.21,-.08},.03,steel);
            rod(p+V{-.05,i*.21,-.08},p+V{-.29,i*.225,-.084},.019,alu);
        }
        auto s=station(length*.37);
        ball({s.x,0,s.top},{.110,.09,.09},mat(0xb63327),8);
    }
};

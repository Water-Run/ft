#pragma once
// 下游使用二进制 glTF。按装配分组，玻璃与机身分开，可独立材质调整。
// 采用右手坐标并换为 Y 向上，1 个单位对应 1 米。
void exportParts(const Jet& jet,string prefix){
    constexpr int W=4096,H=1536;
    double high=jet.wide?12.:7.;
    Image atlas(W,H);
    for(int y=0;y<H;y++)for(int x=0;x<W;x++){
        V p{(x+.5)*jet.length/W,y<H/2?1.:-1.,(y%(H/2)+.5)*high/(H/2)};
        atlas.pixels[y*W+x]=rgba(jet.skin(p).c);
    }
    atlas.save(prefix+"-skin.rgba");
    ofstream out(prefix+".mesh",ios::binary);
    for(const auto& f:jet.triangles){
        V raw=(f.b.p-f.a.p).cross(f.c.p-f.a.p);
        if(raw.len()<1e-10)continue;
        V face=raw.unit();
        bool body=f.m.kind==1;
        int type=2*f.part+int(body);
        out.write((char*)&type,4);
        for(const auto& pt:{f.a,f.b,f.c}){
            V n=pt.n.len()<.001?face:pt.n.unit();
            if(face.dot(n)<0)n=-n;
            if(body)n=jet.bodyNormal(pt.p,n);
            double offset=f.a.p.y+f.b.p.y+f.c.p.y>=0?0:.5;
            const V p=pt.p;
            float v[8]={float(p.x-jet.length*.5),float(p.z),float(-p.y),
                    float(n.x),float(n.z),float(-n.y),float(sat(p.x/jet.length)),
                    float(sat(p.z/high)*.5+offset)};
            Pixel color=body?rgba(one*255):rgba(f.m.c);
            out.write((char*)v,sizeof v);
            out.write((char*)&color,4);
        }
    }
}

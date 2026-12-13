// 晴天侧光的机场。标线在地面坐标里定义，阴影与 747 使用同一光源和投影。
#pragma once
namespace apron {
double hash2(int x,int y){
    uint32_t u=uint32_t(x)*0x5c9286d5u+uint32_t(y)*0xdeadbeefu;
    u^=u>>16;u*=0x7feb352du;u^=u>>15;u*=0x846ca68bu;u^=u>>16;
    return (u&0x00ffffff)/16777215.;
}
double noise(double u,double v){
    int x=int(floor(u)),y=int(floor(v));u=step(0,1,u-x);v=step(0,1,v-y);
    return (hash2(x,y)*(1-u)+hash2(x+1,y)*u)*(1-v)+(hash2(x,y+1)*(1-u)+hash2(x+1,y+1)*u)*v;
}
double cloud(double x,double y) {
    double a=0,k=.53;
    for(int j=0;j<6;j++,x*=2.1,y*=2.1,k*=.49)a+=k*noise(x,y);
    return a;
}
double mod(double x,double d){return x-d*floor(x/d);}
V backdrop(double x,double y){
    V sky=mix(col(0x3b84b7),col(0xffedd3),pow(sat(y/607),.90));
    sky=mix(sky,col(0xfff0d3),.19*step(110,1000,x));
    double billow=cloud((x+30)*.0042,y*.014);
    double a=step(.46,.92,billow)*(.30+.48*step(220,460,y));
    sky=mix(sky,col(0xfffbf3),a);
    double front=cloud(8+x*.006,(y+210)*.026);
    sky=mix(sky,col(0xeff0ee),.28*step(.50,.84,front)*step(198,25,y));
    // 远景山带与停机楼玻璃量感，避开机鼻剪影。
    double range=cloud(x*.0036,6.4);
    if(y>544-99*range)sky=col(0xacb9c2)+one*(9*noise(x*.1,y*.15));
    if(y>562-86*cloud(x*.0044,8.53))sky=col(0x778ea2);
    if(y>532){
        double roof=549+floor(hash2(int(x/103),33)*4)*10;
        if(y>roof-9)sky=col(0xdbe0dc);
        if(y>roof-6)sky=col(0x7f93a0);
        if(y>roof){
            double u=mod(x,19),v=mod(y-roof,17);
            double g=hash2(int(x/19),int((y-roof)/17));
            sky=mix(col(0x527183),col(0xb1c6cd),g*.63+noise(x*.005,y*.047)*.36);
            if(u<1.7||v<1.8)sky=col(0x5a7487);
            if(u>1.7&&u<2.9)sky=col(0xd6dcda);
            if(v<3.5&&v>1.8)sky=col(0x637f8d);
            if(mod(x,95)<5.2)sky=col(0xccd3d3);
            if(y>615&&y<621)sky=col(0xdce0e1);
            if(y>621&&y<626)sky=col(0x5d7280);
            if(y>646)sky=col(0x6c828e);
            if(y>651&&mod(x,98)<47)sky=col(0x4d6473);
        }
    }
    if(y>616&&y<676){
        double off=mod(x+11,276);
        // 远处廊桥的梁、支柱和廊道窗带。
        if(off<14&&y>639)sky=col(0x384e5a);
        if(off>111&&off<116&&y>639)sky=col(0x384e5a);
        double level=y-625-off*.042;
        if(off<132&&level>0&&level<18){
            sky=col(level<2?0xf4f0dd:level<4?0x96a7b3:level>15?0x4d6573:0xc1c9c8);
            if(level>6&&level<12&&mod(off,8)<6)sky=col(0x46596a);
        }
        if(off>121&&off<142&&level>-4&&level<21)
            sky=col(level<-1?0xf4f0dd:off>132?0x455867:0x80939c);
    }
    if(y>671)sky=col(0x78888e);
    if(y>678)sky=col(0xb8baba);
    // 远处的桅杆式停机位灯。
    for(double pole:{-263.,-28.,168.,368.,732.,915.,1175.,1342.}){
        double peak=456+28*hash2((int)pole,87);
        if(y>peak&&y<603&&abs(x-pole)<1.4)sky=col(x<pole?0x617989:0x8799a3);
        if(y>peak-7&&y<peak+1&&abs(x-pole)<13)
            sky=col(mod(x-pole,6)<.8||y>peak-2?0x5d7582:0xd3d8d8);
    }
    // 左侧是本次动作对照的参照物。控制塔与机坪距离远，玻璃与背光墙面降低对比度。
    double tx=x-51;
    if(abs(tx)<65&&y<566){
        if(y>170&&abs(tx)<12+(y-174)*.031) {
            sky=col(tx<-5?0x657e8e:tx<4?0x93a6ac:0xe2e6e1);
            if(abs(tx+3)<.8)sky=col(0x607a86);
            if(mod(y,22)<.64)sky=sky*.93;
        }
        if(y>=136&&y<=194&&abs(tx)<48-.56*(y-136)){
            sky=col(y<142?0x395567:y<164?0x637f93:y<169?0x3a5465:y<177?0xd3dce0:0x8c9eab);
            if(y>=142&&y<164){
                double u=tx*40/(44-.48*(y-141));
                sky=mix(col(0x839eae),col(0x314f63),sat((y-142)/22.0));
                if(mod(u,12)<1.65)sky=col(0x364d58);
            }
            if(y>177&&tx>0)sky=col(0xd9ded9);
        }
        if(y>=133&&y<139&&abs(tx)<50)sky=col(0x345065);
        if(y>=128&&y<134&&abs(tx)<43)sky=col(0xe6e6dd);
        if(y>118&&y<=128&&abs(tx)<27)sky=col(tx>0?0xc8d5d8:0x667f8d);
        for(int i=-2;i<=2;i++)if(abs(tx-i*16)<.95&&y>50+abs(i)*26&&y<134)sky=col(0x506b7f);
        if(abs(tx)<2.9&&y>48&&y<53)sky=col(0xde6244);
        if(abs(tx)<39&&y>172&&y<174)sky=col(0x3e5865);
    }
    return sky;
}
V pavement(double x,double y,const Cam& c,const Light& sun){
    double sx=x/c.scale-c.cx/c.scale,sy=c.cy/c.scale-y/c.scale;
    V origin=c.aim+c.eye*c.dist,d=c.right*sx+c.up*sy-c.eye*c.dist;
    V ground=origin-d*(origin.z/d.z);
    double u=ground.x,v=ground.y;
    double tile=hash2(int(floor(u/7)),int(floor(v/7)));
    V base=mix(col(0x92a1ae),col(0xd9ccb5),.31*tile+.20*noise(u*.3,v*.3)+.12*noise(u*13,v*13)+.17);
    if(abs(remainder(u,7))<.035||abs(remainder(v,7))<.035)base=base*.76;
    // 登机位中线及机位安全线。
    if(u<6.7&&abs(v)<.26)base=col(0x655c47);
    if(u<6.7&&abs(v)<.18)base=col(0xefba53);
    if(u<2&&u>1.8&&abs(v)<1.85)base=col(0xf1be63);
    if(abs(u+8)<.14 || abs(abs(v)-34)<.14)base=col(0xf2ede1);
    if(abs(abs(v)-34.42)<.09)base=col(0xc36343);
    if(abs(u+13)<.09&&mod(v,4)<2)base=col(0xfff8e8);
    double occlusion=0;
    for(int side:{-1,1})for(V g:{V{7.91,.24*side,0},V{36.13,1.98*side,0},V{32.85,5.49*side,0}}){
        occlusion=max(occlusion,.72*exp(-sq((u-g.x)/1.36)-sq((v-g.y)/.95)));
    }
    double shade=1-sun.visibility(ground,1);
    double underneath=exp(-sq((u-29)/28)-sq(v/6));
    base=base*V{1-.42*shade,1-.39*shade,1-.34*shade}*(1-.30*underneath)*(1-.6*occlusion);
    // 远处的机坪边缘与前景车道共用地面交点。
    if(u < -24 && u > -32)base=mix(base,col(0x586875),.79);
    if(abs(u+24)<.15||abs(u+32)<.15||(abs(u+28)<.10&&mod(v,6)<3))base=col(0xfdf9e5);
    return mix(col(0xa4acaf),base,step(683,706,y));
}
}

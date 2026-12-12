#include "views.hpp"
#include "export.hpp"
int main(int argc,char **argv){
    string action=argc>1?argv[1]:"sheet";
    fs::create_directories("out/airliners");
    fs::current_path("out/airliners");
    for(int i=0;i<=1;i++){
        Jet jet(i);
        Light sun(jet,jet.length,i?-14:43,42,1500);
        string prefix=i?"747":"737";
        if(action=="mesh")exportParts(jet,prefix);
        if(action=="sheet"){
            vector<array<double,2>> angles={ {0,0},{90,0},{-20,8},{180,0},{90,89.99},{55,-9},{140,22},{-90,-89.99} };
            for(int j=0;j<(int)angles.size();j++)
                view(jet,sun,1440,756,angles[j][0],angles[j][1],prefix+"-"+to_string(j));
        }
        if(action=="turn"){
            for(int j=0;j<72;j++)view(jet,sun,1120,616,j*5.,12,prefix+"-"+to_string(j+10));
        }
    }
}

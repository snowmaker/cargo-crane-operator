// Periodic sky atlas. R is cloud opacity, G is light transfer, B is cirrus.
// Elliptical puffs form broken banks, with multiple scales of edge turbulence.
#include <cstdio>
#include <cmath>
#include <cstdint>
#include <algorithm>
#include <vector>
#include <random>
using namespace std;
constexpr int W=4096,H=768;
constexpr float TAU=6.283185307f;
float sat(float x){return min(1.f,max(x,0.f));}
float ease(float x){x=sat(x);return x*x*(3-2*x);}
float lerp1(float a,float b,float f){return a+(b-a)*f;}
float hash2(int i,int j){
  uint32_t x=(uint32_t)i*24593u+(uint32_t)j*125819u+31337;
  x=(x^(x>>16))*0x7feb352du;x=(x^(x>>15))*0x846ca68bu;
  return ((x^(x>>16))&65535)/65535.f;
}
float noise(float x,float y,int period){
  int i=floorf(x),j=floorf(y);float u=ease(x-i),v=ease(y-j);
  i=(i%period+period)%period;
  int k=(i+1)%period;
  return lerp1(lerp1(hash2(i,j),hash2(k,j),u),lerp1(hash2(i,j+1),hash2(k,j+1),u),v);
}
float fbm(float x,float y,int n=5){
  float a=0,b=.53f;
  for(int j=0;j<n;j++){
    a+=noise(x,y,4096)*b;x*=2;y*=2;b*=.53f;
  }
  return a;
}
struct Puff{float x,y,w,h,depth;};
vector<Puff> puffs;
mt19937 engine(193);
float rand1(){return generate_canonical<float,24>(engine);}
void bank(float x,float y,float span,float height,int n){
  float peak=rand1()*.48f-.24f;
  for(int j=0;j<n;j++){
    float u=(rand1()-.5f)*1.98f;
    float h=(1.f-abs(u))*.42f+.69f*expf(-9*(u-peak)*(u-peak))+.09f;
    float r=height*h*(.25f+.73f*rand1());
    puffs.push_back({x+u*span,y+r*.38f+height*(rand1()-.42f)*.13f,r*(1.3f+rand1()*1.88f),r*.68f,rand1()});
  }
}
int main(){
  for(int i=0;i<36;i++)bank(rand1()*W,36+rand1()*56,46+rand1()*122,4+rand1()*17,18);
  for(int i=0;i<18;i++)bank(rand1()*W,97+rand1()*126,45+rand1()*125,9+rand1()*37,24);
  for(int i=0;i<12;i++)bank(rand1()*W,238+rand1()*248,88+rand1()*237,19+rand1()*76,26);
  bank(1285,122,96,37,28);bank(1128,207,156,62,26);bank(1920,126,102,24,26);
  vector<float> thick(W*H),mass(W*H),cirrus(W*H);
  for(auto& p:puffs){
    int r=ceilf(p.w+4),s=ceilf(p.h+5);
    for(int y=max(0,(int)p.y-s);y<min(H,(int)p.y+s+1);y++){
      for(int x=(int)p.x-r;x<(int)p.x+r+1;x++){
        float dx=(x-p.x)/p.w,dy=(y-p.y)/p.h;
        float v=1-dx*dx-dy*dy;
        if(v<=0)continue;
        int i=(x+W)%W+W*y;
        thick[i]=max(thick[i],sqrtf(v)*min(1.f,p.h*.094f)*(.49f+p.depth*.51f));
        mass[i]+=v*.23f;
      }
    }
  }
  vector<uint8_t> result(W*H*3);
  vector<float> height(W*H);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    int k=x+y*W;
    float amp=4+y*.092f;
    float rx=fbm(x*.0625f,y*.0625f)-.5f,ry=fbm(x*.03125f+200,y*.03125f)-.5f;
    int u=(int(x+amp*rx)+W)%W,v=clamp(int(y+amp*.62f*ry),0,H-1);
    float h=thick[u+W*v],a=mass[u+W*v];
    height[k]=h*(.76f+.21f*sat(a)+.38f*(fbm(x*.125f,y*.125f)-.47f));
    cirrus[k]=sat((fbm(x/112.f,y/12.f+rx*2)-.43f)*1.85f)*(.4f+fbm(x/220.f,y/80.f));
  }
  auto at=[&](int x,int y){return height[(x+W)%W+W*clamp(y,0,H-1)];};
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    int i=x+y*W;float h=height[i];
    float back=0,shade=0;
    for(int j=1;j<=48;j*=2){
      back=max(back,at(x+j,y+j/3)-h-j*.016f);
      shade+=(at(x+j,y+j)-at(x-j,y-j))*(.11f+logf(j)*.017f);
    }
    float light=sat(.72f-.33f*h-.49f*back-shade+(fbm(x/27.f,y/22.f)-.5f)*.24f);
    float alpha=ease(h*3.8f)*(.59f+.4f*sat(h*1.4f));
    result[3*i]=int(alpha*255+.5f);result[3*i+1]=int(light*255+.5f);
    result[3*i+2]=int(sat(cirrus[i])*255+.5f);
  }
  fwrite(result.data(),1,result.size(),stdout);
}

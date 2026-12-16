// Коли камера нерухома, зберігаємо колір і глибину інтер’єру разом.
// Гості проходять за стільцями й стінами так само, як при повному рендерингу.
const backgroundPass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{image:{value:null},depthMap:{value:null},tint:{value:new T.Vector3(1,1,1)},region:{value:new T.Vector4(1,1,0,0)},depthOffset:{value:0}},
 depthFunc:T.AlwaysDepth,
 vertexShader:`
  uniform vec4 region;
  varying vec2 coord;
  void main(){coord=uv*region.xy+region.zw;gl_Position=vec4(position.xy,0.0,1.0);}
 `,
 fragmentShader:`
  uniform sampler2D image,depthMap;
  uniform vec3 tint;
  uniform float depthOffset;
  varying vec2 coord;
  void main(){
   gl_FragDepth=clamp(texture2D(depthMap,coord).x+depthOffset,0.,1.);
   gl_FragColor=vec4(texture2D(image,coord).rgb*tint,1.0);
   #include <colorspace_fragment>
  }
 `
}));
backgroundPass.frustumCulled=false;backgroundPass.renderOrder=-1000;
backgroundPass.visible=false;world.add(backgroundPass);
let backdrop=null,backgroundVersion=-1,stableView=-1,night=0,dawn=0;
let inShift=false,cachedYaw,cachedElev,cachedHall=-1,previousYaw,previousElev,previousHall=-1,wide=false;
const captureCamera=camera.clone(),captureMatrix=new T.Matrix4(),reprojection=new T.Matrix4();
function discardBackdrop(){
 backdrop?.dispose();backdrop=null;stableView=backgroundVersion=-1;
 const u=backgroundPass.material.uniforms;
 u.image.value=u.depthMap.value=null
}
// Зміна масштабу і панорама не міняють напрямок ортографічних променів.
// Переносимо координати й глибину з поточного виду у збережений.
function reuseView(){
 const matrix=reprojection.copy(captureMatrix).multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
 const e=matrix.elements,sx=e[0],sy=e[5],x=(1-sx+e[12])*.5,y=(1-sy+e[13])*.5;
 if(sx<.42||x<-.00001||y<-.00001||x+sx>1.00001||y+sy>1.00001)return false;
 const u=backgroundPass.material.uniforms;
 u.region.value.set(sx,sy,x,y);u.depthOffset.value=-e[14]*.5;
 return true
}
function captureHall(dusk,morning,margin){
 const u=backgroundPass.material.uniforms;
 if(!backdrop){
  const width=scene.width,height=scene.height;
  backdrop=new T.WebGLRenderTarget(width,height,{
   depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType),
   samples:renderer.getPixelRatio()<=1&&width*height<1200000?2:0
  });
  backdrop.texture.colorSpace=T.SRGBColorSpace;
  u.image.value=backdrop.texture;u.depthMap.value=backdrop.depthTexture
 }
 captureCamera.copy(camera);
 captureCamera.zoom=margin?.61:1;
 captureCamera.updateProjectionMatrix();
 moving.visible=false;
 try{
  renderer.setRenderTarget(backdrop);
  renderer.render(world,captureCamera);
  captureMatrix.multiplyMatrices(captureCamera.projectionMatrix,captureCamera.matrixWorldInverse);
  inShift=!!s.run;cachedYaw=yaw;cachedElev=elev;cachedHall=hallVersion;wide=margin;
  night=dusk;dawn=morning;backgroundVersion=viewVersion;
  const k=captureCamera.zoom;
  u.region.value.set(k,k,(1-k)/2,(1-k)/2);u.depthOffset.value=0
 }finally{renderer.setRenderTarget(null);moving.visible=true}
}
function renderBistro(dusk,morning){
 if(backdrop&&(building||inShift&&!s.run||scene.width!==backdrop.width||scene.height!==backdrop.height))discardBackdrop();
 const changed=stableView!==-1&&stableView!==viewVersion&&previousHall===hallVersion;
 const turning=changed&&(previousYaw!==yaw||previousElev!==elev);
 previousYaw=yaw;previousElev=elev;previousHall=hallVersion;stableView=viewVersion;
 if(turning){renderMotion();return}
 if(building||!renderer.capabilities.isWebGL2||!s.run&&!changed&&!backdrop){
  renderer.render(world,camera);return
 }
 const movingView=changed||!!focus||!!glide;
 const valid=backdrop&&cachedHall===hallVersion&&cachedYaw===yaw&&cachedElev===elev&&
  !renderer.shadowMap.needsUpdate&&Math.abs(dusk-night)<=.24&&Math.abs(morning-dawn)<=.48;
 if(!valid)captureHall(dusk,morning,false);
 else if(movingView){
  // При віддаленні й панорамуванні беремо запас по краях, при
  // наближенні оновлюємо дрібні деталі в повній роздільності.
  if(!reuseView())captureHall(dusk,morning,reprojection.elements[0]>.82)
 }else if(backgroundVersion!==viewVersion||wide)captureHall(dusk,morning,false);
 const u=backgroundPass.material.uniforms;
 const d=dusk-night,m=morning-dawn;
 u.tint.value.set(1-.24*d-.06*m,1-.35*d-.11*m,1-.39*d-.13*m);
 scenery.visible=false;backgroundPass.visible=true;
 try{if(movingView)renderMotion();else renderer.render(world,camera)}
 finally{scenery.visible=true;backgroundPass.visible=false}
}

// Під час обертання змінюється кут огляду. Малюємо справжню 3D-сцену
// в окремий буфер без MSAA. Розмір полотна й чіткість інтерфейсу не змінюються.
let turnBuffer=null,motionScale=.74,motionHeadroom=0,lastMotion=0;
function tuneMotion(elapsed){
 if(lastMotion!==lastRender||resumeRendering)return;
 if(elapsed<21)motionHeadroom++;
 else if(elapsed>39)motionHeadroom-=4;
 if(motionHeadroom>36){motionScale=1;motionHeadroom=36}
 if(motionHeadroom<0){motionScale=.74;motionHeadroom=0}
}
const turnPass=new T.Scene(),turnQuad=new T.Mesh(backgroundPass.geometry,new T.ShaderMaterial({
 uniforms:{frame:{value:null}},depthTest:false,depthWrite:false,
 vertexShader:`
  varying vec2 coord;
  void main(){coord=uv;gl_Position=vec4(position.xy,0.0,1.0);}
 `,
 fragmentShader:`
  uniform sampler2D frame;
  varying vec2 coord;
  void main(){
   gl_FragColor=texture2D(frame,coord);
   #include <colorspace_fragment>
  }
 `
}));
turnQuad.frustumCulled=false;turnPass.add(turnQuad);
function discardTurn(){
 turnBuffer?.dispose();turnBuffer=null;
 turnQuad.material.uniforms.frame.value=null
}
function renderMotion(){
 lastMotion=lastRender;
 const ratio=Math.min(motionScale,Math.sqrt(1150000/(scene.width*scene.height)));
 const w=Math.max(1,Math.round(scene.width*ratio)),h=Math.max(1,Math.round(scene.height*ratio));
 if(!turnBuffer){
  turnBuffer=new T.WebGLRenderTarget(w,h);
  turnQuad.material.uniforms.frame.value=turnBuffer.texture
 }else if(turnBuffer.width!==w||turnBuffer.height!==h)turnBuffer.setSize(w,h);
 const pending=renderer.shadowMap.needsUpdate;
 try{
  if(sun.shadow.map){
   renderer.shadowMap.needsUpdate=false;
   prepareMotion()
  }
  renderer.setRenderTarget(turnBuffer);
  renderer.render(world,camera)
 }finally{
  finishMotion();renderer.setRenderTarget(null);
  renderer.shadowMap.needsUpdate=pending
 }
 renderer.render(turnPass,camera)
}
// Під час руху обчислюємо розсіяне освітлення на вершинах, а не на
// кожному пікселі. Для тіней використовуємо останню карту сонця.
const motionLight=new T.ShaderMaterial({
 vertexColors:true,
 uniforms:{
  sunlight:{value:new T.Color()},sunDir:{value:v3()},skyTop:{value:new T.Color()},
  skyBottom:{value:new T.Color()},bounce:{value:new T.Color()},bounceDir:{value:v3()},
  shadowView:{value:sun.shadow.matrix},shade:{value:null}
 },
 vertexShader:`
  uniform vec3 sunlight,sunDir,skyTop,skyBottom,bounce,bounceDir;
  uniform mat4 shadowView;
  varying vec3 ambient,direct,projected;
  void main(){
   vec4 p=vec4(position,1.0);
   vec3 n=normal,c=color.rgb;
   #ifdef USE_INSTANCING
    mat3 basis=mat3(instanceMatrix);
    n=basis*(n/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
    p=instanceMatrix*p;
   #endif
   #ifdef USE_INSTANCING_COLOR
    c=instanceColor;
   #endif
   p=modelMatrix*p;
   n=normalize(mat3(modelMatrix)*n);
   ambient=c*(mix(skyBottom,skyTop,n.y*.5+.5)+bounce*max(0.,dot(n,bounceDir)));
   direct=c*sunlight*max(0.,dot(n,sunDir));
   projected=(shadowView*vec4(p.xyz+n*.017,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
  }
 `,
 fragmentShader:`
  #include <packing>
  varying vec3 ambient,direct,projected;
  uniform sampler2D shade;
  void main(){
   float shadow=1.;
   if(all(greaterThan(projected,vec3(0.)))&&all(lessThan(projected,vec3(1.)))){
    float z=unpackRGBAToDepth(texture2D(shade,projected.xy));
    shadow=step(projected.z-.0005,z);
   }
   gl_FragColor=vec4(ambient+direct*shadow,1.);
  }
 `
});
const motionSolids=[],motionColors=[],motionShadows=[];
let softShadows;
function prepareMotion(){
 const u=motionLight.uniforms;
 u.shade.value=sun.shadow.map.texture;
 u.sunDir.value.subVectors(sun.position,sun.target.position).normalize();
 u.bounceDir.value.copy(fill.position).normalize();
 u.sunlight.value.copy(sun.color).multiplyScalar(sun.intensity/PI);
 u.bounce.value.copy(fill.color).multiplyScalar(fill.intensity/PI);
 u.skyTop.value.copy(sky.color).multiplyScalar(sky.intensity/PI);
 u.skyBottom.value.copy(sky.groundColor).multiplyScalar(sky.intensity/PI);
 world.traverseVisible(m=>{
  if(m.material===standard||m.material===crowdMaterial){
   motionSolids.push(m);motionColors.push(m.material);m.material=motionLight
  }else if(m.material===blobMat&&!m.isInstancedMesh){
   motionShadows.push(m);m.visible=false
  }
 });
 const count=motionShadows.length;
 if(!count)return;
 if(!softShadows||softShadows.instanceMatrix.count<count){
  if(softShadows){softShadows.removeFromParent();softShadows.dispose()}
  softShadows=new T.InstancedMesh(planeGeo,blobMat,2**Math.ceil(Math.log2(count)));
  softShadows.frustumCulled=false;world.add(softShadows)
 }
 softShadows.count=count;softShadows.visible=true;
 for(let i=0;i<count;i++)softShadows.setMatrixAt(i,motionShadows[i].matrixWorld);
 softShadows.instanceMatrix.needsUpdate=true
}
function finishMotion(){
 for(let i=0;i<motionSolids.length;i++)motionSolids[i].material=motionColors[i];
 for(const m of motionShadows)m.visible=true;
 motionSolids.length=motionColors.length=motionShadows.length=0;
 if(softShadows)softShadows.visible=false
}

// Коли камера нерухома, зберігаємо колір і глибину інтер’єру разом.
// Гості проходять за стільцями й стінами так само, як при повному рендерингу.
const backgroundPass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{image:{value:null},depthMap:{value:null},tint:{value:new T.Vector3(1,1,1)}},
 depthFunc:T.AlwaysDepth,
 vertexShader:`
  varying vec2 coord;
  void main(){coord=uv;gl_Position=vec4(position.xy,0.0,1.0);}
 `,
 fragmentShader:`
  uniform sampler2D image,depthMap;
  uniform vec3 tint;
  varying vec2 coord;
  void main(){
   gl_FragDepth=texture2D(depthMap,coord).x;
   gl_FragColor=vec4(texture2D(image,coord).rgb*tint,1.0);
   #include <colorspace_fragment>
  }
 `
}));
backgroundPass.frustumCulled=false;backgroundPass.renderOrder=-1000;
backgroundPass.visible=false;world.add(backgroundPass);
let backdrop=null,backgroundVersion=-1,stableView=-1,night=0,dawn=0;
function discardBackdrop(){
 backdrop?.dispose();backdrop=null;stableView=backgroundVersion=-1;
 const u=backgroundPass.material.uniforms;
 u.image.value=u.depthMap.value=null
}
function renderBistro(dusk,morning){
 const width=scene.width,height=scene.height;
 if(backdrop&&(!s.run||width!==backdrop.width||height!==backdrop.height))discardBackdrop();
 const stable=stableView===viewVersion;
 stableView=viewVersion;
 if(!s.run||!renderer.capabilities.isWebGL2||(!stable&&backdrop)||pointers.size||focus){
  renderer.render(world,camera);return
 }
 const u=backgroundPass.material.uniforms;
 if(!backdrop){
  backdrop=new T.WebGLRenderTarget(width,height,{
   depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType),
   samples:renderer.getPixelRatio()<=1&&width*height<1200000?2:0
  });
  backdrop.texture.colorSpace=T.SRGBColorSpace;
  u.image.value=backdrop.texture;u.depthMap.value=backdrop.depthTexture
 }
 // Освітлення холу змінюється повільно. Між оновленнями тіней
 // компенсуємо поступову зміну відтінку неба і сонячного світла.
 if(backgroundVersion!==viewVersion||renderer.shadowMap.needsUpdate||Math.abs(dusk-night)>.24||Math.abs(morning-dawn)>.48){
  moving.visible=false;
  try{
   renderer.setRenderTarget(backdrop);
   renderer.render(world,camera);
   backgroundVersion=viewVersion;night=dusk;dawn=morning
  }finally{renderer.setRenderTarget(null);moving.visible=true}
 }
 const d=dusk-night,m=morning-dawn;
 u.tint.value.set(1-.24*d-.06*m,1-.35*d-.11*m,1-.39*d-.13*m);
 scenery.visible=false;backgroundPass.visible=true;
 try{renderer.render(world,camera)}
 finally{scenery.visible=true;backgroundPass.visible=false}
}

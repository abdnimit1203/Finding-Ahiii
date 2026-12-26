// The cinematic layer: the 2D picture goes through one WebGL shader for water bend, light rays,
// bloom, colour grade, shock waves and the round fade between scenes.
function createPost(canvas) {
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'high-performance'});
  if (!gl) return null;
  const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D tex;
uniform vec2 size;      // picture size in game units
uniform float lite, time, water, rays, chroma, flash, iris, bloom, vig, sepia, camx;
uniform vec3 tint, rayColor, flashColor;
uniform vec2 center;    // of the round fade
uniform vec4 shock[4];  // x, y, age, strength
float wave(vec2 q){
  float a = 0.;
  for(int i=0;i<3;i++){ float f=float(i); q += vec2(sin(q.y*1.7+time*.6+f*2.1), cos(q.x*1.5-time*.5+f)); a += abs(sin(q.x+q.y*.6)); }
  return a/3.;
}
float hash(vec2 q){ return fract(sin(dot(q, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  float asp = size.x/size.y;
  vec2 u = uv;
  u.x += (sin(uv.y*22.+time*1.4)+sin(uv.y*9.-time*.9))*.0011*water;
  u.y += sin(uv.x*18.*asp*.6+time*1.1)*.0013*water;
  for(int i=0;i<4;i++){
    vec4 s = shock[i];
    if(s.w<=0.) continue;
    vec2 d = (uv-s.xy)*vec2(asp,1.);
    float l = length(d), r = s.z*.9;
    float ring = smoothstep(.09,0.,abs(l-r));
    u -= normalize(d+1e-5)/vec2(asp,1.)*ring*.035*s.w*max(0.,1.-s.z*1.3);
  }
  vec2 off = (uv-.5)*(.0004+chroma*.016);
  vec3 c = vec3(textureLod(tex,u+off,0.).r, textureLod(tex,u,0.).g, textureLod(tex,u-off,0.).b);
  if(lite<.5){
  vec2 e = vec2(.012/asp,.012);
  vec3 b = textureLod(tex,u+e,4.).rgb+textureLod(tex,u-e,4.).rgb+textureLod(tex,u+vec2(e.x,-e.y),4.).rgb+textureLod(tex,u+vec2(-e.x,e.y),4.).rgb;
  b = b*.25; vec3 b2 = textureLod(tex,u,6.).rgb;
  c += (max(b-.62,0.)*1.1 + max(b2-.55,0.)*.5)*bloom;
  }
  if(rays>.001){
    float slant = (uv.x*asp + camx*.0004) - (1.-uv.y)*.42;
    float n = sin(slant*7.+time*.23)*.5+sin(slant*13.-time*.31)*.3+sin(slant*23.+time*.17)*.2;
    c += rayColor*smoothstep(.05,1.,n)*pow(uv.y,1.5)*.24*rays;
    if(lite<.5 && uv.y<.45){
    float k = pow(1.-wave(vec2(uv.x*asp*7.+camx*.013, uv.y*16.)),3.);
    c += rayColor*k*.32*rays*smoothstep(.45,.0,uv.y);
    }
  }
  c *= tint;
  c = mix(c, c*c*(3.-2.*c), .2);
  float g = dot(c, vec3(.3,.59,.11));
  c = mix(vec3(g), c, 1.02);
  c = mix(c, vec3(g)*vec3(1.18,.98,.86)+vec3(.05,.01,.03), sepia);
  float v = length((uv-.5)*vec2(1.05,1.15));
  c *= 1.-smoothstep(.38,.86,v)*vig;
  c += (hash(uv*size+fract(time)*91.)-.5)*.022;
  c = mix(c, flashColor, flash);
  float ir = length((uv-center)*vec2(asp,1.));
  c *= smoothstep(iris+.004, iris-.012, ir);
  o = vec4(c,1.);
}`;
  const make = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const U = {};
  let prog;
  function setup() {
    prog = gl.createProgram();
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const {name} = gl.getActiveUniform(prog, i);
      U[name.replace('[0]', '')] = gl.getUniformLocation(prog, name);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  }
  try {
    setup();
  } catch (error) {
    console.warn('No cinematic layer:', error.message);
    return null;
  }
  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { setup(); lost = false; });

  return (source, values) => {
    if (lost) return;
    if (canvas.width !== source.width || canvas.height !== source.height) {
      canvas.width = source.width;
      canvas.height = source.height;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    // The blurred copies are only needed for the bloom
    if (!values.lite) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, values.lite ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    for (const [name, v] of Object.entries(values)) {
      if (!U[name]) continue;
      if (typeof v === 'number') gl.uniform1f(U[name], v);
      else if (name === 'shock') gl.uniform4fv(U[name], v);
      else gl[`uniform${v.length}fv`](U[name], v);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

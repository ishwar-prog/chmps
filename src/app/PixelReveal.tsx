"use client";
import { useRef, useEffect } from "react";
// Draw only while a selection is resolving; the real image remains underneath.
export default function PixelReveal({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const image = useRef<HTMLImageElement>(null),
    surface = useRef<HTMLCanvasElement>(null);
  const last = useRef(src);
  useEffect(() => {
    if (last.current === src) return;
    last.current = src;
    const canvas = surface.current!,
      el = image.current!;
    if (matchMedia("(prefers-reduced-motion:reduce), (pointer:coarse)").matches)
      return;
    let disposed = false,
      frame = 0,
      clear = () => {};
    el.decode()
      .then(() => {
        if (disposed || el.getBoundingClientRect().top > innerHeight) return;
        const gl = canvas.getContext("webgl2", {
          antialias: false,
          alpha: false,
        });
        if (!gl) return;
        const program = gl.createProgram()!;
        function shader(type: number, source: string) {
          const s = gl!.createShader(type)!;
          gl!.shaderSource(s, source);
          gl!.compileShader(s);
          gl!.attachShader(program, s);
          gl!.deleteShader(s);
        }
        shader(
          gl.VERTEX_SHADER,
          `#version 300 es
 out vec2 uv;
 void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}`,
        );
        shader(
          gl.FRAGMENT_SHADER,
          `#version 300 es
 precision highp float;
 in vec2 uv;uniform sampler2D film;uniform float t;out vec4 color;
 void main(){float block=exp2(floor(5.*max(0.,1.-t*1.35+uv.x*.35)));vec2 grid=vec2(896.,504.)/block;color=texture(film,(floor(uv*grid)+.5)/grid);}`,
        );
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.deleteProgram(program);
          return;
        }
        gl.useProgram(program);
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
        const time = gl.getUniformLocation(program, "t"),
          start = performance.now();
        clear = () => {
          gl.deleteTexture(texture);
          gl.deleteProgram(program);
          canvas.hidden = true;
        };
        function draw() {
          const progress = (performance.now() - start) / 360;
          if (progress >= 1 || disposed) {
            clear();
            return;
          }
          gl!.uniform1f(time, progress);
          gl!.drawArrays(gl!.TRIANGLES, 0, 3);
          canvas.hidden = false;
          frame = requestAnimationFrame(draw);
        }
        draw();
      })
      .catch(() => clear());
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clear();
    };
  }, [src]);
  return (
    <div className="preview">
      <img ref={image} loading="lazy" src={src} alt={alt} />
      <canvas
        ref={surface}
        hidden
        aria-hidden="true"
        width="896"
        height="504"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      />
    </div>
  );
}

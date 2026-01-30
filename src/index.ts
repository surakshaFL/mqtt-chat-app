const rootDir = process.cwd();

const server = Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    const pathname = url.pathname;

    if (pathname === "/") {
      const html = Bun.file(`${rootDir}/src/index.html`);
      return new Response(html, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    if (pathname.startsWith("/src/")) {
      const filePath = `${rootDir}${pathname}`;
      const isModule = pathname.endsWith(".ts") || pathname.endsWith(".tsx") || pathname.endsWith(".js") || pathname.endsWith(".jsx");
      const file = Bun.file(`${rootDir}${pathname}`);

      if (!(await file.exists())) {
        return new Response("Not Found", { status: 404 });
      }

      if (isModule) {
        const result = await Bun.build({
          entrypoints: [filePath],
          root: rootDir,
          target: "browser",
          format: "esm",
          sourcemap: "inline",
          minify: false,
          splitting: false,
          write: false,
        });

        if (!result.success || !result.outputs[0]) {
          return new Response("Build failed", { status: 500 });
        }

        const js = await result.outputs[0].text();
        return new Response(js, {
          headers: { "Content-Type": "application/javascript; charset=utf-8" },
        });
      }

      return new Response(file);
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Listening on ${server.url}`);

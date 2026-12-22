import { build } from "esbuild";
import fs from "node:fs";

fs.mkdirSync("public", { recursive: true });

const result = await build({
  entryPoints: ["app.js"],
  bundle: true,
  minify: true,
  write: false,
});
const read = (p) => fs.readFileSync(p, "utf8");
fs.writeFileSync(
  "public/index.html",
  read("shell.html")
    .replace("CSSHERE", () => read("style.css"))
    .replace("JSHERE", () =>
      result.outputFiles[0].text.replaceAll("</script", "<\\/script"),
    ),
);
fs.writeFileSync('Band-Leader.html',read('public/index.html').replace('<script>','<script>window.offlineDemo=true;'))

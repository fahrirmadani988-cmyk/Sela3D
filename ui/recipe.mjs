// Portable scene recipe, shared by the MCP tool and the local editor.
export const shapes = ["cube", "sphere", "cylinder", "cone", "torus", "plane"];
export const palettes = {
  tanah: ["#bb846b", "#d7b99b", "#817260", "#a6a99a", "#454746"],
  laut: ["#7b94a6", "#a9c1c1", "#e0d9ce", "#65717d", "#3e4956"],
  hutan: ["#829889", "#c2cba7", "#d6c5a6", "#927c68", "#344840"],
  senja: ["#9d8493", "#cf9e8a", "#d7c0ab", "#746e81", "#4e464f"],
};
export function checkRecipe(x) {
  const vec = (a, min, max) =>
    Array.isArray(a) &&
    a.length === 3 &&
    a.every((v) => Number.isFinite(v) && v >= min && v <= max);
  if (
    !x ||
    typeof x.name !== "string" ||
    x.name.length > 48 ||
    !Array.isArray(x.objects) ||
    x.objects.length < 1 ||
    x.objects.length > 36
  )
    throw Error("Resep tidak valid");
  for (const o of x.objects) {
    if (
      !o ||
      !shapes.includes(o.shape) ||
      typeof o.name !== "string" ||
      o.name.length > 40 ||
      !vec(o.position, -50, 50) ||
      !vec(o.rotation, -360, 360) ||
      !vec(o.scale, 0.01, 30) ||
      typeof o.color !== "string" ||
      !/^#[a-f0-9]{6}$/i.test(o.color)
    )
      throw Error("Objek tidak valid");
  }
  if (x.motion !== undefined) {
    if (!Array.isArray(x.motion) || x.motion.length < 1 || x.motion.length > 12)
      throw Error("Jumlah trek tidak valid");
    const seen = new Set();
    for (const track of x.motion) {
      if (
        !Number.isInteger(track?.object) ||
        !x.objects[track.object] ||
        seen.has(track.object) ||
        !Array.isArray(track.keys) ||
        track.keys.length < 2 ||
        track.keys.length > 16
      )
        throw Error("Trek tidak valid");
      seen.add(track.object);
      let last = -1;
      for (const k of track.keys) {
        if (
          !Number.isInteger(k?.frame) ||
          k.frame <= last ||
          k.frame > 120 ||
          (k.position !== undefined && !vec(k.position, -50, 50)) ||
          (k.rotation !== undefined && !vec(k.rotation, -1440, 1440)) ||
          (k.scale !== undefined && !vec(k.scale, 0.01, 30)) ||
          !(k.position || k.rotation || k.scale)
        )
          throw Error("Keyframe tidak valid");
        last = k.frame;
      }
    }
  }
  return x;
}
export function encodeRecipe(recipe) {
  const bytes = new TextEncoder().encode(JSON.stringify(checkRecipe(recipe)));
  if (bytes.length > 18000) throw Error("Tautan terlalu panjang");
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
export function decodeRecipe(url) {
  const code = url.split("#scene=")[1];
  if (!code || code.length > 24000) throw Error();
  return checkRecipe(
    JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(
          atob(code.replaceAll("-", "+").replaceAll("_", "/")),
          (c) => c.charCodeAt(0),
        ),
      ),
    ),
  );
}

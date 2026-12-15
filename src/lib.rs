// Triangle soup in object coordinates. The host owns the input slice until the call returns.
use std::cell::RefCell;
use std::f32::consts::{PI, TAU};
type P = [f32; 3];
type Mesh = Vec<P>;
fn sub(a: P, b: P) -> P {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
fn mul(a: P, s: f32) -> P {
    a.map(|x| x * s)
}
fn add(a: P, b: P) -> P {
    sub(a, mul(b, -1.))
}
fn dot(a: P, b: P) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
fn cross(a: P, b: P) -> P {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}
fn same(a: P, b: P) -> bool {
    let d = sub(a, b);
    dot(d, d) < 1e-10
}
fn normal(t: &[P]) -> P {
    let n = cross(sub(t[1], t[0]), sub(t[2], t[0]));
    mul(n, 1. / dot(n, n).sqrt().max(1e-15))
}
fn quad(v: &mut Mesh, a: P, b: P, c: P, d: P) {
    v.extend([a, b, c, a, c, d])
}
fn primitive(kind: u32) -> Mesh {
    let mut v = vec![];
    if kind == 0 || kind == 5 {
        for k in 0..3 {
            for w in [-1., 1.] {
                if kind == 5 && (k != 1 || w < 0.) {
                    continue;
                }
                let p = |x, y| {
                    let mut a = [0.; 3];
                    a[k] = if kind == 5 { 0. } else { w };
                    a[(k + 1) % 3] = x;
                    a[(k + 2) % 3] = y * w;
                    a
                };
                quad(&mut v, p(-1., -1.), p(1., -1.), p(1., 1.), p(-1., 1.))
            }
        }
    } else if kind == 1 || kind == 4 {
        for i in 0..32 {
            for j in 0..16 {
                let p = |i: i32, j: i32| {
                    let u = i as f32 * TAU / 32.;
                    let a = j as f32 / 16.;
                    let (r, h) = if kind == 1 {
                        ((a * PI).sin(), (a * PI).cos())
                    } else {
                        (0.76 + 0.24 * (a * TAU).cos(), 0.24 * (a * TAU).sin())
                    };
                    [u.cos() * r, h, u.sin() * r]
                };
                let (a, b, c, d) = (p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
                if kind == 4 {
                    quad(&mut v, a, d, c, b)
                } else {
                    if j > 0 {
                        v.extend([a, b, c])
                    }
                    if j < 15 {
                        v.extend([a, c, d])
                    }
                }
            }
        }
    } else {
        for i in 0..24 {
            let p = |i: i32, h: f32| {
                let a = i as f32 * TAU / 24.;
                [a.cos(), h, a.sin()]
            };
            let (a, b, c, d) = (p(i, -1.), p(i + 1, -1.), p(i + 1, 1.), p(i, 1.));
            v.extend([[0., -1., 0.], a, b]);
            if kind == 2 {
                quad(&mut v, a, d, c, b);
                v.extend([[0., 1., 0.], c, d])
            } else {
                v.extend([a, [0., 1., 0.], b])
            }
        }
    }
    v
}
// Move coincident corners together to avoid cracks. Extrude a selected triangle with side walls.
fn edit(m: &[P], face: usize, mode: u32, corner: usize, delta: P) -> Mesh {
    if face >= m.len() / 3 || corner > 2 {
        return vec![];
    }
    let i = face * 3;
    let t = &m[i..i + 3];
    let mut out = m.to_vec();
    let d = if mode >= 3 {
        mul(normal(t), delta[0])
    } else {
        delta
    };
    if mode == 3 {
        for j in 0..3 {
            let a = t[j];
            let b = t[(j + 1) % 3];
            out[i + j] = add(a, d);
            quad(&mut out, a, b, add(b, d), add(a, d))
        }
    } else {
        let count = match mode {
            0 => 1,
            1 => 2,
            _ => 3,
        };
        for p in &mut out {
            if (0..count).any(|k| same(*p, t[(corner + k) % 3])) {
                *p = add(*p, d)
            }
        }
    }
    out
}
thread_local! {static BUF:RefCell<Mesh>=const{RefCell::new(Vec::new())};}
#[no_mangle]
pub extern "C" fn reserve(n: usize) -> *mut P {
    BUF.with(|v| {
        let mut m = v.borrow_mut();
        m.resize(n, [0.; 3]);
        m.as_mut_ptr()
    })
}
#[no_mangle]
pub extern "C" fn data() -> *const P {
    BUF.with(|v| v.borrow().as_ptr())
}
fn store(m: Mesh) -> usize {
    let n = m.len();
    BUF.with(|v| v.replace(m));
    n
}
#[no_mangle]
pub extern "C" fn create(k: u32) -> usize {
    store(primitive(k))
}
#[no_mangle]
pub extern "C" fn change(f: usize, k: u32, c: usize, x: f32, y: f32, z: f32) -> usize {
    let m = BUF.with(|v| edit(&v.borrow(), f, k, c, [x, y, z]));
    store(m)
}
#[no_mangle]
pub extern "C" fn ease(t: f32) -> f32 {
    let t = t.clamp(0., 1.);
    t * t * (3. - 2. * t)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn geometry() {
        for k in 0..6 {
            for f in primitive(k).chunks(3) {
                let n = normal(f);
                assert!(dot(n, n) > 0.99);
                if k < 4 {
                    assert!(dot(n, f[0]) > 0.)
                }
            }
        }
    }
    #[test]
    fn extrusion() {
        let m = primitive(0);
        let out = edit(&m, 0, 3, 0, [1., 0., 0.]);
        assert_eq!(out.len(), 54);
        assert_eq!(out[0][0], -2.);
    }
    #[test]
    fn welded() {
        let m = primitive(0);
        let out = edit(&m, 0, 0, 0, [1., 0., 0.]);
        assert!(!out.contains(&m[0]));
        assert_eq!(out[1], m[1]);
        assert_eq!(ease(0.5), 0.5);
    }
}

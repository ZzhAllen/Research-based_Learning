import { Config } from "./config.js";
const ChaosRate = Config.ChaosRate / 100 * (Math.sqrt(2)/2);
class Vec2 {
    x;
    y;
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
    clone() {
        return new Vec2(this.x, this.y);
    }
    add(V) {
        return new Vec2(this.x + V.x, this.y + V.y);
    }
    scale(n) {
        return new Vec2(this.x * n, this.y * n);
    }
    dot(V) {
        return this.x * V.x + this.y * V.y;
    }
    sub(V) {
        return new Vec2(this.x - V.x, this.y - V.y);
    }
    length() {
        return Math.sqrt(Math.pow(this.x, 2) + Math.pow(this.y, 2));
    }
    normalize() {
        return this.scale(1 / this.length());
    }
}

const p = [151, 160, 137, 91, 90, 15,
    131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23,
    190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33,
    88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71, 134, 139, 48, 27, 166,
    77, 146, 158, 231, 83, 111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244,
    102, 143, 54, 65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196,
    135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64, 52, 217, 226, 250, 124, 123,
    5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42,
    223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
    129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228,
    251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14, 239, 107,
    49, 192, 214, 31, 181, 199, 106, 157, 184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254,
    138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180];
const randlist = [new Vec2(1, 0), new Vec2(-1, 0), new Vec2(0, 1), new Vec2(0, -1), new Vec2(1, 1), new Vec2(-1, -1), new Vec2(1, -1), new Vec2(-1, 1)];
class Noise {
    seed;
    grad = new Array(512);
    perm = new Array(512);
    static func(x,k) {
        return k*ChaosRate*x*(x-Math.SQRT2);
    }
    static fade1 = t => {
        return Math.E*t-Math.pow(Math.E,t)+1;
    }
    static lerp = (a, b, t) => (1 - t) * a + t * b;
    constructor(seed) {
        seed = Math.floor(seed * 65536);
        if (seed < 256) seed |= seed << 8;
        for (var i = 0; i < 256; i++) {
            var v;
            if (i & 1)
                v = p[i] ^ (seed & 255);
            else
                v = p[i] ^ ((seed >> 8) & 255);
            this.perm[i] = this.perm[i + 256] = v;
            this.grad[i] = this.grad[i + 256] = randlist[v % randlist.length];
        }
    }
    perlin2(x, y) {
        var X = Math.floor(x), Y = Math.floor(y);
        x = x - X; y = y - Y;
        X = X & 255; Y = Y & 255;
        let f = () => [Noise.fade1][Math.floor(Math.random() * 10) % 1];

        return Noise.lerp(
            Noise.lerp(this.grad[X + this.perm[Y]].dot(new Vec2(x, y)),
                this.grad[X + 1 + this.perm[Y]].dot(new Vec2(x - 1, y)),
                f()(x)),
            Noise.lerp(this.grad[X + this.perm[Y + 1]].dot(new Vec2(x, y - 1)),
                this.grad[X + 1 + this.perm[Y + 1]].dot(new Vec2(x - 1, y - 1)),
                f()(x)),
            f()(y));
    }
}

export { Noise };
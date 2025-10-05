import { PIXI } from "./pixi.js";
import { Noise } from "./mynoise.js";
import { Config } from "./config.js";
"use strict";



var app = null;
async function initialize() {
    app = (await new PIXI.Application());
    await app.init(Config.AppConfig);
    console.log(app);
}

class Utils {
    static rgbToBase16 = (r, g, b) => {
        r = Math.min(Math.abs(r), 255),
            g = Math.min(Math.abs(g), 255),
            b = Math.min(Math.abs(b), 255);
        return (r << 16) + (g << 8) + (b);
    };
    static sleep = ((ms) => {
        return new Promise((resolve) => {
            setTimeout(() => resolve(), ms);
        })
    })
}
class Drawer {
    #Graphics = null;
    color = Utils.rgbToBase16(0, 0, 0);

    constructor() {
        if (!Drawer.instance) {
            Drawer.instance = this;
            this.#Graphics = new PIXI.Graphics();
        }
        return Drawer.instance;
    }
    /**
     * @returns {Drawer}
     */
    static getInstance() {
        if (!Drawer.instance)
            Drawer.instance = new Drawer();
        return Drawer.instance;
    }
    resetColor(color) {
        if (color == this.color) return;
        this.color = color;
    }
    draw(x, y, width = 1, height = 1, color = 0x000000) {
        this.resetColor(color);
        this.#Graphics.rect(x, y, width, height);
        this.#Graphics.fill(color);
    }
    async drawData(array) {
        let val = 0;
        for (let x = 1; x <= Config.AppConfig.width; x++) {
            for (let y = 1; y <= Config.AppConfig.height; y++) {
                let val = (array[x][y]);

                if (val < 0)
                    this.draw(x, y, 1, 1, Utils.rgbToBase16(0, 200 - 127 * Math.sin(-val * Math.PI), 255 - 100 * Math.sin(-val * Math.PI)));
                else if (Math.sin(val * Math.PI) > Math.pow(4, y / Config.AppConfig.height) - 1)
                    this.draw(x, y, 1, 1, Utils.rgbToBase16(255, 255, 255));
                else
                    this.draw(x, y, 1, 1, Utils.rgbToBase16(150 * Math.sin((1 - val) * Math.PI), 150 + 155 * Math.sin(val * Math.PI), 0));
            }
            if (Math.floor(x / 1000) != val) {
                val = Math.floor(x / 1000);
                console.log(val);
            }
            if (Config.EnableSleep)
                await Utils.sleep(0.001);
        }
    }
    end() {
        app.stage.addChild(this.#Graphics);
    }
}
class NoiseData {
    value = [[]];
    cnt;
    constructor(rng, type, cnt) {
        this.cnt = cnt;
        for (let x = 1; x <= Config.AppConfig.width; x++) {
            let res = [0];
            for (let y = 1; y <= Config.AppConfig.height; y++)
                res.push(rng[type](cnt * x / Config.Beginscale, cnt * y / Config.Beginscale) / cnt);
            this.value.push(res);
        }
    }
    /**
     * 
     * @param {NoiseData} A 
     */
    async merge(A) {
        for (let x = 1; x <= Config.AppConfig.width; x++)
            for (let y = 1; y <= Config.AppConfig.height; y++)
                this.value[x][y] += A.value[x][y];
    }
    operate() {
        let val = 0;
        for (let i = 1; i <= Config.FBTcounts; i++)
            val += 1 / i;
        for (let x = 1; x <= Config.AppConfig.width; x++)
            for (let y = 1; y <= Config.AppConfig.height; y++)
                this.value[x][y] /= val;
    }
}

async function main() {
    const MainData = new NoiseData(new Noise(Math.random()), "perlin2", 1);
    for (let i = 2; i <= Config.FBTcounts; i++) {
        const tmpData = new NoiseData(new Noise(Math.random()), "perlin2", i);
        await MainData.merge(tmpData);
        if (Config.EnableSleep)
            await Utils.sleep(100);
        console.log(i);
    }
    MainData.operate();
    await Drawer.getInstance().drawData(MainData.value);
    Drawer.getInstance().end();
    document.body.appendChild(app.canvas);
}

initialize().then(main);

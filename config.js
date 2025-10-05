const Config = {
    AppConfig: {
        width: 1024, // width of screen
        height: 1024, // height of screen
        resolution: window.devicePixelRatio || 1, // resolution of the screen
        antialias: true, // enable antialias
        // backgroundColor: 0x000000
    },
    FBTcounts: 8,
    Beginscale: 128,
    EnableSleep: false,
    ChaosRate: 0.001 // between 1~100;
};
export {Config};

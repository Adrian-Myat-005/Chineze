const { JSDOM } = require("jsdom");
const dom = new JSDOM(`<!DOCTYPE html><div id="target"></div>`);
global.document = dom.window.document;
global.window = dom.window;

// Load hanzi-writer locally
const fs = require('fs');
const https = require('https');
https.get('https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.js', (res) => {
    let data = '';
    res.on('data', d => data += d);
    res.on('end', () => {
        eval(data);
        const writer = HanziWriter.create('target', '我', {showCharacter: false});
        console.log("writer methods:", Object.keys(writer).filter(k => typeof writer[k] === 'function'));
        console.log("writer.hideStroke exists?", typeof writer.hideStroke === 'function');
        console.log("writer.showStroke exists?", typeof writer.showStroke === 'function');
    });
});

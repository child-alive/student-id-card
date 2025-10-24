// generate_qr.js - CommonJS
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
let Jimp;
try { Jimp = require('jimp'); } catch (e) { Jimp = null; }

const BASE_URL = "https://childrens.pages.dev/"; // 改成你的 URL
const outputDir = path.join(process.cwd(), "qrcodes");
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

// 要生成的数组：可以只放 id，也可以放对象包含 name/number
const items = [
  { id: "000001", name: "刘畅", number: "20250001" },
  { id: "000002", name: "张三", number: "20250002" },
  { id: "000003", name: "李四", number: "20250003" },
  // ... 根据你的实际数据扩展
];

(async () => {
  console.log(`开始生成 ${items.length} 个二维码到 ${outputDir}`);
  for (const it of items) {
    const id = it.id;
    const url = `${BASE_URL}?id=${encodeURIComponent(id)}`;
    const pngPath = path.join(outputDir, `${id}.png`);

    // 1) 先生成二维码文件（基础）
    try {
      await QRCode.toFile(pngPath, url, {
        width: 400,
        margin: 2,
      });
      console.log(`二维码已生成: ${pngPath}`);
    } catch (err) {
      console.error(`生成二维码失败 ${id}:`, err);
      continue;
    }

    // 2) 如果安装了 jimp 并且提供 name/number，则把文字合并到底图下方（可选）
    if (Jimp && (it.name || it.number)) {
      try {
        const qr = await Jimp.read(pngPath);
        const font = await Jimp.loadFont(Jimp.FONT_SANS_16_BLACK);
        // 扩展底图高度，新增文字区
        const textLines = [];
        if (it.name) textLines.push(`姓名: ${it.name}`);
        if (it.number) textLines.push(`学号: ${it.number}`);
        const addHeight = 30 * textLines.length + 10;
        const newImg = new Jimp(qr.getWidth(), qr.getHeight() + addHeight, 0xFFFFFFFF); // 白底
        newImg.composite(qr, 0, 0);
        // 写文字（居中）
        for (let i = 0; i < textLines.length; i++) {
          const txt = textLines[i];
          const y = qr.getHeight() + 5 + i * 30;
          newImg.print(font, 0, y, {
            text: txt,
            alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER,
            alignmentY: Jimp.VERTICAL_ALIGN_MIDDLE
          }, newImg.getWidth(), 30);
        }
        const outWithText = path.join(outputDir, `${id}_label.png`);
        await newImg.writeAsync(outWithText);
        console.log(`合并文字图片已生成: ${outWithText}`);
      } catch (err) {
        console.warn(`合并文字失败（id=${id}）：`, err.message);
      }
    }
  }

  console.log('全部完成 ✅');
})();
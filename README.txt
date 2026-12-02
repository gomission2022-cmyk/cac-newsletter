《宣教呼声》网站 · 使用说明
============================

【文件夹结构】
index.html              刊物首页（最新一期 + 往期书架，自动生成）
issues/01/              第01期（index.html + photos 照片 + cover.jpg 分享图 + thumb.jpg 缩略图）
shared/                 所有期数共用：style.css 样式、main.js 动画与相册、issues.js 期数清单
assets/                 宣教使命与愿景手册.pdf（已放入）

【上传到 GitHub】
把本文件夹「里面的全部内容」（index.html、issues、shared、assets）拖进仓库根目录，Commit。
注意：index.html 必须直接在仓库根目录，不要多套一层文件夹。
网址：  首页          https://你的账号.github.io/仓库名/
        第01期        https://你的账号.github.io/仓库名/issues/01/

【出新一期的步骤】
1. 复制 issues/01 文件夹，改名为 issues/02。
2. 把 issues/02/index.html 里的 data-issue="01" 改成 "02"，再替换文字与照片（照片放 issues/02/photos）。
3. 打开 shared/issues.js，在最后加一项（文件里有示例）。
4. 上传。首页、往期书架、上一期/下一期、「往期提示条」全部自动更新。

【分享预览图】
首页与第01期已设为完整网址（https://gomission2022-cmyk.github.io/cac-newsletter/…）。
出新一期时，请把新期 index.html 里的 og:image 与 og:url 也照样改成该期网址（把 01 换成 02）。

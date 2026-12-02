《宣教呼声》网站 · 使用说明
============================

【文件夹结构】
index.html                刊物首页（最新一期 + 往期书架，自动生成）
issues/01/                第01期
   ├ content.txt          ★ 本期所有文字都在这里（要改文字，只改这个文件）
   ├ photos/              本期照片
   ├ index.html           页面外壳（一般不用动）
   ├ cover.jpg            分享预览图（1200×630）
   └ thumb.jpg            首页缩略图（800×520）
shared/                   所有期数共用：样式、动画、排版程序、地图、期数清单
assets/                   mission-vision-handbook.pdf（《宣教使命与愿景手册》）

【上传到 GitHub】
把本文件夹里的 index.html、issues、shared、assets 拖进仓库根目录，Commit。
index.html 必须直接在仓库根目录，不要多套一层文件夹。
网址：首页   https://gomission2022-cmyk.github.io/cac-newsletter/
      第01期 https://gomission2022-cmyk.github.io/cac-newsletter/issues/01/

【出刊后的小修改（自己做）】
改错字、改数字、改某一段文字、更新筹款金额：
1. 在 GitHub 仓库里点进 issues → 01 → content.txt
2. 点右上角的「笔」图标（Edit this file）
3. 直接改文字，改完点右上角绿色按钮 Commit changes
4. 等约1分钟，网页刷新（Ctrl+Shift+R）就更新了
改的时候注意：
· 只改冒号后面的内容，不要改栏位名称（如「要点」「代祷」）和【方括号】名称。
· 筹款只需改「已筹集」的数字，进度百分比和进度条会自动计算。
· 要增加一条代祷事项，就复制一行「代祷: …」；要删一条，就删掉那一行。
· 要增加照片：先把照片上传到 issues/01/photos/，再在对应卡片里加一行「照片: 文件名.jpg | 图说」。
· 竖图、超宽图会自动处理，不用管。
· 改坏了也不怕：GitHub 会保留历史，可以还原。

【出新一期（交给 Claude）】
把这一期的文字内容和照片发给 Claude，说明期数与日期。Claude 会做好：
issues/02/（含 content.txt、照片、封面图、缩略图）+ 更新 shared/issues.js，
打包成上传包给你，你照上面的方式上传即可。

【新一期要自己做的话】
1. 复制 issues/01 文件夹，改名 issues/02，换掉 photos 里的照片。
2. 改 issues/02/content.txt 里的文字。
3. 改 issues/02/index.html 里的 7 处：data-issue、title、description、og:title、og:description、og:image、og:url（把 01 换成 02，标题换成本期标题）。
4. 做 cover.jpg 与 thumb.jpg。
5. 在 shared/issues.js 最后加一项（文件里有示例）。

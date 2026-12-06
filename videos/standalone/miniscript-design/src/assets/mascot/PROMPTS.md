# 吉祥物姿势表的生成记录

这三张图是本片的讲解角色「吉祥物」的关键帧，由图像模型生成（AI 生成），不是 MiniScript 官网的原图。官网标志原图另作真实素材上屏，出处与权利见 `research/MATERIALS.md`。策划者 2026-12-07 的要求：「吉祥物不够像, 是高度仿照现有的---你可以调用生图模型, 生成几个十几个必要的静态形象即可, 必须保持高度一致的画风」「不不不 还是动画吧, 但是尽可能画的相似 可用生图辅助? …以最佳方案」。

- 生成日期：2026-12-07。
- 生成工具：`connector__matrix__generate_image`（图像模型；型号由运行时选定，技能文档没有写，接口文档称 `image-generation-h3`）。
- 去背景工具：`connector__matrix__remove_image_background`（`mcode-tools connector call`）。
- 每次请求的参数：`aspect_ratio: "1:1"`、`area: "4K"`、`n: 1`、`output_format: "png"`；提示词用英文。
- 入库的三张都是去背景后的透明底 PNG，4096×4096，没有再用代码裁切、拼接、上色或放大。带白底的原图与中间结果留在 `out/tmp/gen/`（不入库）。
- 画面上的标注：开场写「讲解角色：按官网吉祥物仿制 · AI 生成」。

## 入库的三个文件

| 文件 | 内容 | SHA-256 |
|---|---|---|
| `sheet_base.png` | 16 格姿势表，闭嘴：站立、左上指、右上指、思考、摊手介绍、耸肩、欢呼、吃惊、挥手、叉腰、眨眼、竖手指，加上底行 4 帧走路 | 4fb5fc2d6a071accd070908fdcdd8bb30963277714b2532e7ba4a7c15da80508 |
| `sheet_talk.png` | 同一张表，把第 1–6、10–16 格的嘴改成张开（说话） | 014642d74628710b748008995927f2cf221913a99ffa6e46cc5c008c860d5903 |
| `sheet_walktalk.png` | 同一张表，只把底行 4 帧走路的嘴改成明显张开 | b5b3ff63d3609608846c09250462d766e576adbd52977268a28aacf30634dfae |

## 生成顺序与提示词

每一步都把上一步的结果作为参考图（按生成顺序；参考图上传后的临时链接没有留在仓库里）。

**第 1 步**　参考图：官网标志 `src/design/minnie.png`。产出带白底的第一版 16 格表（未入库）。

> Character pose sheet of the mascot in the reference image, drawn in exactly the same art style as the reference: same flat cartoon shading, same thick dark outlines, same colors, same proportions, and the same large fluffy tail on the right side in every panel. A 4 by 4 grid of 16 square panels on one plain flat white background. Each panel shows the whole character from head to feet, centered, the same size in every panel, standing on a common baseline, with clear empty space between panels. No text, no labels, no numbers, no panel borders, no ground shadows. Row 1, left to right: (1) standing calmly, both front paws held together at the chest, mouth closed. (2) the arm on the viewer's left raised high, paw pointing up and to the left, head tilted up looking that way, mouth closed. (3) the arm on the viewer's right raised high, paw pointing up and to the right, head tilted up looking that way, mouth closed. (4) one paw on its chin, thinking, eyes looking up, mouth closed. Row 2: (5) one arm stretched out to the side with the paw open, presenting, mouth closed. (6) both arms spread out with paws up, shrugging, mouth closed. (7) both arms raised in the air, cheering, eyes closed in happy arcs, mouth open in a big smile. (8) startled: wide eyes, small round open mouth, ears back, arms slightly out. Row 3: (9) one arm raised high with the paw open, waving hello, mouth open in a smile. (10) both paws on its hips, confident, mouth closed. (11) winking with one eye closed, smiling, mouth closed, one paw raised beside its cheek. (12) one paw raised with one finger up, making a point, mouth closed. Row 4: (13) to (16) a four-frame walk cycle in place, facing the viewer, legs alternating: left foot forward, passing, right foot forward, passing; arms swinging slightly; mouth closed.

**第 2 步**　参考图：第 1 步的结果。重画底行的走路帧；去背景后即 `sheet_base.png`。

> In the bottom row of this 4 by 4 character pose sheet, redraw the four panels as a walk cycle of the same character walking in place toward the right, with clearly different leg positions in each panel: first panel, the far leg stretched forward and the near leg stretched back; second panel, the legs passing each other under the body; third panel, the near leg stretched forward and the far leg stretched back; fourth panel, the legs passing each other again. Keep the head, body, tail, colors, outlines and the three rows above unchanged.

**第 3 步**　参考图：第 2 步的结果。去背景后即 `sheet_talk.png`。

> In this 4 by 4 character pose sheet, open the mouth of the character in panels 1, 2, 3, 4, 5, 6, 10, 11, 12, 13, 14, 15 and 16 (counted left to right, top to bottom) so that it looks like it is speaking, drawn in the same style. Keep the rest of the image unchanged.

**第 4 步**　参考图：第 3 步的结果。去背景后即 `sheet_walktalk.png`。

> In the bottom row of this 4 by 4 character pose sheet, open the mouth of the character in all four panels so that it looks like it is speaking, with a clearly open mouth showing a dark red inside and a pink tongue, drawn in the same style as the rest of the sheet. Keep the head, body, legs, tail, colors, outlines and the three rows above unchanged.

第一轮还生成过一张只把第 1–6、10–12 格张嘴的表（参考图是第一版），没有入库。

## 测量与使用

- `tools/measure_sheet.js` 读这三张图，量出每格的包围盒、脚底中点、嘴部色块、眼睛小框，写成 `src/js/mascot_sheet.js`。
- `src/js/mascot.js` 按测量值把整格画到画面上，并在浏览器里补间：位置缓动、姿势之间交叉淡变、走路四帧循环、嘴部开合、眨眼、起跳的挤压拉伸。教鞭、表情符号、脚下阴影用 SVG 画。

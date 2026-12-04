#!/usr/bin/env bash
# 生成首页“示例客厅”静态预览图：截取 /try?shot=1 的实时渲染画面（无外部素材、不写数据）。
#
# 前提：本地已启动 Fitly 生产构建，例如
#   pnpm --filter @fitly/web build && pnpm --filter @fitly/web start -p 3417
# 用法：
#   bash scripts/capture-showroom.sh [base_url]          # 默认 http://localhost:3417
#   PW_CHANNEL=chromium bash scripts/capture-showroom.sh # 不用本机 Chrome 时（需先 npx -y playwright@1.49.1 install chromium）
#
# 只用 Playwright 自带 CLI（npx 临时下载，不加项目依赖）；默认用本机 Google Chrome 渲染。
# 输出到 packages/web/public/showroom/：hero-wide（1200×750 @2x）、hero-narrow（390×520 @2x）。
# macOS 用 sips 转成 jpg（sips 质量 60，约等于 Pillow 84 的体积）；其他系统保留 png，请自行压缩后改名为 .jpg。
# 机位可用 /try?shot=1&az=155&el=30&d=0.95 微调，默认即样板间展示机位。
set -euo pipefail

BASE="${1:-http://localhost:3417}"
CHANNEL="${PW_CHANNEL:-chrome}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/packages/web/public/showroom"
mkdir -p "$OUT"

if [ "$CHANNEL" = "chromium" ]; then browser=(-b chromium); else browser=(--channel "$CHANNEL"); fi

for spec in "hero-wide|1200, 750" "hero-narrow|390, 520"; do
  name="${spec%%|*}"
  size="${spec#*|}"
  npx -y playwright@1.49.1 screenshot "${browser[@]}" \
    --device "Desktop Chrome HiDPI" --viewport-size "$size" \
    --wait-for-selector canvas --wait-for-timeout 3000 \
    "$BASE/try?shot=1" "$OUT/$name.png"
  if command -v sips >/dev/null 2>&1; then
    sips -s format jpeg -s formatOptions 60 "$OUT/$name.png" --out "$OUT/$name.jpg" >/dev/null
    rm "$OUT/$name.png"
    echo "saved $OUT/$name.jpg"
  else
    echo "saved $OUT/$name.png（请压缩为 $name.jpg）"
  fi
done

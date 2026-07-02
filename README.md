# シン・新宿駅 3D Dungeon Explorer

新宿駅の地下〜地上構造（2F〜B7）を React Three Fiber で可視化するデモサイト。

- **ドラッグ / スクロール**: 視点回転・ズーム（OrbitControls）
- **路線ホバー**: その路線だけがネオン発光（Bloom）し、他の階層が沈み込んで暗くなる
- **クリック**: 路線のハイライトを固定
- 左下の凡例からも同じインタラクションが可能

## 技術スタック

- Vite + React 19 + TypeScript
- three / @react-three/fiber / @react-three/drei
- @react-three/postprocessing（Bloom によるネオン発光）
- zustand（Canvas 内外のホバー状態共有）
- maath（`easing.damp` による発光・沈み込みの補間）

## 開発

```bash
pnpm install
pnpm dev      # http://localhost:5173
pnpm build
```

## デプロイ

Cloudflare Workers（静的アセット）にデプロイしています。

- 公開URL: https://3d-tokyo-station.yuuki60824.workers.dev
- 設定: `wrangler.jsonc`（`dist/` を配信、SPAフォールバック有効）

```bash
pnpm deploy   # build + wrangler deploy
```

## データについて

`src/data/shinjuku.ts`（駅構造）と `src/data/buildings.ts`（周辺ランドマークビル約15棟: 都庁ツインタワー、コクーンタワー、ドコモタワー、バスタ新宿など）はデフォルメ模式図です。路線は2本レール＋枕木の線路表現で描画しています。階層関係（大江戸線が最深 B7、丸ノ内線は B2 で東西方向など）と相対位置は実際の構造を反映していますが、座標・縮尺は視認性優先で誇張しています。実データを使う場合は国交省 [Project PLATEAU](https://www.mlit.go.jp/plateau/) の新宿区3D都市モデル（CityGML→glTF変換）を読み込む拡張が考えられます。

# OTHERWORLD

Xで話題になった、ブラウザで体験できる世界を3Dの扉で巡るサイト。
Three.jsに限定せず、2D・UnityのWebデモなども収録する。
Fly Brain Hub と依存を共有する独立 Astro サイト。

トップ `/` は黒と緑のコード空間。左右ボタン・矢印キー・スワイプで扉を選び、
選択中の扉を押すか「世界へ入る」で作品を別タブで開く。
ハブのタブは残り、選択位置と訪問済み表示をセッション中保持する。
`?world=clearwater` のようなURLでも扉を指定できる。
動きを止めるボタン、reduced-motion、WebGL非対応時のHTML操作を用意。
従来の学習資料は `/resources`。

リポジトリのルートから実行:

```sh
npm run dev:three
# http://127.0.0.1:4326/
npm run build:three
npm run preview:three
npx vitest run tests/unit/three-hub.test.ts
npx vitest run tests/unit/portal.test.ts
npm run test:three:dist
npm run test:three:e2e
```

E2E はビルド後に実行。Astro preview APIを使い専用ポート4327で自動起動・終了する。
通常の開発用ポート4326や既存プレビューを再利用しない。
開発サーバーと preview は同時に起動せず、切り替える前に停止する。
開発サーバーの停止: `npx astro dev stop --root src/three-hub`。
プレビューの停止: `npx astro preview stop --root src/three-hub`。
出力先は `.local/three-hub-dist/`。公開する場合はこのディレクトリを配信する。

世界の掲載内容は `worlds.ts`。`evidence.json` はX公式syndicationから確認した
いいね数・投稿日時・確認日時・取得URLのみ（投稿本文は転載しない）。
掲載の目安は確認時点で500いいね以上。最近30日の投稿とアーカイブを区別する。
現在15作品（X確認13件・オリジナル1件・指定リンク1件）。扉には `portal-preview.ts` に出典を保持したXのプレビュー静止画を表示し、
読込不可時には独自制作のイメージを表示する。「中をのぞく」で画像全体と出典を確認できる。
番号列は横スクロールでき、選択中の扉へ追従する。
3D描画は `portal-scene.ts`、UIは `portal-client.ts`、スタイルは `portal.css`。
掲載のたびにX投稿と実作品URLを読み、正しい対応と公開状態を確認する。

2026-09-28追加確認: Slow Roads、Token Town、Size of Life、Wiki Spy、Unusual Suspects、
Design the Next iPhone の6件。投稿・いいね・画像は公式syndicationで確認し、公開ページを参照。
Token Townは実ブラウザで表示確認。Slow Roadsとneal.funは自動ブラウザでCloudflare認証が出たため、
ゲームの全操作は未検証。当時のハブ上の全13画像、リンク先設定、検索、320px幅での選択と巡回を確認した。

学習資料の掲載内容は `resources.ts`、ページは `pages/resources.astro`、見た目は `style.css`。
リソース追加時は一次ソースを読み、独自の説明と `sourceRefs`・`checkedAt` を記録する。
検索は名前・説明・タグに対応。入力中に即時絞り込み、確定時にURLへ保存する。
学習順序と編集方針を含み、JavaScript 無効でも全リンクを閲覧できる。


## オリジナル生活ゲーム「あの日の、午後。」

`/worlds/heisei-home/`。2000年前後の架空の家庭を、0.85mの目線で歩く。
WASD/矢印・ドラッグ・画面の歩行ボタン・行き先ボタンに対応。
「午後をはじめる」で空腹・トイレ・眠気が少しずつ増える生活ゲームを開始。
食事・トイレ・手洗い・遊び・お昼寝の5項目でクリア。休憩・やり直し可能。
食事・トイレ・洗面は、まず触れて困りごとを知り、親に手伝ってもらってから実行する。
親2人・曽祖父に話しかけられる。積み木の近くで「つみきを散らかす」と親が経路探索して追いかけ、
注意された後「ごめんね。一緒に片づける」で仲直りする。家族も家具も自作3D。

実装は `home/`、根拠と参考書籍は `../../docs/heisei-home-references.md`。
数値はゲーム用、時代と家族は創作。書籍は書誌・公開目次を確認した参考候補。

15番の扉は指定された「つむぎや百貨店」。Xのいいね等は付与しない。
`public/previews/` の2画像は2026-09-28に各作品をブラウザ表示して取得。
オリジナルの出典は作品の参考資料欄、百貨店の出典は https://hyakkaten.tsumugiya-it.com/ 。
ハブではクレジットとリンクを併記する。既存13件のX画像は従来通りリモート参照。

追加検証: `tests/unit/home-game.test.ts`, `home-navigation.test.ts`, `heisei-home.test.ts` と
`tests/e2e/heisei-home.spec.ts`。レビュー指摘（壁越し操作、クリック対象、表示同期、
描画喪失時の制御、再開始、移動中の親へのジャンプ）を反映。

2026-09-29: 生活パラメータを状態の言葉・減らし方・進行状態付きに改訂。
公開コードを参照した日光・環境反射・庭・材質は `home/lighting.ts` と `scene.ts`。
参照先と利用方法は制作資料に記録。Three.jsのMITライセンスを公開出力の `third-party/` に同梱。

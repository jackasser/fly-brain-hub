# Fly Brain Hub 仕様書

## R-29 開発エージェントの共通設定

Claude Code・Codex・Antigravity（agy）の指示は `AGENTS.md`、スキル・コマンド・役割は
`.agents/skills/<name>/SKILL.md` で管理する。Python 3.11 以上の標準ライブラリで設定と検査を行う。

| AC | 条件 | テスト |
|---|---|---|
| AC-29-1 | `CLAUDE.md` は `@AGENTS.md` の1行。指示書やスキルの正本が欠けていれば失敗する | `tools/test_ai_harness.py` |
| AC-29-2 | `--setup` は未作成の `.claude/skills` から正本へのリンクを作る。Windows はジャンクション、他は相対シンボリックリンク。再実行で作り直さない | 同上 |
| AC-29-3 | `--check` は書き込まず、設定が正しければ終了コード0、不足や不一致は1。どちらの操作も既存の実ディレクトリ・ファイル・誤ったリンクを上書きしない | 同上 |

## R-28 オリジナル世界「あの日の、午後。」と指定リンク（2026-09-28）

- AC-28-10（2026-09-29）：初回HTMLから「家を読み込んでいます」と進行表示を出す。データ読込・照明準備・部屋構築・初回描画の段階を表示し、初回描画が成功してから消す。開始前のゲーム操作は無効。失敗時は読込表示を終了し、再読込・ハブ帰還を案内する。長時間の場合は処理中の説明を追加する。JS無効でも読込中のままにはしない。

- AC-28-8（2026-09-29）：右の生活パラメータは数値だけで示さず、「おなかのすき具合・トイレに行きたい度・ねむさ」と状態の言葉を表示する。バーが長いほど必要が強いこと、各バーを減らす行動、開始前／進行中／休憩中を明記。「午後の目標」を別見出しで分ける。状態文は行動・時間に追従し、320px幅でも読める。
- AC-28-9（2026-09-29）：公開プロジェクト（Three.jsのphysical lights/shadowmap、Google model-viewer由来のRoomEnvironment）のコードを一次資料として読み、出典とライセンスを記録する。窓からの日射、窓枠と家具の影、室内の環境反射、木と布の凹凸・粗さを改良する。窓の一部から庭を見せ、光の筋は控えめな自作の表現にする。家具・家族・生活ゲームの操作は維持。PC/モバイルで目視、窓から床への光線整合・描画とリソース解放を検証する。

- 追加指定：生活ゲームとして空腹・トイレ・眠気を0〜100で表示（高いほど必要）。開始／一時停止／もう一度を用意し、プレイ中のみ時間で少しずつ増える。非表示タブでは進まない。数値と時間はゲーム用で医学的な尺度ではない。おやつ・食事で空腹、補助を準備したトイレでトイレ、お昼寝で眠気を下げる。食事は足置き等を準備してから実行。手洗いも含む「午後のしたく」5項目（食事・トイレ・手洗い・遊び・お昼寝）を達成するとクリアし自由散歩に移る。数値上限でも罰・失敗・ゲームオーバーは設けない。お昼寝を8番目の体験として加える。休憩中は行動によるパラメータ・達成の変更もしない。
- AC-28-5：時間進行・上限下限・休憩と完了・行動別の変化・補助前の不成立・再開／やり直しを単体とE2Eで検証する。
- 追加指定：現実の体格に寄せた架空の親2人と曽祖父（ひいおじいちゃん）を3Dで配置し、近くで話しかけられる。曽祖父はソファで座り、親は食卓・居間にいる。食事・トイレ・洗面で手伝いを頼むと親がそばに来て、返答する。人物には年齢差が伝わる服装・白髪・眼鏡・顔の形を付け、家具の角・布・木目・窓からの影を整える。特定の実在人物は再現しない。会話を含む発見は計11件。親の移動は瞬時に行い自動カメラ揺れを付けない。
- AC-28-6：家族3人の配置と会話、補助時の親の登場、やり直し時の元位置への復帰を検証する。
- 追加指定：生活ゲーム中につみきの近くで「つみきを散らかす」を選ぶと、親が家具・壁を避けて追いかける。近づいたとき、または12秒経ったときに「通り道にあると危ないよ」と叱る会話を表示。「ごめんね。一緒に片づける」で片づけ・仲直りし、親が元の位置へ歩いて戻る。暴力・人格を否定する発言・数値の罰は加えない。休憩中・非表示時は追跡も止まり、やり直しで初期状態に戻る。
- AC-28-7：追跡経路が障害物を横切らず、いたずら→追跡→注意→片づけ・復帰がブラウザで操作できる。

- 2000年前後の日本家庭を着想とする架空の居間・和室・食卓を `/worlds/heisei-home/` に実装する。ユーザー指定の3歳児目線を、床から0.85mのカメラで表現。これは演出用設計値で、医学的な視覚再現ではない。実寸に近い家具、畳、ブラウン管テレビ、絵本、積み木、おやつを自作3Dで置く。
- WASD/矢印キーとタッチ移動ボタン、ドラッグ見回しに対応。主要家具と外壁に衝突判定。低い目線・しゃがむ切替と開始位置へ戻る操作、行き先ボタンによる移動補助を用意する。画面離脱・フォーカス喪失時に移動を止める。
- テレビ・積み木・絵本・おやつに近づいてボタン/E/クリックで触れると、絵や配置と短い物語が変わる。触れたものを家族を含む11件まで記録し、何度でも触れられる。音は初期OFFで任意の短い合成音。自動カメラ揺れは付けない。
- 追加指定：食卓・トイレ・洗面の3体験も加えて計7件とする。奥のおかずへの届きにくさ／椅子の足置き不足、便座の大きさ、蛇口への届きにくさを、まず本人の短い言葉で示す。「おとなに手伝ってもらう」で子ども用座面と足置き・補助便座・洗面の台が現れ、食卓と洗面では視点も変わる。歩く・場所を移ると立位の高さに戻す。補助は手伝いを頼んだ場所でのみ有効にする。
- 食事姿勢は横浜市の公開資料、身体に合うトイレはTOTO、洗面台の高さ・台の考え方はLIXILの公開資料を参照。現行資料は使いやすさの参考に限定し、2000年当時の普及を裏づけるものとはしない。便の描写・失敗の罰・トイレの時間制限は設けない。
- 参考資料をページと `docs/heisei-home-references.md` に記録。平成12年身体発育調査、1999年メーカー発表、書誌と出版社の公開目次を区別し、未読の本を精読したとは表示しない。家庭差・創作であることを示し、既存番組・キャラクター・書籍図版をコピーしない。
- ハブの14番にオリジナル世界、15番に指定URL `https://hyakkaten.tsumugiya-it.com/` を追加。X確認作品・オリジナル・指定リンクを区分し、後2件には架空のX投稿・いいね数を付けない。検索・選択・復帰・画像全体のプレビューは共通で使える。元の13件とIDを保持する。
- ハブから作品は別タブで開き、家からは `/?world=heisei-home` の通常リンクで帰れる。直接アクセスでも動作する。
- WebGL不可・JS無効でも作品の説明、操作案内、資料とハブリンクを表示。モバイル320px幅に対応し、非表示時の描画停止、GPU資源解放、解像度上限を設ける。

| AC | 条件 | テスト |
|---|---|---|
| AC-28-1 | 子ども目線の高さ、壁・家具の衝突と移動補助位置、操作範囲が一貫 | `heisei-home.test.ts` |
| AC-28-2 | 新しい2扉は正しいURL・区分で架空のX証拠を持たない。期間フィルタに混ざらない | `heisei-home.test.ts` |
| AC-28-3 | 家が描画し、移動・しゃがむ・生活行動と家族の会話・リセット・ハブ復帰が機能する | `heisei-home.spec.ts` |
| AC-28-4 | 出典と創作の表示、WebGL不可、モバイル操作とJS不可の帰還リンク | unit / E2E |

## R-27 Xで話題になったWebの世界を、3Dの扉で巡る（2026-09-28）

- AC-27-10: トップページのフッターに「つむぎや株式会社」を表示し、公式サイト `https://tsumugiya-it.com/` を別タブで開くリンクを設ける。PC・モバイルで表示する。

### 追加：世界の拡充と多数の扉（2026-09-28）

- 掲載数を13作品以上に拡充する。追加作品も公開先と一次資料を読み、X公式syndicationの500いいね以上の投稿・確認日時・対応する画像を保持する。
- 既存7件のIDと順番を維持し、追加作品は後ろに配置する。番号は10以降も2桁で表す。
- 扉の番号列を横スクロール可能にし、選択中の番号が見えるよう追従させる。320px幅でも左右ボタンと末尾の扉を操作でき、末尾から先頭へ巡回できる。
- AC-27-9: 13件以上の重複のない作品・画像・一次出典をユニットで確認し、末尾選択・巡回・検索と320pxの横はみ出しをE2Eで検証する。

### 追加：消失点のある回廊（2026-09-28）

- R-27 のハブを、暗い緑の霧と床の光が遠方へ続く回廊にする。前景の柱、奥へ繰り返す門、側壁のコードで近景・中景・遠景を分ける。
- 選択中の扉を手前に置き、他の扉は左右から奥へ段階的に配置する。既存の選択・入場・復帰操作と動きを止める設定を維持する。
- AC-27-8: 扉の配置は選択中から離れるほど奥になり、左右対称となる（portal-preview.test.ts）。PC・モバイルの描画と選択を portal.spec.ts およびスクリーンショットで確認する。

### 追加：扉の先の実作品プレビュー（2026-09-28）

- 扉内の既定表示を、対応するX投稿の公式配信プレビュー画像へ変更する。X公式syndicationでURL・元投稿・画像サイズを確認し、クレジットを表示する。画像は `pbs.twimg.com` から読む。実作品や映像を自動起動しない。
- 縦長の扉では比率を保持して中央を切り抜く。選択中の作品には「中をのぞく」ボタンを置き、横長のプレビューパネルで画像全体と出典、作品を開くリンクを表示する。Escape・閉じる・背景クリックでハブへ戻り、フォーカスを復元する。
- 画像読み込み失敗時は自作イメージを残し、プレビュー未取得と分かる表示にする。失敗は扉の操作を妨げない。画像の非同期完了時には停止中でも1回再描画し、破棄後の読込完了はGPU資源を残さない。
- 一覧カードにも同じ実作品プレビューを表示する。横長画像全体が見えるプレビューは比率を維持し、ライブ映像ではなく「X投稿のプレビュー画像」と明記する。
- AC-27-6：全作品の画像・出典・クレジット、比率保持の切り抜き計算を検証する（`portal-preview.test.ts`）。
- AC-27-7：実画像の扉表示、プレビューパネルの開閉・フォーカス・選択切替、画像失敗時の操作、モバイルと停止中の表示を確認する（`tests/e2e/portal.spec.ts`）。

- R-26のトップを「OTHERWORLD / 世界の交差点」に変更し、従来の学習リソースは `/resources` に残す。収集対象はThree.jsに限らず、HTMLからブラウザで体験できる2D・3D作品。映画マトリックスを想起させる黒・緑のコード空間を自作する。
- Xの実投稿と公開作品URLを対応づける。初期は7作品以上。X公式syndicationから確認した「いいね」、投稿日時、取得日時、取得元URLを保持し、観測時点の値と表示する。目安500いいね以上を選び、直近30日とそれ以前を区別する。未確認の閲覧数・ランキングを作らない。開けない作品は掲載対象外。
- メイン画面はThree.jsの実WebGLシーン。床の格子、緑のコード、立体的な扉、各作品をイメージした自作の小世界を表示。小世界は実作品のプレビューではなくイメージと明記する。扉を選択すると作品情報が変わり、再クリックまたは「世界へ入る」で実URLを別タブに開く。
- ハブのタブを残し、戻ったとき同じ扉・訪問履歴を保持。「ハブに戻る」で扉の演出を戻せる。URLの `world` とsessionStorageで復元。ストレージ不可でも操作できる。
- 左右ボタン・矢印キー・スワイプ・扉選択に対応。世界一覧は検索・カテゴリ・最近／過去の切替と、直接リンク・Xの出典を持つ。JS無効でも一覧を読める。
- 描画失敗・WebGL非対応では案内とHTML操作・全リンクを維持。動きを止めるボタンとreduced-motion対応、非表示タブで描画停止、解像度上限を設ける。ポップアップ回避のため外部リンクはユーザー操作時の通常のアンカーとして開く。

| AC | 条件 | テスト |
|---|---|---|
| AC-27-1 | 全作品が一意ID・実作品URL・X投稿・観測済みいいね500以上・日時・一次ソースを持つ | `portal.test.ts` |
| AC-27-2 | 検索・カテゴリ・期間・巡回・不正な復元値を処理する | `portal.test.ts` |
| AC-27-3 | SSRで全作品とX出典、別タブの入口、戻る案内を描画 | `portal.test.ts` / `tests/dist/three-hub.test.ts` |
| AC-27-4 | WebGLが描画し扉クリック・左右キー・スワイプで選択、URLと再読込が一致 | `tests/e2e/portal.spec.ts` |
| AC-27-5 | 実URLへの別タブリンク、戻る、履歴復元、動き停止、WebGL不可、JS不可、モバイルに対応 | `tests/e2e/portal.spec.ts` |

## R-26 Three.js の独立まとめサイト（2026-09-28）

- `src/three-hub/` に独立した Astro サイトを追加する。既存の依存を共有し、専用設定・起動コマンド・出力先を持つ。Fly Brain Hub のルートやデータには混ぜない。R-03等の既存サイト専用要件は適用しない。
- 日本語のトップに、入門導線、リソース一覧、学習の順序、編集方針を置く。公式ドキュメント・作例・ツール・ライブラリの8件以上を、独自の説明、カテゴリ、タグ、確認日、一次ソースURLとともに掲載する。
- 名前・説明・タグの部分一致検索とカテゴリのAND絞り込み、件数、ゼロ件表示、リセットを提供する。URLに状態を保存し、再読込・戻るでも復元する。
- JS無効でも全リソースとリンクを読める。日本語ラベル、キーボード操作、スキップリンク、モバイル対応を備える。画像の転載や外部フォントを使わず、自作の静的図形で構成する。
- `npm run dev:three` でバックグラウンド起動（ポート4326）、`npm run build:three` で `.local/three-hub-dist/` に出力する。

| AC | 条件 | テスト |
|---|---|---|
| AC-26-1 | 8件以上の一意なリソースがHTTPS出典・確認日・説明と有効カテゴリを持つ | `tests/unit/three-hub.test.ts` |
| AC-26-2 | 検索が大文字小文字・全角を正規化しカテゴリとAND一致。未知語は0件、空条件は全件 | `tests/unit/three-hub.test.ts` |
| AC-26-3 | HTMLに日本語見出し・全カード・出典・検索ラベルが出力される | `tests/unit/three-hub.test.ts`（Container API） |
| AC-26-4 | ビルド成果物にタイトル・全リンク・本文が存在する | `tests/dist/three-hub.test.ts`（専用config） |
| AC-26-5 | 検索・カテゴリ・ゼロ件・リセット・URL復元・戻る・モバイル・JS無効で動作する | `tests/e2e/three-hub.spec.ts`（専用config） |

## R-23 実コネクトームで自作タイピングゲームを操作するローカル実験（2026-09-22）

- 規約確認後のユーザー指示により、自作ゲーム「ハエのごちそう / FLY FEAST」へ移行する。公式寿司打への自動接続・操作を廃止し、その画像・素材・語句リストは使わない。脳モデルは引き続き実データを使用する。
- 熟した果物・酵母などを模式的に描いたエサが右から左へ流れる。表示された英字を打ち切ると食べた数と栄養ポイントが増え、時間内に打てないと逃した数が増える。1回60秒。点数・連続成功・残り時間・ミス・結果を表示する。
- 「ハエでスタート」1回でゲームと脳入力を開始し、「自分でプレイ」では手入力できる。停止・もう一度の操作を用意する。開始時は点数をリセットし、終了後の入力は無効。ローカル画面以外へのネットワーク要求をゲーム用ブラウザで禁止する。
- 参考: https://x.com/Mutsumix_dev/status/2101949659988267205 と作者補足 https://x.com/Mutsumix_dev/status/2102030531244536019 。補足で説明される OCR → キー送信を参考にする。参考例の Jev は OCR 品質判定役。
- `experiments/fly-sushida/` に独立した Python 実験を置く。既存の静的サイトへは統合しない。
- MaleCNS v1.0 に由来する固定結合の LIF モデル（flybrain）を使用する。モデルのファイルはハッシュ照合し、`.local/fly-sushida/` に保存する。脳データ・ゲーム資産はコミットも再配布もしない。
- OCR によるローマ字認識は外部の前処理。文字から神経刺激への割当も人工的なものと明記する。実データ由来の結合を通過した神経活動のみから学習済み読み出しがキーを決める。OCR の文字を直接キー送信へ渡す裏道を持たない。
- 読み出しの訓練と未使用乱数シードでの評価を分離する。通常・神経活動ゼロの比較を記録する。成功率は実測値だけを示し、生物学的な文字理解や実配線の優位性を主張しない。
- 自作ゲームの画面をOCRで読み取る。開始はユーザー操作、停止ボタンと時間上限を設ける。読み取り失敗・未学習・データ不正ではキーを送らない。
- 実行画面に OCR、選択キー、神経活動、推論時間、入力履歴を表示し、実測ログをローカル保存する。
- PCを操作する模式的な3Dハエと、ニューロンの位置・活動を示す独立した3D表示を追加する。ハエの脚とキーボードは実際の送信キーに連動する演出で、生物の運動出力の再現とは表示しない。
- 脳表示は有限な実座標を持つニューロンを決定的に間引く。刺激群・読み出し群・各文字の12ステップで実測した発火頻度を表示する。欠損座標は省略し、間引きと欠損の件数を明記する。座標を公開ファイルにコピーしない。
- 停止中は発火の発光とタイピングを止める。reduced-motionでは動きを止め、最新の活動色は確認できる。WebGL非対応時もゲーム操作を維持して理由を表示する。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-23-1 | OCR 正規化は対応英字だけを受け付け、不明文字・空文字・低信頼度を拒否する | `experiments/fly-sushida/test_demo.py` |
| AC-23-2 | 神経活動がゼロ・不正値ならキーを選択しない。分類結果は活動からだけ計算する | `experiments/fly-sushida/test_demo.py` |
| AC-23-3 | 同じ画面を再観測しても同じ文字列を重複送信せず、失敗は明示停止する | `experiments/fly-sushida/test_demo.py` |
| AC-23-4 | 学習・評価・ライブ実行はデータの由来とハッシュ、モデル設定、実測成績を記録する | 実データによるローカル検証ログ |
| AC-23-5 | 自作ゲームを開き OCR → 神経活動 → キー送信を行い、食べた数が増えることを確認する | ローカルゲームでブラウザ検証 |
| AC-23-6 | 描画用データは有限座標のみで再現可能、入力と読み出しの役割を保持し、発火値は実測カウントから計算する | `experiments/fly-sushida/test_visual.py` |
| AC-23-7 | 2つの3D表示が別々に描画され、送信で脚と発光が変化し、停止で落ち着く。狭い幅でもゲームが操作できる | ローカルデモのブラウザ検証 |
| AC-23-8 | 正しいキーで進み、誤入力は成功扱いにせず、完成・時間切れ・終了・再開を処理する。同じ語の連続出現も別のエサとして処理する | `experiments/fly-sushida/game-model.test.mjs` |
| AC-23-9 | 実行コードが公式ゲームへ接続せず、開始時の状態と終了後の操作を表示する | `experiments/fly-sushida/test_local_game.py` / ローカルブラウザ検証 |

作成: 2026-09-12 / 状態: 初期公開版（R-01〜R-10 の全 AC にテストあり・Green）

> **この文書が正。** 仕様に無いものは作らない。仕様を変えるときは先にここを直し、次にテスト、最後に実装。
> 各受け入れ条件（AC）は必ずテスト ID を持つ。`todo` はまだテストが無い条件。

## 0. 編集方針（誠実さの契約）

1. **一次ソースを取得して確認した項目だけ掲載する。** 各エントリは `sourceRefs`（確認した URL）を 1 件以上持つ。
2. **説明文は自分の言葉で書く。** README・ツイート本文・記事の転載をしない。画像は R-11 の 3 種（プラットフォームが埋め込み用に配信するプレビュー画像、YouTube の公式埋め込み、自作の生成カバー）だけを使い、記事や README のスクリーンショットを複製・ホットリンクしない。
3. **データは再配布しない。** リンクと説明だけ。データのライセンス（例: FlyWire 由来は CC BY-NC 4.0、MaleCNS / BANC は CC BY 4.0）を `license` 欄に明記する。
4. **暗号資産（memecoin）系は「情報のみ・推奨なし・紹介リンクなし」の注記を常に表示する。**
5. 初期公開は 30〜40 エントリ。2026-09 の MaleCNS 論文公開以降は事例が急増しているため件数の上限は設けず、
   一次ソースを確認できたものだけを足す。同一実装のミラー・フォークは載せない（本家だけ）。

## 1. 用語

| 用語 | 意味 |
|---|---|
| エントリ / プロジェクト | `src/data/projects.json` の 1 要素 |
| カテゴリ | 7 種の固定分類（R-02） |
| データセット ID | `category = connectome` のエントリの `id`。他エントリの `datasets` から参照される |
| ロケール | `en`（既定・URL 接頭なし）と `ja`（`/ja/` 接頭） |
| 広告有効 | 環境変数 `PUBLIC_ADSENSE_CLIENT` が空でない状態 |

## R-01 データ

エントリはひとつの JSON 配列で管理し、Astro content collection の `file()` ローダーと zod スキーマで検証する。

| 項目 | 型 | 必須 | 制約 |
|---|---|---|---|
| id | string | ✔ | `^[a-z0-9-]+$`、全体で一意 |
| name | string | ✔ | 2 文字以上 |
| url | URL | ✔ | 公式ページ。**http(s) のみ**（`javascript:` `data:` は拒否） |
| repoUrl | URL | | GitHub 等 |
| category | enum | ✔ | R-02 の slug |
| tags | string[] | | 既定 `[]` |
| datasets | enum[] | | データセット ID のみ。既定 `[]` |
| org | string | ✔ | 機関・作者 |
| region | string | | 主導機関の所在。`US` `JP` `UK` `CH` `PE` など。**不明なら省略する**（`Intl` のような代用値を入れない） |
| license | string | | SPDX 風。不明は `unknown` |
| language | string | | プログラミング言語 |
| date | string | ✔ | `YYYY` / `YYYY-MM` / `YYYY-MM-DD`。資料の公開・改訂日。ソフトの公開日が確定しない場合は公式リポジトリ作成年までの精度とし、調査日で代用しない |
| addedAt | string | ✔ | `YYYY-MM-DD`。新着・RSS の基準 |
| stars | int ≥ 0 | | |
| starsUpdatedAt | `YYYY-MM-DD` | | `refresh-stars` が書く |
| status | `active` \| `archived` | | 既定 `active` |
| description_en | string | ✔ | 60〜600 文字 |
| description_ja | string | ✔ | 40〜600 文字 |
| thumbnail | string | | `/thumbs/` で始まる。`imageCredit` 必須 |
| video | URL | | YouTube の URL（R-11） |
| image | URL | | 外部のプレビュー画像。`imageCredit` 必須（R-11） |
| imageCredit | string | | 画像の出どころ・権利表示 |
| imageKind | `photo` \| `video-poster` | | `image` が動画のポスターなら `video-poster`（カードに再生バッジ） |
| featured | boolean | | 既定 `false` |
| sourceRefs | URL[] | ✔ | 1 件以上 |

未知のキーはエラー（`.strict()`）。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-01-1 | 妥当なエントリを与えると、スキーマが既定値を補って通す | `schema.test.ts` |
| AC-01-2 | `description_en` が 60 文字未満だと失敗する | `schema.test.ts` |
| AC-01-3 | 未知キーを含むと失敗する | `schema.test.ts` |
| AC-01-4 | `datasets` にデータセット ID 以外があると失敗する | `schema.test.ts` |
| AC-01-5 | `sourceRefs` が空だと失敗する | `schema.test.ts` |
| AC-01-8 | `url` `repoUrl` `sourceRefs` `image` `video` に `javascript:` / `data:` / `http:` 以外の非 https スキームを与えると失敗する（`http:` は `url`/`sourceRefs` のみ許容） | `schema.test.ts` |
| AC-01-6 | `projects.json` の全件がスキーマを通り、`id` が一意で、`datasets` の参照先が `connectome` エントリとして存在する | `data.test.ts` |
| AC-01-6d | `DATASET_IDS` の全てに対応する `connectome` エントリが存在する | `data.test.ts` |
| AC-01-7 | `category = crypto` の全エントリの `url`・`repoUrl`・`sourceRefs` に紹介コード風のクエリ（`ref=` `aff=` `invite=`）が無い | `data.test.ts` |
| AC-01-9 | MaleCNS v1.0 の日付は 2026-06-08。説明では 2026-09-03 の論文公開と区別し、公式発表を出典に含む | `data.test.ts` |

## R-02 分類

| slug | EN | JA | JSON-LD type |
|---|---|---|---|
| connectome | Datasets & Connectomes | データセット・コネクトーム | Dataset |
| simulation | Simulation & Emulation | シミュレーション | SoftwareSourceCode |
| body | Body Models & Physics | 身体モデル・物理 | SoftwareSourceCode |
| demo | Demos & Games | デモ・ゲーム | SoftwareSourceCode |
| tool | Tools & Libraries | ツール・ライブラリ | SoftwareSourceCode |
| media | Media & Explainers | 解説・報道 | Article |
| crypto | Crypto (informational) | 暗号資産（情報のみ） | WebPage |

`crypto` には両言語の注記文（EN: "Listed for information only. No endorsement, no referral links." / JA: 「情報提供のみ。推奨・紹介リンクはありません。」）を持つ。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-02-1 | `CATEGORIES` が上記 7 slug をこの順で持つ | `taxonomy.test.ts` |
| AC-02-2 | 全カテゴリに EN/JA ラベルと JSON-LD type がある | `taxonomy.test.ts` |
| AC-02-3 | `crypto` だけが `notice` を両言語で持ち、他は持たない | `taxonomy.test.ts` |
| AC-02-4 | `DATASET_IDS` が `malecns flywire-fafb hemibrain manc banc fanc optic-lobe larval` を含む | `taxonomy.test.ts` |

## R-03 ルーティングと i18n

- EN は接頭なし（`/projects/flybody`）、JA は `/ja/` 接頭（`/ja/projects/flybody`）。
- UI 文言は `src/i18n/{en,ja}.ts` に同じキー集合で持つ。
- 全ページに `<link rel="alternate" hreflang>` を `en` `ja` `x-default`（= en）で出す。
- 言語切替リンクは同じページの相手言語版へ飛ぶ。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-03-1 | `en` と `ja` の文言キー集合が完全に一致する | `i18n.test.ts` |
| AC-03-2 | `localePath('ja','/projects/x')` → `/ja/projects/x`、`localePath('en','/projects/x')` → `/projects/x` | `i18n.test.ts` |
| AC-03-3 | `otherLocalePath` が `/ja/projects/x` ↔ `/projects/x` を往復し、`/ja/` ↔ `/` も往復する | `i18n.test.ts` |
| AC-03-4 | ビルド後、EN の各 HTML に JA 版への hreflang が、JA の各 HTML に EN 版への hreflang があり、`x-default` は EN を指す | `dist.test.ts` |
| AC-03-5 | ブラウザで `/projects/flybody` の言語切替を押すと `/ja/projects/flybody` に着き、再度押すと戻る | `e2e/lang.spec.ts` |

## R-04 一覧・詳細ページ

| ページ | 内容 |
|---|---|
| `/` | hero、`featured` エントリ（**全件**、`sortProjects` 順）、`addedAt` 降順の新着 6 件、カテゴリ格子（件数付き）。一覧への導線は R-20 |
| `/projects` | 全エントリのカード一覧（SSR 済み）。上に検索 UI（R-05）。**カテゴリの着地先はここ**（`?category=<slug>`） |
| `/category/<slug>` | そのカテゴリのカード一覧。`crypto` は注記を先頭に出す。検索 UI を持たないため、サイト内の UI からはリンクしない（sitemap と WebMCP の `list-categories` からだけ辿れる） |
| `/projects/<id>` | 順に: 名前・作者 → 説明（ロケール別）と公式・リポジトリリンク（**外部リンクは新しいタブで開く**: `target="_blank" rel="noopener noreferrer"`。出典リンクも同様） → 画像または動画（R-11） → タグ → 出典（sourceRefs）一覧。右カラムに org / region / license / language / date / stars / status とデータセットへのリンク |
| `/datasets` | `connectome` エントリの一覧と「使っているプロジェクト数」 |

カードは name、カテゴリバッジ、データセットバッジ、説明（ロケール別）、license、stars（あれば）を出し、`crypto` は注記を出す。

**カテゴリをクリックしたら `/projects?category=<slug>` に着地する**（2026-09-16 ユーザー指示「すべてのプロジェクトでカテゴリが入った状態に遷移すべき」）。
対象はトップのカテゴリ格子、カードのカテゴリバッジ、詳細ページのカテゴリバッジ。ロケール別に prefix を付ける（JA は `/ja/projects?category=<slug>`）。
検索 UI が `?category=` を復元して絞り込む（R-05）ので、そのまま検索語・並べ替えを重ねられる。
JS 無効時は `/projects` の全件一覧が読める（R-05 の保証はそこまで）。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-04-1 | `ProjectCard` を `crypto` エントリで描画すると注記文が含まれ、他カテゴリでは含まれない | `components.test.ts` |
| AC-04-2 | `ProjectCard` にデータセット・ライセンス・stars を渡すとそれぞれ描画される | `components.test.ts` |
| AC-04-3 | `ProjectGrid` に 13 件渡すと、6 件目と 12 件目の直後に in-feed 広告枠が入る（広告有効時） | `components.test.ts` |
| AC-04-4 | ビルド後、全エントリ × 両ロケールの `projects/<id>/index.html`、全カテゴリの `category/<slug>/index.html`、`datasets/index.html`、`projects/index.html` が存在する | `dist.test.ts` |
| AC-04-5 | 詳細ページに `sourceRefs` の各 URL がリンクとして含まれる | `dist.test.ts` |
| AC-04-7 | 詳細ページの公式サイト・リポジトリ・出典のリンクは `target="_blank"` と `rel` に `noopener` を持つ（2026-09-12 ユーザー指示） | `dist.test.ts` |
| AC-04-6 | `/datasets` の各データセット行に、それを `datasets` で参照するエントリ数が表示される | `dist.test.ts` |
| AC-04-8 | `ProjectCard` のカテゴリバッジが `/projects?category=<slug>`（JA は `/ja/projects?category=<slug>`）へリンクする。ビルド後、トップのカテゴリ格子と詳細ページのバッジも同じ形で、`category/` 配下以外の全 HTML に `href="/category/`・`href="/ja/category/` が残らない | `components.test.ts` / `dist.test.ts` |
| AC-04-9 | ブラウザでトップのカテゴリ格子 `connectome` を押すと `/projects?category=connectome` に着き、category の select が `connectome` を指し、表示中のカードが全て `connectome` で総数より少ない | `e2e/search.spec.ts` |

## R-05 検索

- ビルド時に `/search-index.json` を出す。要素: `id name category datasets tags description_en description_ja url license stars`。
- クライアントで Fuse.js を使い `name`（重み 3）`tags`（2）`description_<locale>`（1）を検索する。
- ファセット（category / dataset / tag）は完全一致で絞る。
- 状態は `?q=&category=&dataset=&tag=` に同期し、URL から復元する（`?sort=` は R-16）。
- JS 無効時も `/projects` の SSR 一覧が読める。
- `search-index.json` の取得に失敗したら、検索フォームを無効化して失敗メッセージを出し、SSR 全件一覧はそのまま残す。
- 検索で絞り込んでも in-feed 広告枠は隠さない（要求済み広告を隠さない。R-07）。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-05-1 | `search-index.json` が全エントリを含み、各要素が上記キーだけを持つ | `search-index.test.ts` / `dist.test.ts` |
| AC-05-2 | `/projects?q=doom` を開くと結果が絞られ、入力欄に `doom` が入っている | `e2e/search.spec.ts` |
| AC-05-3 | category ファセットを選ぶと URL に `category=` が付き、件数が減る | `e2e/search.spec.ts` |
| AC-05-4 | 検索語を消すと全件に戻る | `e2e/search.spec.ts` |
| AC-05-5 | `search-index.json` が 404 のとき、入力欄が disabled になり `data-status` に失敗文言が出て、カードは全件表示のまま | `e2e/search.spec.ts` |

## R-06 SEO

- `astro.config.mjs` の `site` は `PUBLIC_SITE_URL`（未設定時は `https://example.com` のプレースホルダ）。
- 各ページに `canonical`、OG（title / description / url / type）。
- 詳細ページに JSON-LD（カテゴリ別 type、`name` `url` `description` `license` `codeRepository`（あれば））。シリアライズ時に `<` を `<` にエスケープし、`</script>` を含むデータでもスクリプトを閉じない。
- 全ページに `og:image`（`/og.png`、1200×630、ハエの顔＋脳とサイト名）と `twitter:card=summary_large_image`。
- canonical と sitemap の URL は末尾スラッシュ無しで統一する。404 ページは hreflang を出さない。
- sitemap（`@astrojs/sitemap`、i18n alternates 付き）、RSS を `/rss.xml` と `/ja/rss.xml`、`robots.txt`、`404` ページ。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-06-1 | `jsonLd(entry)` が category ごとに正しい `@type` を返し、`repoUrl` があれば `codeRepository` を含む | `seo.test.ts` |
| AC-06-2 | ビルド後、詳細ページに `application/ld+json` と `canonical` がある | `dist.test.ts` |
| AC-06-4 | `serializeJsonLd()` が `</script>` を含む値を `</script>` に変換し、`JSON.parse` で元に戻る | `seo.test.ts` |
| AC-06-5 | 全 HTML（404 除く）の canonical が末尾スラッシュ無しで、`sitemap-0.xml` の全 URL も末尾スラッシュ無し。`og:image` が全ページにあり `dist/og.png` が存在する | `dist.test.ts` |
| AC-06-3 | `sitemap-index.xml`、`rss.xml`、`ja/rss.xml`、`robots.txt`、`404.html` が存在し、RSS に全エントリが含まれる | `dist.test.ts` |

## R-07 広告枠

| 枠 | 場所 | env |
|---|---|---|
| leaderboard | ヘッダー直下（404 を除く全ページ） | `PUBLIC_ADSENSE_SLOT_LEADERBOARD` |
| infeed | 一覧グリッドの 6 件ごと | `PUBLIC_ADSENSE_SLOT_INFEED`（+ `PUBLIC_ADSENSE_INFEED_LAYOUT_KEY`） |
| sidebar | 詳細ページ末尾 | `PUBLIC_ADSENSE_SLOT_SIDEBAR` |

- 広告有効（`PUBLIC_ADSENSE_CLIENT` 設定済み）: `<ins class="adsbygoogle" data-ad-client data-ad-slot ...>` と push スクリプト。BaseLayout が `adsbygoogle.js` を 1 回だけ読み込む。
- 広告無効かつ dev: 高さを確保した破線ボックス（枠名入り、`data-ad-placeholder` 属性）。
- 広告無効かつ本番ビルド: 何も出さない（ただし `PUBLIC_AD_INQUIRY_URL` があれば R-15 のハウス広告を出す）。
- 404 ページでは広告ローダーも枠も出さない（Google の配置ポリシー）。`BaseLayout` の `ads={false}` で制御する。
- 枠の slot ID（infeed は layout key も）が未設定なら、その枠は有効時でも描画しない（空の `data-ad-slot` を送らない）。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-07-1 | `isAdsEnabled({PUBLIC_ADSENSE_CLIENT:''})` は false、`'ca-pub-1'` なら true | `ads.test.ts` |
| AC-07-2 | `resolveSlot('infeed', env)` が client / slot / layoutKey を返す | `ads.test.ts` |
| AC-07-3 | `AdSlot` は有効時に `ins.adsbygoogle` を、無効かつ dev で `data-ad-placeholder` を、無効かつ prod で空文字を描画する | `components.test.ts` |
| AC-07-4 | env 未設定でビルドした `dist/` に `adsbygoogle` の文字列が無い | `dist.test.ts` |
| AC-07-5 | `resolveSlot` は slot 未設定で `null`、infeed は layout key 未設定で `null` を返し、`AdSlot` は `null` のとき何も描画しない | `ads.test.ts` / `components.test.ts` |
| AC-07-6 | `BaseLayout` に `ads={false}` を渡すと広告有効時でも `adsbygoogle` を含まない | `components.test.ts` |

## R-08 法務・投稿ページ

- `/about`：サイトの目的、編集方針（第 0 章）、運営者。
- `/privacy`：X（Twitter）の投稿を公式ウィジェットで埋め込むページがあり、その際 X のスクリプトと Cookie が読み込まれること。Google AdSense の利用、Cookie（DoubleClick）、パーソナライズ広告のオプトアウト（`https://www.google.com/settings/ads`）、EU/UK/CH では Google 認定の同意管理（CMP）による同意メッセージが出ること（同意の選択に応じて広告が制限または非表示になる、と**断定せずに**書く）、アクセス解析の有無、問い合わせ先。
- `/contact`：連絡手段（GitHub Issues とメール）。
- `/submit`：投稿手順と、`submit-project.yml` テンプレートを指す prefilled issue URL。
- 4 ページとも両ロケール。フッターから常にリンク。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-08-1 | ビルド後、`about privacy contact submit` × 両ロケールの HTML が存在する | `dist.test.ts` |
| AC-08-2 | `privacy/index.html` に `AdSense` `Cookie` `google.com/settings/ads` と X の埋め込みについての記述（EN: `embedded posts from X` / JA: `X の投稿`）が含まれる | `dist.test.ts` |
| AC-08-3 | `submit/index.html` に `issues/new?template=submit-project.yml` を含むリンクがある | `dist.test.ts` |
| AC-08-4 | 全 HTML のフッターに `/privacy` へのリンクがある | `dist.test.ts` |

## R-09 編集ワークフロー

- `npm run check` = `astro sync && astro check && vitest run`。不正データはここで落ちる。
- `scripts/refresh-stars.mjs`：`repoUrl` が GitHub のエントリについて `GET https://api.github.com/repos/<o>/<r>` を呼び、`stars` と `starsUpdatedAt` だけを更新して JSON を 2 スペース整形で書き戻す。`GITHUB_TOKEN` があれば使う。失敗したエントリはスキップして続行。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-09-2 | `stargazers_count` が number 以外（null / 文字列 / 負数）の応答は失敗扱いにして元のエントリを保持する | `refresh-stars.test.ts` |
| AC-09-1 | `updateStars(entries, fetchFn, today)` は GitHub 以外・fetch 失敗のエントリを変更せず、成功したものだけ `stars` `starsUpdatedAt` を書き換え、他のキーと順序を保つ | `refresh-stars.test.ts` |

## R-10 表示

- 幅 390px で横スクロールが出ない。カードは 1 列。ヘッダーは 2 段（ブランド＋言語切替 / ナビ 4 つ均等）、モバイルでは sticky にしない。hero はイラストを小さく（約 11rem）し、主ボタンが早く見える。
- 日本語ページの見出しは単語の途中で改行しない（`overflow-wrap: normal; line-break: strict`）。`ch` 単位の幅指定を日本語に適用しない。
- `prefers-color-scheme` でライト／ダークが切り替わる。
- 外部 CSS フレームワークを使わない。
- `--fg-faint` を含む本文色は、実際に載る背景（`--bg` と `--bg-elev`）に対して両テーマで 4.5:1 以上。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-10-1 | 390×844 で `/` `/projects` `/projects/flybody` を開くと `scrollWidth <= clientWidth` | `e2e/mobile.spec.ts` |
| AC-10-2 | `colorScheme: dark` と `light` で `body` の背景色が異なる | `e2e/mobile.spec.ts` |
| AC-10-3 | tokens.css の `--fg` `--fg-muted` `--fg-faint` × `--bg` `--bg-elev` の全組み合わせが両テーマで 4.5:1 以上 | `contrast.test.ts` |

## R-11 カードと詳細ページの視覚要素（2026-09-12 ユーザー指示「カードに画像か動画を」）

全カードに 2:1 のカバーを出す。優先順位:

| 順 | 条件 | カバー | 出どころ |
|---|---|---|---|
| 1 | `thumbnail` あり | その画像（`/thumbs/` のローカルファイル、`imageCredit` 必須） | 自前 |
| 2 | `video` あり（YouTube URL） | `https://i.ytimg.com/vi/<id>/hqdefault.jpg`。詳細ページでは YouTube の公式埋め込み（`youtube-nocookie.com`）を表示 | YouTube が埋め込み用に配信 |
| 3 | `image` あり（https の外部 URL、`imageCredit` 必須） | その画像 | 提供元が公開しているプレビュー画像、または**寛容なライセンス（MIT / Apache-2.0 / BSD / CC-BY / GPL）のリポジトリ README に置かれたデモ画像・GIF**。`imageCredit` にリポジトリとライセンスを書く |
| 3b | `url` が X（Twitter）の投稿で、投稿に写真か動画がある | X の配信 CDN（`pbs.twimg.com`）から取った写真、または動画のポスター画像。`scripts/fetch-x-media.mjs` が `image` `imageKind`（`photo` / `video-poster`）`imageCredit`（`@handle on X`）を書き込む。カードは `video-poster` のとき再生バッジを重ねる。詳細ページは X 公式の埋め込み（`platform.twitter.com/widgets.js`）で投稿そのものを表示する | X が埋め込み用に配信 |
| 4 | `repoUrl` が GitHub | `https://opengraph.githubassets.com/<id>/<owner>/<repo>`（GitHub のソーシャルプレビュー） | GitHub が埋め込み用に生成 |
| 5 | それ以外 | 生成カバー: `id` から決定的に作るニューロン網の SVG。カテゴリ色、プロジェクト名入り。**ビルド時に `/covers/<id>.svg` として出力し `<img>` で参照する**（inline にしない） | 自作 |

- 外部画像は `loading="lazy"`、`referrerpolicy="no-referrer"`、読み込み失敗時は `onerror` で `src` を `/covers/<id>.svg` に差し替える（隠し SVG を同梱しない）。
- `video` はスキーマの時点で `youtubeId()` が ID を返す URL だけを通す。
- 生成カバーは同じ `id` なら常に同じ図（ビルドの再現性）。
- 追加フィールド: `video`（YouTube の URL）、`image`（URL）、`imageCredit`（string）。`image` または `thumbnail` があるとき `imageCredit` 必須。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-11-1 | `coverFor()` が上の優先順位どおりに `kind` と `src` を返す | `media.test.ts` |
| AC-11-2 | `youtubeId()` が watch / youtu.be / shorts / embed の各 URL から ID を取り、それ以外は null | `media.test.ts` |
| AC-11-3 | `generatedCover(id, category, name)` が同じ入力で同じ SVG を返し、`<svg` で始まりカテゴリ色を含む | `media.test.ts` |
| AC-11-4 | `image` があって `imageCredit` が無いエントリはスキーマで失敗する | `schema.test.ts` |
| AC-11-5 | `ProjectCard` は GitHub リポジトリで `opengraph.githubassets.com` の `<img>` を、リポジトリ無しで `/covers/<id>.svg` の `<img>` を、`video` ありで `i.ytimg.com` の `<img>` を描画する。inline `<svg` は含まない | `components.test.ts` |
| AC-11-9 | ビルド後、生成カバー対象の各エントリに `covers/<id>.svg` が存在し `<svg` で始まる | `dist.test.ts` |
| AC-11-10 | `xStatusId()` が x.com / twitter.com の status URL から ID を取り、それ以外は null | `x-media.test.ts` |
| AC-11-11 | `pickXMedia()` は動画ならポスター、写真なら 1 枚目を `pbs.twimg.com` に限って選ぶ | `x-media.test.ts` |
| AC-11-12 | `updateXMedia()` は X 投稿のエントリだけに `image` `imageKind` `imageCredit` を書き、既に `image` があるものと X 以外は変えない | `x-media.test.ts` |
| AC-11-13 | `ProjectCard` は `imageKind: video-poster` のとき再生バッジ（`data-play`）を出し、`CoverMedia` は `url` が X の投稿なら公式埋め込み（`twitter-tweet` と widgets.js）を出す | `components.test.ts` |
| AC-11-6 | 詳細ページは `video` があるとき `youtube-nocookie.com/embed/<id>` の iframe を出す | `components.test.ts` |
| AC-11-7 | ビルド後、`projects/index.html` の全カードに `.card__cover` がある | `dist.test.ts` |
| AC-11-8 | 390px 幅でカバー画像がカード幅を超えない | `e2e/mobile.spec.ts` |

## R-12 ハエの顔と脳のビジュアル（2026-09-12 ユーザー指示「ファビコンはハエの顔、トップにハエの顔と脳」）

- `public/favicon.svg` はハエの顔（複眼 2 つ・単眼・触角）を単純化した自作 SVG。`<title>` に "fly" を含む。
- トップページの hero に、正面から見たハエの顔と、その中で光る脳（中枢脳＋左右の視葉のニューロン網）を描いた自作 inline SVG（`FlyHero.astro`）を置く。`role="img"` と両言語の `aria-label`。
- 脳のノードは CSS で弱く明滅する。`prefers-reduced-motion: reduce` では止める。
- 画風は「簡略化した科学図解」寄り: 光彩のぼかしは弱く（stdDeviation 4 程度）、脳の面は薄く（不透明度 0.12 程度）、複眼の網目は控えめ、口器は短め。ヘッダーのブランドマークはファビコンと同じハエの顔を使う。
- 390px 幅では hero の絵が本文の上に 1 列で収まり、横スクロールを出さない（AC-10-1 で担保）。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-12-1 | `favicon.svg` が存在し、`<title>` に fly を含み、複眼を表す要素（`data-part="eye"`）が 2 つある | `dist.test.ts` |
| AC-12-2 | `FlyHero` が `role="img"`、`data-hero="fly"`、脳の要素（`data-part="brain"`）と目（`data-part="eye"` × 2）を含む inline SVG を描画し、`aria-label` がロケールで変わる | `components.test.ts` |
| AC-12-3 | ビルド後の `index.html` と `ja/index.html` に `data-hero="fly"` がある | `dist.test.ts` |

## R-13 アクセス解析（2026-09-12 ユーザー指示）

- 既定は **Vercel Web Analytics**（Cookie を使わず、個人を特定しないページビュー集計）。環境変数 `PUBLIC_VERCEL_ANALYTICS=1` のときだけ、全ページの `<head>` に `window.va` の初期化と `<script defer src="/_vercel/insights/script.js">` を出す。Vercel 側でプロジェクトの Web Analytics を有効にしておく。
- **Google Analytics 4 は任意**。`PUBLIC_GA_MEASUREMENT_ID`（`G-` で始まる ID）が設定されたときだけ gtag を出す。GA は Cookie を使うため、EU/UK/CH 向けは AdSense と同じ CMP の同意信号に従わせる（Consent Mode の既定は `analytics_storage: denied`）。
- どちらも 404 ページには出さない（R-07 と同じ `ads={false}` 相当の扱い）。
- Privacy ページは有効な解析手段に応じて文言が変わる（未設定なら「使用していません」、Vercel なら Cookie なしの集計である旨、GA なら Cookie と Google のポリシーへのリンク）。
- 集計の閲覧は Vercel ダッシュボード（Analytics タブ）か、Claude の Vercel 連携 `get_web_analytics` で行う。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-13-1 | `analyticsConfig(env)` は `PUBLIC_VERCEL_ANALYTICS` が真値のときだけ `vercel: true`、`PUBLIC_GA_MEASUREMENT_ID` が `G-…` 形式のときだけ `gaId` を返す | `analytics.test.ts` |
| AC-13-2 | `BaseLayout` は Vercel 有効時に `/_vercel/insights/script.js` を、GA 有効時に `googletagmanager.com/gtag/js?id=` と Consent Mode の既定 denied を出し、無効時はどちらも出さない。`ads={false}`（404）では出さない | `components.test.ts` |
| AC-13-3 | ビルド後、`PUBLIC_VERCEL_ANALYTICS` 設定時は 404 以外の全 HTML に insights スクリプトがあり Privacy に「Vercel Web Analytics」がある。未設定時はどの HTML にも無く、Privacy は「使用していません」 | `dist.test.ts` |

## R-14 WebMCP（エージェント向けのツール公開）（2026-09-13 ユーザー指示）

AI エージェントを積んだブラウザに対して、ページ自身が呼び出せるツールを宣言する。
仕様は W3C Web Machine Learning Community Group の
[WebMCP draft](https://webmachinelearning.github.io/webmcp/)（CG Draft、2026-04 版）と
[explainer](https://github.com/webmachinelearning/webmcp/blob/main/README.md)。標準化トラックには乗っていない。
記事によると Chrome 146 Canary（2026-02-10）と Edge 147 が実装済み、Chrome 149 が Origin Trial 中で、
安定版は 2026 Q4 見込み。**未対応ブラウザでは何も起きない**（機能検出して no-op）。

- 入口は **`document.modelContext`**（`[SecureContext]` なので https か localhost のみ）。
  `navigator.modelContext` ではない（複数の解説記事がそう書いているが、ドラフト本体の IDL は `partial interface Document`）。
  フォールバックとして `navigator` を見に行くことはしない。
- 登録は `await document.modelContext.registerTool({ name, description, inputSchema, execute })`。
  `execute` は `Promise<any>` を返し、ブラウザが JSON にシリアライズする。
- 純クライアント側で完結する。サーバー関数もアダプタも増やさない（静的出力のまま）。
- データは R-05 の `/search-index.json` を最初のツール呼び出し時に 1 回だけ取得して使い回す。
  `search-index.json` のキーは AC-05-1 で固定されているので**変更しない**。
  取得に失敗したら投げずに `{ ok: false, reason: 'index-unavailable' }` を返す（AC-05-5 と同じ方針）。
- 登録が例外を投げてもページの描画に影響させない（try/catch）。

### 公開するツール

| name | 入力 | 返すもの |
|---|---|---|
| `search-projects` | `q` `category` `dataset` `tag` `limit`（すべて任意） | `{ ok, total, results[] }`。`results` は `limit` 件（既定 20・上限 50） |
| `get-project` | `id`（必須） | `{ ok, found, project }`。`project` に `page` `page_en` `page_ja` を足す |
| `list-categories` | なし | 7 カテゴリの `slug` `label` `blurb` `count` `page` |
| `list-datasets` | なし | データセット ID の `id` `label` `usedBy` `page` |

- `inputSchema` は `type` / `properties` / `required` / `enum` / `description` / `additionalProperties: false` だけを使う。
  ドラフトは JSON Schema の方言を固定していないので `$schema` は書かない。
  `category` は `CATEGORIES`、`dataset` は `DATASET_IDS` を `enum` で出す（分類は閉じているのでエージェントに見せる）。
- **ツール名と `description` は英語で固定する。** これはエージェントがツールを選ぶための識別子であって画面の文言ではないため、
  ロケールで変えない。一方、**返すデータはページのロケールに従う**（`description` は `description_<locale>`、
  `page` は JA ページなら `/ja/...`）。
- `search-index.json` に無い項目（`org` `date` `repoUrl` `sourceRefs` など）は返さない。
  `get-project` の description に「詳細は `page` を取得せよ」と書く。

### 置き場所

- `src/lib/webmcp.ts`: 純関数（`buildTools` `searchItems` `getItem` `projectPages`）。ユニットテストはここを叩く。
- `src/components/WebMcpTools.astro`: 機能検出して登録するだけ。目印として `data-webmcp` を持つ要素を 1 つ出す。
  スクリプトは Astro にバンドルさせる（`is:inline` にしない）ので `src/lib/webmcp.ts` を import できる。
- `BaseLayout` から**全ページに出す。404 ページにも出す**（R-07 / R-13 の `ads={false}` ゲートには従わない）。
  URL を間違えて 404 に着いたエージェントこそ `search-projects` を必要とするため、意図的に例外にする。
- Privacy ページに「エージェント対応ブラウザ向けにローカルのツールを登録すること、データはブラウザの外に出ないこと」を両言語で書く。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-14-1 | `buildTools(items, locale)` が 4 つの記述子を `search-projects get-project list-categories list-datasets` の名前で返し、各 `inputSchema` が `additionalProperties: false` を持ち `$schema` を持たない | `webmcp.test.ts` |
| AC-14-2 | `searchItems` が `q`（name / tags / description を大文字小文字を無視して部分一致）・`category`・`dataset`・`tag` で絞り、`limit` は既定 20・上限 50 に丸められる | `webmcp.test.ts` |
| AC-14-3 | `getItem` は未知の `id` に `null` を返し、`projectPages('x')` は `{ page_en: '/projects/x', page_ja: '/ja/projects/x' }` を返す。`locale='ja'` のとき `page` は `/ja/` 始まり | `webmcp.test.ts` |
| AC-14-4 | `BaseLayout` は `data-webmcp` を持つ要素を描画し、`ads={false}`（404 相当）でも描画する | `components.test.ts` |
| AC-14-5 | ビルド後、`404.html` を含む全 HTML に `data-webmcp` がある | `dist.test.ts` |
| AC-14-6 | `document.modelContext` をスタブしたブラウザで `/` を開くと 4 つのツールが登録され、`search-projects({category:'connectome'})` の結果が全件 `connectome` で `total` が `search-index.json` の該当件数と一致する。`/ja/` で `get-project({id:'flybody'})` を呼ぶと `page` が `/ja/` 始まり | `e2e/webmcp.spec.ts` |
| AC-14-7 | Privacy ページ（両言語）に WebMCP の説明がある（EN: `WebMCP` / JA: `WebMCP`） | `dist.test.ts` |

## R-15 ハウス広告「広告募集中」（2026-09-13 ユーザー指示）

AdSense の審査が通るまで（R-07 の「広告無効かつ本番ビルドでは何も出さない」状態）、空いている広告枠に
**自前の「広告募集中」を出し、Google フォームへのリンクで問い合わせを受ける**。

- 新しい環境変数 `PUBLIC_AD_INQUIRY_URL`（https の URL）。**未設定なら従来どおり何も変わらない。**
- **問い合わせ先はロケールごとに分ける。** `PUBLIC_AD_INQUIRY_URL_JA` があれば JA ページはそちらを使い、
  無ければ `PUBLIC_AD_INQUIRY_URL` にフォールバックする。EN ページは常に `PUBLIC_AD_INQUIRY_URL` だけを見る
  （`_JA` しか無いときに英語話者へ日本語フォームを出さないため）。
- 出す条件は「**AdSense が無効（`PUBLIC_ADSENSE_CLIENT` 未設定）かつ `PUBLIC_AD_INQUIRY_URL` が https の URL**」のときだけ。
  AdSense が有効になったら枠は実広告が使うので、ハウス広告は自動的に消える。
- 枠ごとの扱い:

  | 枠 | ハウス広告 |
  |---|---|
  | leaderboard | 毎ページ出す |
  | sidebar | 詳細ページで出す |
  | infeed | **そのページの最初の 1 回だけ**。一覧 77 件で同じ文言が 12 回並ぶのを避ける |

- ハウス広告は実際の中身なので `SLOT_MIN_HEIGHT` の高さ確保を使わず、内容なりの高さにする
  （高さ確保は実広告の到着による層ずれを防ぐためのもので、ハウス広告には当てはまらない）。
- リンクは外部リンクなので `target="_blank"` と `rel="noopener noreferrer"`（AC-04-7 と同じ扱い）。
  Google フォームは**リンクするだけで埋め込まない**。ページ側で Google のスクリプトや Cookie を読み込まない。
- 404 ページには出さない（R-07 の `ads={false}` に従う）。
- ハウス広告を出す枠では dev の破線プレースホルダ（AC-07-3b）より優先し、dev でも実物が見える。
  出さない枠（`house={false}` の in-feed 2 回目以降）と未設定時は、従来どおり dev で破線のまま。
- 文言は `src/i18n/{en,ja}.ts` に両言語で持つ（AC-03-1 のキー一致が効く）。
- Privacy ページに、問い合わせフォームが Google フォームであり送信内容が Google に渡ることを両言語で書く
  （R-13 の解析文言と同じく、`PUBLIC_AD_INQUIRY_URL` が設定されているときだけ出す）。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-15-1 | `houseAd(env)` は AdSense 有効時に `null`、`PUBLIC_AD_INQUIRY_URL` 未設定・空・非 https のとき `null`、無効かつ https の URL のときだけその URL を返す | `ads.test.ts` |
| AC-15-2 | `AdSlot` はハウス広告設定時に `data-house-ad="<name>"` と、`target="_blank"` かつ `rel` に `noopener` を持つ問い合わせリンクを描画する。AdSense 有効時は `adsbygoogle` を出し `data-house-ad` を出さない | `components.test.ts` |
| AC-15-3 | `AdSlot` に `house={false}` を渡すと、設定済みでもハウス広告を描画しない。本番では空、dev の破線プレースホルダ（AC-07-3b）の挙動は変えない | `components.test.ts` |
| AC-15-4 | `ProjectGrid` に 13 件渡すと、ハウス広告設定時に `data-house-ad="infeed"` がちょうど 1 つだけ入る（in-feed 枠自体は 2 つある） | `components.test.ts` |
| AC-15-5 | `BaseLayout` に `ads={false}`（404）を渡すと、ハウス広告設定時でも `data-house-ad` を含まない | `components.test.ts` |
| AC-15-6 | env 未設定でビルドした `dist/` のどの HTML にも `data-house-ad` が無く、Privacy に広告問い合わせの記述が無い（既定で何も増えない） | `dist.test.ts` |
| AC-15-7 | `houseAd(env,'ja')` は `PUBLIC_AD_INQUIRY_URL_JA` を優先し、無ければ `PUBLIC_AD_INQUIRY_URL` を使う。`houseAd(env,'en')` は `_JA` を無視し、`PUBLIC_AD_INQUIRY_URL` だけを見る | `ads.test.ts` |
| AC-15-8 | `AdSlot` に `locale='ja'` を渡すと JA 用の URL を、`locale='en'` では EN 用の URL をリンク先にする | `components.test.ts` |

## R-16 一覧の並べ替え（2026-09-13 ユーザー指示「人気順や最新順でソートできるように」）

`/projects` のカード一覧を、検索 UI（R-05）と同じ列に置いた並べ替えで切り替える。
並べ替えは検索フォームの一部なので、検索 UI を持たない `/category/<slug>` は SSR の既定順のままにする
（`/projects` 側で category ファセットを使えば同じ絞り込みを並べ替え付きで行える。
サイト内のカテゴリリンクは AC-04-8 のとおり `/projects?category=` へ向けるので、利用者は既定でこちらに着く）。

| 値 | UI（EN / JA） | 並び |
|---|---|---|
| `featured`（既定） | Recommended / おすすめ順 | SSR と同じ `sortProjects` 順（featured 優先 → `addedAt` 降順 → id） |
| `stars` | Most stars / 人気順 | `stars` 降順。**`stars` を持たないエントリは最後**（0 として扱わない） |
| `newest` | Newest / 新着順 | `addedAt` 降順（このサイトに載った日） |

- `stars` と `newest` の同点は既定順（SSR の並び）で崩さない。安定ソートにする。
- 状態は `?sort=` に同期し、URL から復元する（R-05 の `q` `category` `dataset` `tag` と同じ扱い）。
  既定の `featured` のときは `sort=` を URL に付けない。
- **並べ替えはカード（`[data-id]`）どうしだけを入れ替える。** グリッド内のカード以外の子要素
  （in-feed の広告枠・ハウス広告）は DOM 上の位置を動かさない。R-07 の「要求済み広告を隠さない」に反しないため。
- 並べ替えの鍵はカードの `data-stars` / `data-added` 属性から読む。
  **`/search-index.json` のキーは AC-05-1 が固定しているので変更しない。**
- JS 無効時は SSR の既定順がそのまま読める（並べ替え UI は JS が有効なときだけ意味を持つ）。
- 検索・ファセットとの併用ができる（絞り込んだ結果の中で並べ替わる）。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-16-1 | `SORT_MODES` が `featured stars newest` をこの順で持ち、`isSortMode` が未知の値を弾く | `sort.test.ts` |
| AC-16-2 | `sortRows(rows,'stars')` は stars 降順で並べ、`stars` が無い行を最後に置く。`sortRows(rows,'newest')` は `addedAt` 降順。どちらも同点は入力順（＝SSR 順）を保つ。`'featured'` は入力順のまま返す | `sort.test.ts` |
| AC-16-3 | `ProjectCard` が `data-stars`（あれば）と `data-added` を描画する | `components.test.ts` |
| AC-16-4 | `SearchProjects` が `name="sort"` の select を 3 つの選択肢付きで描画する | `components.test.ts` |
| AC-16-5 | `/projects?sort=stars` を開くと 1 枚目が最大 stars のカードになり、select が `stars` を指す | `e2e/sort.spec.ts` |
| AC-16-6 | 並べ替えを選ぶと URL に `sort=` が付き、`おすすめ順` に戻すと `sort=` が消える | `e2e/sort.spec.ts` |
| AC-16-7 | グリッドにカード以外の要素を差し込んでから並べ替えても、その要素の子インデックスが変わらない（広告枠が動かない） | `e2e/sort.spec.ts` |
| AC-16-8 | 検索語で絞った状態で `sort=newest` にすると、表示中のカードだけが `addedAt` 降順になる | `e2e/sort.spec.ts` |

## R-17 グローバル UI/UX 刷新（2026-09-13）

- インディゴを基調とした科学図鑑のデザインに統一する。ライト／ダーク、EN／JA、既存の全ページ・検索・広告・出典を維持する。
- トップにロケール別 `/projects` へ `q` を GET 送信する検索フォームを置く。JS 無効でも送信できる。掲載件数・カテゴリ数・データセット数は掲載データから計算する。
- hero、カテゴリ、注目全件、新着6件という構成を維持し、投稿ページへの案内を追加する。既存の自作ハエ図解を使用する。
- 全ページ先頭に、フォーカス時に見えるローカライズした本文スキップリンクを置く。主要な操作部品は高さ44px以上、キーボードフォーカスを明示する。
- 検索・ファセット・並べ替えには常時見えるラベルを置く。ゼロ件時は条件を変更する案内と既存のクリア操作で復帰できる。
- 320 / 390 / 768 / 1440px の両言語でページが横にはみ出さない。動きを抑える設定を尊重する。新しい外部フォント・CSS依存は追加しない。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-17-1 | 両言語のトップ検索から doom を送信すると同じ言語の一覧に q=doom が渡り、結果が絞られる。JS無効でも遷移する | `e2e/redesign.spec.ts` |
| AC-17-2 | 最初の Tab でスキップリンクが表示され、Enter で本文にフォーカスする | `e2e/redesign.spec.ts` |
| AC-17-3 | 検索ラベルが表示され、ゼロ件からクリアで全件に戻る | `e2e/redesign.spec.ts` |
| AC-17-4 | 両言語、4幅でトップ・一覧・詳細・データセットが横にはみ出さない | `e2e/redesign.spec.ts` |

## R-18 解説ページ「ハエ脳とは何か」（2026-09-14 ユーザー指示）

`/what-is-a-fly-brain`（JA は `/ja/what-is-a-fly-brain`）に、この分野の前提を初めて来た人向けに説明する
静的ページを 1 枚置く。ヘッダーとフッターの両方からリンクする。

**概要から詳細へ段階的に読める用途別ガイドにする。**（2026-09-16 ユーザー指示）
短い概要、用途別の入口、仕組みの図、機能の詳細、限界・編集方針の順に、両ロケールで同じ構成にする。
旧版の本文全体の文字数上限は廃止する。長文の羅列を避け、概要カードと標準 HTML の `details` / `summary` で詳しさを選べるようにする。

- 「見る・調べる」「活動を計算する」「身体を動かす」「ゲームで試す」の用途から詳細セクションへ移動できる。
- 掲載済みの代表リポジトリ（FlyWire Codex、neuprint-python、Shiu モデル、flyvis、flybody、FlyGym、Fly Chess Lab）を一次ソースで再確認し、機能・入力と出力・必要環境・最初の操作・限界を両言語で説明する。
- 確認日と確認 URL を解説データに持ち、URL は該当エントリの `sourceRefs` にも残す。本文からは詳細ページ経由で出典とリポジトリに進む。
- 「学習しない」を全実装に一般化しない。固定配線のデモと学習を含む flyvis・flybody を区別する。FlyGym の旧版と現行版の機能を混同しない。
- 数字の大きさではなく、ユーザーができる操作と得られる結果を中心に説明する。
- 2026-09-16 追加指示：用途の概要カードに自作の SVG 図解（配線・発火・身体・チェス）を置く。各用途の詳細には「入力 → 処理 → 結果」の短い図解と、常時表示する番号付きの開始手順を 3 段階で置く。各手順に操作と確認する結果を示し、入口になる掲載プロジェクトへリンクする。ブラウザのみで始める用途と Python の準備が要る用途を明示する。
- 図は実データや実際の画面の再現ではなく、仕組みを伝える模式図として明示する。装飾色だけに意味を持たせず、テキストと SVG のアクセシブルな名前でも説明する。長い機能解説は折りたたんでも、始め方は隠さない。
- 構成の比較：脳→ゲーム、脳のみ、身体＋人工制御器、脳＋物理身体の閉ループ、脳→実機ロボットの 5 パターンを、脳・身体・接続方法の短い説明と矢印図で比較する。MuJoCo は身体側を担当し、脳との変換処理が必要であること、身体付きでも歩行パターンなどを別に用意する例（Fly.exe）があることを説明する。
- 学習の比較：「学習なし」「読み出し部分を学習」「身体の制御器を学習」を図で示し、どの部分が訓練対象かを文字でも明示する。全プロジェクトの学習方式をこの 3 種に限定する分類ではない。
- 掲載例では脳の出力をゲーム操作などへ変換する構成が目立つ、と傾向を述べる。手法別の全件集計は行っていない旨を併記し、割合・順位・全分野の多数派を断定しない。代表例と一次ソースの対応を解説データに保持し、本文のリンクは同言語の掲載詳細へ向ける。

従来の以下の要点も、上記構成の中で短く説明する。

1. **「測った部分」と「決めた部分」の区別。** 配線図は解剖であって生理ではない。この関係
   （測った配線図 ＋ 人が決めたダイナミクスのモデル ＝ 動く「ハエの脳」）を**インライン SVG の図 1 枚**で示す。
   代表的なデータセットへのリンクと、信号の強さ・発火条件・入出力の対応を人が設定する説明を添える。
2. **できること / できないこと。** 段落ではなく**左右 2 列の対比**にする。各項目は見出し 1 行と補足 1 行。
   できる側は回路の応答比較と動作・学習の実験。結果だけでは言えない側は、全モデルが自ら学習することと、生きたハエ全体を再現したこと。
3. **掲載の基準。** 編集方針（§0）への橋渡し。
4. **数値の注意。** 同じデータセットでも出典ごとに数字が食い違うこと。

誠実さの制約（§0 を本文にも適用する）:

- 本文で挙げる数値は `src/data/projects.json` の掲載済みエントリに書かれた値だけを使う。
  出典ごとに食い違う数値（MaleCNS のシナプス数など）は、単一の値として断定せず食い違い自体を書く。
- 本文で言及するプロジェクトは、**必ずそのエントリの詳細ページへリンクする**。外部サイトへ直接リンクしない。
- 本文は自分の言葉で書く。README・記事・投稿の引用をしない。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-18-1 | `explainer.*` の文言キーが en と ja で一致する | `i18n.test.ts` |
| AC-18-2 | ビルド後、`what-is-a-fly-brain/index.html` と `ja/what-is-a-fly-brain/index.html` が存在し、互いに hreflang を持つ | `dist.test.ts` |
| AC-18-3 | 本文中の `/projects/<id>` リンクが 1 件以上あり、その全てが実在するエントリ id を指す | `dist.test.ts` |
| AC-18-4 | 両ロケールのヘッダーとフッターに解説ページへのリンクがある | `dist.test.ts` |
| AC-18-5 | 本文に外部サイトへの `href="http` リンクが無い | `dist.test.ts` |
| AC-18-6 | 両言語、4幅で解説ページが横にはみ出さない | `e2e/redesign.spec.ts` |
| AC-18-7 | 本文に仕組みの図（`<svg>`）、能力と限界の対比（`.compare`）、用途の概要（`data-guide-overview`）がある | `dist.test.ts` |
| AC-18-8 | 用途別の入口が本文中の実在する詳細セクションを指し、代表 7 リポジトリの機能・入出力・環境・最初の操作・限界を両言語で持つ。確認 URL は該当 `sourceRefs` に存在する | `explainer.test.ts` / `dist.test.ts` |
| AC-18-9 | JS 無効でも詳細をキーボードで開閉でき、同じ言語のプロジェクト詳細へ進める | `e2e/explainer.spec.ts` |
| AC-18-10 | 両言語で用途別の図 4 種にアクセシブルな名前があり、概要カードと用途ごとの模式図・入出力が描画される | `guide-visual.test.ts` / `dist.test.ts` |
| AC-18-11 | 各用途に、準備条件、操作と確認結果を持つ常時表示の 3 ステップ、実在する同言語のプロジェクトへの開始リンクがある。JS 無効のブラウザでも用途から手順へ進める | `explainer.test.ts` / `dist.test.ts` / `e2e/explainer.spec.ts` |
| AC-18-12 | 両言語に構成 5 種と学習の例 3 種を描画し、閉ループの感覚フィードバックと訓練対象を表示する。代表例の出典が sourceRefs に存在し、本文に集計範囲の注記がある | `guide-patterns.test.ts` / `dist.test.ts` |
| AC-18-13 | 両言語の幅 639 / 640 / 700 / 760 / 768px で構成・学習の比較リンクから移動した際、補助ラベルと見出しが固定ヘッダーに隠れない | `e2e/explainer.spec.ts` |

## R-19 掲載件数の常時表示（2026-09-14 ユーザー指示「現在登録されているプロジェクト数もどこかに」）

トップの統計（R-17）に加えて、**全ページのフッター**に現在の掲載プロジェクト数を出す。
どのページに着地しても規模が分かるようにする。

- 値は `projects` コレクションの件数から求める。**数値をハードコードしない。**
- 両ロケールに文言を持つ。JA は「掲載プロジェクト 92 件」、EN は "92 projects listed" の形。
- 件数はプロジェクト一覧へのリンクにする。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-19-1 | ビルド後、全 HTML のフッターに掲載件数が出ており、その数が `projects.json` の件数と一致する | `dist.test.ts` |
| AC-19-2 | `footer.count` の文言キーが en と ja の双方にある | `i18n.test.ts`（AC-03-1） |
| AC-19-3 | フッターの件数がロケール別の `/projects` へリンクする | `dist.test.ts` |

## R-20 トップから一覧への導線（2026-09-16 ユーザー指示「トップページから一覧ページへの導線が悪い」）

トップ（R-17 の構成は維持）から `/projects` へ、スクロール位置を問わず 1 クリックで行けるようにする。
「見る」以外に「件数を見せて誘う」ことを兼ねるので、件数は R-19 と同じく掲載データから求め、ハードコードしない。

| 位置 | 導線 |
|---|---|
| hero | 検索フォームの下に、ボタン見た目（`.btn`）の「すべての {n} 件を見る」。データセットへのリンクは横に残す |
| 統計 3 枠 | それぞれリンクにする。掲載プロジェクト → `/projects`、探索カテゴリ → 同ページのカテゴリ見出し（`#h-categories`）、脳の配線図データ → `/datasets` |
| カテゴリ格子 | 見出しの右に「すべてのプロジェクトを見る →」。格子の各枠は `/projects?category=<slug>`（AC-04-8） |
| 注目・新着 | 両セクションの見出し右に「すべてのプロジェクトを見る →」。新着 6 件の直後にボタン見た目の「すべての {n} 件を見る」 |

- 件数入りの導線には `data-project-count="<n>"` を付ける（R-19 のフッターと同じ属性。テストは位置で区別する）。
- 文言は `home.viewAll`（既存）と `home.viewAllCount`（`{n}` 置換）の 2 キー。両ロケールに持つ。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-20-1 | ビルド後、両ロケールのトップの hero に `class="btn ..."` かつ `data-project-count` を持つ `/projects` へのリンクがあり、件数が `projects.json` の件数と一致する | `dist.test.ts` |
| AC-20-2 | 両ロケールのトップの統計 3 枠が、順に `/projects`・`#h-categories`・`/datasets` へのリンクである | `dist.test.ts` |
| AC-20-3 | 両ロケールのトップで、カテゴリ・注目・新着の各セクション（`aria-labelledby` の section）に `/projects` へのリンクが 1 つ以上あり、新着セクションにはボタン見た目の件数入りリンクがある | `dist.test.ts` |
| AC-20-4 | ブラウザで両ロケールのトップの hero のボタンを押すと `/projects` に着き、検索 UI が ready になってカードが全件表示される | `e2e/redesign.spec.ts` |

## 非スコープ（初期公開では作らない）

サムネイル画像、アクセス解析、OG 画像の自動生成、投稿フォームのバックエンド、ユーザー登録、コメント。

## R-21 スクロール連動の3Dハエ（2026-09-17 ユーザー指示）

- 両言語のトップのヒーローに、自作の模式的な3Dショウジョウバエを表示する。赤い複眼、頭・胸・腹、2枚の翅、6本の脚を持ち、実測モデルではない旨を表示する。
- ヒーローをスクロールすると姿勢・位置・翅の開きが連動し、戻すと同じ姿勢に戻る。自動で動き続けず、表示範囲外では描画を止める。
- reduced-motion では静止。JS無効・WebGL非対応・読み込み失敗時は既存SVGを残す。本文・検索操作を妨げず、モバイルでも横にはみ出さない。
- 3Dコードはトップだけで遅延ロードし、描画解像度を制限する。R-12 のSVGはフォールバックとして維持する。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-21-1 | 両言語で3D領域、模式図の注記、SVGフォールバックを描画する | `fly-scroll.test.ts` |
| AC-21-2 | スクロールで3Dの描画が変わり、戻すと復元する | `e2e/fly-scroll.spec.ts` |
| AC-21-3 | reduced-motionでは姿勢が静止し、JS無効・WebGL不可でもSVGと検索が使える | `e2e/fly-scroll.spec.ts` |
| AC-21-4 | モバイル幅でも3Dが表示され横にはみ出さない | `e2e/fly-scroll.spec.ts` |
| AC-21-5 | 画面内にハエがあるときは最初のスクロールから姿勢が変わる。モバイルでヒーロー上端が画面上端に達するまで待たず、戻すと初期姿勢を復元する | `e2e/fly-scroll.spec.ts` |

## R-22 日次の自動収集（2026-09-21 ユーザー指示「毎日最新情報を自動で取得して更新」「できるだけコードで実行」）

毎日 1 回、前回追加分より後に公開された事例を集めて `projects.json` に足す。
**判断（一次ソースを読んで載せるか決め、説明文を書く）以外はスクリプトに寄せる。**
クラウド上の隔離セッションから実行するため、`gh` CLI やローカルの環境変数に依存しない。

### `scripts/collect-candidates.mjs`（収集）

- GitHub の検索 API だけを使う。`created:>=<since>` を付けた多言語の検索語（英・中・韓・日）と `topic:` の掃引に加え、
  人気の取りこぼしを拾うため `sort=stars` の掃引も回す。`GITHUB_TOKEN` があれば使い、無くても動く。
- **1 件ごとの `repos/{owner}/{repo}` は呼ばない。** 必要な項目（star・言語・ライセンス・作成日・homepage・fork か）は検索結果に含まれるため、
  認証なしの core 60 回/時に収まる。README は `raw.githubusercontent.com` から取るので API 回数を消費しない。
- 既に載っているものは `url` と `repoUrl` の集合（小文字・末尾スラッシュ除去）で除外する。`id` では突き合わせない。
  fork と、同一リポジトリの重複も落とす。
- 出力は候補の JSON と README のローカル複製だけ。`projects.json` は書き換えない。

### `scripts/add-entries.mjs`（追加）

- 新規エントリの JSON を受け取り、`projects.json` に追記する。2 スペース整形・末尾改行で書き戻し、既存の並びと内容は変えない。
- 追記前に、`id` の重複・`url` / `repoUrl` の重複・必須キーの欠落・説明文の文字数（EN 60〜600 / JA 40〜600）・`addedAt` の形式を検査し、
  1 件でも問題があれば何も書かない。スキーマ全体の検査は `npm run check`（AC-01-6）が担う。

### 反映

- 収集 → 一次ソース確認 → 追加 → `refresh-stars` → `npm run check` → `npm run build` → `npm run test:dist` の順で、
  すべて green のときだけ `master` に push する。1 件も足せなかった日は何もコミットしない。
  E2E はブラウザが用意できる環境でだけ回す（クラウド実行では必須ゲートにしない）。
- `GITHUB_TOKEN` が無い環境では `refresh-stars` は全件スキップになるため実行しない（データは変えない）。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-22-1 | `buildSearchUrls(since)` が全ての検索語と `topic:` を含み、各 URL に `created:>=<since>` が入り、`sort=stars` の掃引も含む | `collect.test.ts` |
| AC-22-2 | `selectCandidates` が fork・既存の `url` / `repoUrl`・同一リポジトリの重複を落とし、star の多い順に返す | `collect.test.ts` |
| AC-22-3 | `collect` が検索 API 以外のエンドポイントを呼ばない（1 件ごとの `repos/` を叩かない） | `collect.test.ts` |
| AC-22-4 | `validateEntries` が id 重複・URL 重複・必須キー欠落・説明文の文字数超過・`addedAt` の形式違反を検出する | `collect.test.ts` |
| AC-22-5 | `appendEntries` が既存の並びと内容を変えずに末尾へ足す | `collect.test.ts` |

### 検索 API が閉じている環境（2026-09-22 追記）

クラウドのセッションは GitHub アクセスが対象リポジトリだけにスコープされ、`api.github.com/search/repositories` は
トークンの有無にかかわらず 403 を返す（`raw.githubusercontent.com` と自リポジトリの `repos/` は通る）。
そのため収集の**問い合わせ経路だけ**を差し替えられるようにする。クエリの組み立て・重複除外・順位付けはスクリプトのまま。

- `--print-queries`：検索文字列を 1 行 1 JSON で出す。実行環境が認めた検索ツールにそのまま渡す
- `--from-json <file>`：その検索結果（生の items、配列でも `{items:[...]}` の配列でも可）から候補を作る
- 既定の出力先はリポジトリ外（OS の一時ディレクトリ）。作業ファイルをコミットしない

この環境では `refresh-stars` も他リポジトリの `repos/` が 403 になるため実行しない。
新規エントリの `stars` は検索結果の値をそのまま記録し、`starsUpdatedAt` を同日にする。

| AC | Given / When / Then | テスト |
|---|---|---|
| AC-22-6 | `searchQueries(since)` が全検索語・`topic:`・star 掃引を素の検索文字列として返し、`buildSearchUrls` がそれと同数の URL を作る | `collect.test.ts` |
| AC-22-7 | `candidatesFromItems` が、同じ items に対して検索 API 経由と同じ候補集合を返す | `collect.test.ts` |

## R-24 報酬からエサを食べるタイミングを学ぶ（2026-09-22）

R-23のタイピングを主画面では置き換える。エサの位置（12段階）を人工的な視覚刺激に符号化し、固定MaleCNSモデルの下流発火頻度から「待つ／食べる」を選ぶ。正解行動を観察へ渡さない。食べられる範囲で成功+1、空振り-0.15、通過-0.2を返す環境で、外付け線形Q読み出しを探索付きTD更新で学習する。脳の結合は固定。各観察で神経状態をリセットする簡易実験と明記する。

- 学習用の神経活動を実モデルから生成してキャッシュし、高速な反復学習に用いる。評価は別の神経乱数シードと別のエサ配置・速度シードで行い、重み更新を行わない。初期と学習後に同じ評価条件を用いる。学習曲線・試行数・実測成功率を表示し、保存する。
- 学習前／学習後／手動（Spaceで食べる）／停止／再学習を提供する。実プレイは毎回神経モデルを動かす。20個のエサで終了。数値状態を観察する方式でOCRは使わない。
- 既存3Dに実測神経活動を接続。運動細胞の型と左右の注釈から対応を確認できた部位だけ、課題外の活動を別表示する。筋骨格計算や生物の運動予測ではなく発火に連動する模式的な動きと明記。発火が無い・注釈が無い場合は動きを捏造しない。課題との因果的な無関係さは主張しない。

| AC | 条件 | 検証 |
|---|---|---|
| AC-24-1 | 到達前の食べるは罰、範囲内は報酬、通過は失敗、規定数で終了する | test_learning.py |
| AC-24-2 | Q更新は選んだ行動のみ、評価は更新なし、無活動では待つ | test_learning.py |
| AC-24-3 | 部位群は実注釈から選択し、0発火は0活動、刺激群は運動群から除く | test_learning.py |
| AC-24-4 | 実配線の学習・独立評価・曲線・モデルを保存し、評価改善の有無を正直に表示する | rl-report.json / 実行検証 |
| AC-24-5 | 開始・停止・手動・実活動と3D連動を確認する | ローカルブラウザー検証 |

### R-24 追加：ゲーム演出（2026-09-22）

- ゲーム表示に滑らかなエサ移動、成功時の吸い込み・粒子・報酬ポップ、空振り時の短い反応、開始・終了の演出を追加する。背景・レーン・進行状況も描画する。
- 演出はゲーム状態の差分に基づき、同じ状態のポーリングでは再発火しない。開始時に古い演出を破棄し、終了画面では新しいエサを表示しない。学習・報酬・神経活動を変更しない。
- reduced-motionでは粒子・揺れ・補間を省略して文字と色で結果を示す。ゲーム内の動きは演出である旨を明記する。
- AC-24-6：状態差分で成功／空振り／通過を検出し、重複とリセット時の誤検出を防ぐ（effects.test.mjs）。実ブラウザーで通常・終了の表示を確認する。

## R-25 Blender製エンドスケルトンの独立制作（2026-09-26）

- Blenderでターミネーターを題材にした金属製人型骨格を制作。赤い発光眼、頭蓋骨、胸郭、関節、ピストン状の四肢、指を持つ。
- 編集可能なモデルとキーフレーム付き関節コントロールを.blendに保存。その場の歩行・頭の旋回・腕の動きを6秒の映像で確認する。
- スクリプトはexperiments/terminator/、生成物は.local/terminator/。既存Webサイトには組み込まない。
- AC-25-1：左右の眼、頭、四肢コントロール、カメラの存在を確認（experiments/terminator/verify_scene.py）。
- AC-25-2：脚・腕・頭が動き、足が床下へ沈まない（同上）。
- AC-25-3：代表フレームを目視確認し、6秒動画と編集用ファイルを保存（レンダー確認）。

### R-25 追加：写実性の改善

- 頭部を眼窩が凹んだ一体型金属頭蓋と頬・顎の輪郭へ改造する。眼は赤い小径レンズとし、発光で形が失われないようにする。
- 四肢と胸部にボルト、シール、配線、機械的な継手を追加。金属には微細な研磨痕、粗さの変化、控えめな使用感を付ける。
- 彩色照明を抑えたスタジオ照明とCyclesによる静止画、改良した6秒動画を出力する。初版は残し、改良版を別の.blendへ保存。
- AC-25-4：改良版を再読込し、初版同様の関節動作に加えて頭蓋の実形状、粗さ・微細凹凸の接続、追加部品の親子関係を検証する（verify_realistic.py）。静止画と動画の代表フレームを目視確認。

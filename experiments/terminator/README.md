# T-800 / Endoskeleton motion study

Blenderで作成したオリジナルの手続き生成ファンアート。外部モデル・テクスチャ不使用。

## 成果物

- ../../.local/terminator/terminator.blend : 編集可能なモデル、照明、カメラ、144フレームの動作
- ../../.local/terminator/terminator-motion.mp4 : 800×1000、24fps、6秒
- ../../.local/terminator/preview.png : 開始ポーズのレンダー

## 操作

Blenderで.blendを開き、Spaceで再生・停止。テンキー0でカメラ視点。
1〜96フレームはその場歩行、97〜144フレームは頭の旋回と右腕を上げる動作。
Outlinerの末尾が_CTRLのオブジェクトが関節コントロール。メッシュは親子関係で追従。
これは機械関節用の階層リグで、Armatureのスキニングや物理シミュレーションは使用しない。
編集時にコントロールを表示するにはViewport Overlaysを有効にする。

## 再生成・検証

```powershell
& '.local/tools/blender-4.5.3-windows-x64/blender.exe' --background --factory-startup --python-exit-code 1 --python experiments/terminator/build_scene.py -- --still --animate
& '.local/tools/blender-4.5.3-windows-x64/blender.exe' --background --factory-startup --python-exit-code 1 --python experiments/terminator/verify_scene.py
```

Blender 4.5.3 LTS / EEVEE。背景・台座・発光眼・金属マテリアルを含む。
Webサイトへの統合・GitHub Pagesへの公開は行っていない。

## 写実性を改善した版

- `.local/terminator/terminator-realistic.blend`：改良版。Cycles / OptiX、64 samples。
- `.local/terminator/realistic-preview.png`：全身、960×1200。
- `.local/terminator/realistic-detail.png`：頭部と胸部の寄り。
- `.local/terminator/terminator-realistic-motion.mp4`：Cyclesで再描画した動作、800×1000、24fps、6秒。

眼窩を実際に切り抜いた頭蓋、角張った眉、閉じた歯列、小径赤色レンズ、顎の継手を追加。
ボルト、ピストンのシール、ホースの口金、手の腱を追加し、微細な研磨痕をシェーダーで表現。
照明をほぼ白色のスタジオ照明に変更。背景は継ぎ目のない曲面。
初版の `terminator.blend` は残している。

```powershell
& '.local/tools/blender-4.5.3-windows-x64/blender.exe' --background --factory-startup --python-exit-code 1 --python experiments/terminator/refine_scene.py -- --still --closeup --animate
& '.local/tools/blender-4.5.3-windows-x64/blender.exe' --background --factory-startup --python-exit-code 1 --python experiments/terminator/verify_realistic.py
```

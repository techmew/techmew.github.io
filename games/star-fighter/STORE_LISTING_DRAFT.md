# STAR FIGHTER — Store listing draft / 販売ページ下書き
Status: 300 JPY paid trial draft. Known limitations and bug reporting must be disclosed; no storefront account changes.
Target: itch.io and BOOTH; Windows x64 download (unsigned candidate until signing/release verification). No Steam.
Trial price: ¥300 (owner approved). Foreign-currency price not yet set.

## English listing
**STAR FIGHTER — Paid Trial / Arcade Space Shooter**

This is an in-development paid trial, not the final release. Some bugs or balance issues may remain. Please report issues with the version, mode, stage, device and steps to reproduce via the seller's support channel. No guarantee of future updates is made.

Fight through eight sectors of hostile space in a side-scrolling arcade shooter. Dodge enemy fire, collect upgrade capsules, build your ship, and challenge 17 boss encounters. Choose your route and rewards without stopping the action. Every sortie is a chance to discover a stronger build.

- Eight sectors, 17 boss encounters, three difficulty settings. Each boss has 10 assigned attack variations across signature moves, choreography and status tactics.
- Six upgrade systems, passive bonuses and route choices.
- 300 collectible trophies and four medals.
- Gamepad, touch (mobile browser) and keyboard controls; automatic fire. Controller compatibility depends on the device, OS and browser.
- English and Japanese UI.
- Bonus modes: 17-boss Boss Mode with ordered/random sequences and checkpoint resume and three-minute fixed-seed Score Attack with separate records.
- Offline play on Windows; mobile browser edition requires internet access. Portable JSON save export/import.

Controls: WASD or arrow keys to move; Z to upgrade; Space for NOVA; P to pause. Standard controller: left stick/D-pad, A upgrade, B NOVA, START pause/resume.
Windows x64: extract the entire ZIP and run STAR-FIGHTER.exe. Keep the save folder when updating. No separate Node.js installation required.
Minimum Windows version, hardware, disk size and tested controllers: fill only after actual packaged-device verification. Do not claim untested hardware compatibility or performance.

## 日本語
**STAR FIGHTER — 横スクロール宇宙シューティング 有料トライアル版（300円）**

本商品は開発中の有料トライアル版です。不具合や難易度の調整不足が残る場合があります。不具合は販売者へのお問い合わせから、バージョン・機種・発生場面・再現手順を添えてご報告ください。正式版ではありません。

敵弾をかわし、カプセルで機体を強化しながら全8ステージを攻略。17体のボス（各10種の攻撃割当・15系統の状態異常）、進路・報酬選択、3段階の難易度に挑戦できます。
自動射撃で移動と強化に集中。300種類のトロフィー、4種類の記章、全17体ボスモード（順番・ランダム・途中再開）、180秒スコアアタックを収録予定。日本語・英語の切替、ゲームパッド・キーボード・タッチ操作（スマホ版）に対応。Windows版はオフラインプレイ可能。スマホ版はインターネット接続が必要。JSONセーブ移行に対応。ゲームパッドの接続・動作は端末・OS・ブラウザに依存し、全機種の動作は保証しません。

操作：WASD／矢印キーで移動、Zで強化、Spaceでノヴァ、Pで一時停止。ゲームパッドは左スティック／十字キー、A強化、Bノヴァ、START一時停止。
ZIPをすべて展開しSTAR-FIGHTER.exeを起動してください。必要OS・容量・推奨環境・対応コントローラーは実機確認後に確定。

## Asset and publication checklist
- [ ] Actual gameplay screenshots: title, combat, stage 2 boss, stage 8 boss, Boss Rush, Score Attack. Use captured game frames only.
- [ ] Actual gameplay trailer (30–60 s): title, gameplay, upgrade, boss, bonus modes, end card. Use original audio and captured frames.
- [ ] Windows candidate ZIP, checksum, actual extracted size, version, security and license review.
- [ ] Clean Windows consumer device offline launch, save restart and transfer, controller, audio, fullscreen, all 8 sectors and 17 boss encounters.
- [ ] English/Japanese UI overflow checks, balance and physical input checks.
- [ ] Owner supplies support contact and approves price, refund terms, sales scope, publishing and platform account/tax requirements.

The paid trial is not a final release. Publish only a tested package with accurate limitations and a working support channel.

2026-12-05: 300円セット販売に向けて mobile-sale/ にNode.js 22の購入者専用サーバー・暗号学的署名付き個別コード発行CLI・コード無効化・認証済みゲーム配信・HTTP統合試験を追加。BOOTH/itch.io購入を販売者が確認後、個別コードを送付する手動方式。自動購入照合なし。CI 47509796623 初期統合試験PASS。専用HTTPSホストと実機Android/iOS確認は未完。Supabase既存プロジェクトは別用途かつ停止中のため未変更。Render接続・公開先確定・販売者サポート設定が必要。無料公開版・他サイト・開発タスクは変更していない。現行の公開履歴は回収不可、将来の販売版資産は非公開で管理すること。

## Mobile bundle publication gate
Do not advertise mobile access as available before the HTTPS buyer service passes physical Android/iOS testing. Once verified, disclose manual access-code delivery timing, supported browsers, separate save origins and the actual shop support channel. Windows ZIP is delivered via the store. The buyer code is issued privately after order verification, not included as a shared code in the ZIP.

## 2026-12-06 JST — automatic mobile delivery (supersedes previous manual fulfillment plan)
BOOTH 300円の同一有料商品にWindows ZIPと販売者専用ページからダウンロードした STAR-FIGHTER-MOBILE.html を登録（TXTは予備）。購入後BOOTHが自動配布し、購入者はファイルのリンクを開くかコードを入力して開始。購入ごとの販売者対応不要。個別認証発行ではなく共有コード方式、再配布防止は保証不可。個別発行は予備手段。購入者ファイルは非公開、GitHubや商品公開説明欄にコードを掲載しない。Render修正コード・QA commit 0447b0a2b53244c485c40962708260a12787e641、ビルド内HTTP試験2/2 PASS。実機スマホとBOOTHの実購入試験、商品公開、ライセンス確認は未完。海外販売についても決済後のファイル配布方式を利用できるが、itch.io公式購入照合は未実装。既存公開版は変更しない。

2026-12-06 JST: 購入者HTMLにゲームパッド対応・標準操作表・タッチ操作・キーボード・機種別動作保証なしの案内を追加。購入者本人によるHTML取得とゲーム起動は確認報告あり。実機コントローラーの全機種検証は未完。

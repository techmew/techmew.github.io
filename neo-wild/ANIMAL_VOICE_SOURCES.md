# 動物鳴き声音源 / 監査（2026-12-04）
対象: 66種・ボス形態（game.js / fauna.js の実登録から抽出）。未知IDの汎用声は廃止。コイ・ウサギは鳴き声なし。
猫・野良猫はCC0実録（下記2026-12-04追記）。その他の外部音源はCC0生成効果音（https://sfxmint.com/license）。異種サンプルの流用を廃止。外部取得失敗時は種別のローカルPCM合成、または無音。ボスの同種形態のみ共有。
参考: https://nationalzoo.si.edu/animals/cheetah （chirp）、https://animals.sandiegozoo.org/animals/shoebill （bill clattering）、https://www.clevelandzoosociety.org/z/2022/03/04/ask-the-expert-how-do-gorillas-communicate （grunt/grumble）。
ワニ・ヘビ追加音源の掲載確認: https://sfxmint.com/sounds/crocodile-01 / https://sfxmint.com/sounds/snake-hiss （実MP3再生は未確認）。
## 割当台帳
| ID | 解決先 | サンプルまたは合成 | 環境鳴き |
|---|---|---|---|
|fox|fox|fox-01 / yelp|可|
|cat|cat|同梱CC0実録 / meow|可|
|wolf|wolf|同梱実録 / howl（PD）|可|
|crow|crow|同梱実録 / caw（CC0）|可|
|pigeon|pigeon|同梱実録 / Columba livia（CC BY-SA 2.5）|可|
|tiger|tiger|short-tiger-roar-01 / roar|なし|
|cheetah|cheetah|合成 / chirp|可|
|hyena|hyena|hyena-laugh-10 / chatter|可|
|dog|dog|同梱実録 / bark（CC BY-SA 3.0）|可|
|deer|deer|deer-call-01 / whistle|可|
|boar|boar|boar-grunt-02 / grunt|可|
|tanuki|tanuki|合成 / yelp|なし|
|badger|badger|合成 / growl|なし|
|blackBear|blackBear|bear-growl-01 / growl|なし|
|serow|serow|合成 / bleat|なし|
|giraffe|giraffe|合成 / snuffle|なし|
|zebra|zebra|zebra-02 / bray|可|
|wildDog|wildDog|合成 / chirp|可|
|armadillo|armadillo|合成 / snuffle|なし|
|hedgehog|hedgehog|hedgehog-07 / snuffle|なし|
|manul|manul|合成 / growl|なし|
|tibetanFox|tibetanFox|合成 / yelp|なし|
|otter|otter|合成 / chirp|可|
|carp|carp|合成 / silent|なし|
|hippo|hippo|hippo-04 / grunt|なし|
|shoebill|shoebill|合成 / clatter|なし|
|macaque|macaque|monkey-chatter-01 / chatter|可|
|gorilla|gorilla|合成 / grunt|なし|
|crocodile|crocodile|crocodile-01 / growl|なし|
|lion|lion|lion-roar-02 / roar|なし|
|elephant|elephant|elephant-trumpet-01 / trumpet|なし|
|penguin|penguin|合成 / bray|可|
|rhino|rhino|合成 / snuffle|なし|
|giantTreeFrog|giantTreeFrog|合成 / croak|可|
|pacmanFrog|pacmanFrog|合成 / croak|なし|
|rat|rat|合成 / chirp|なし|
|rabbit|rabbit|合成 / silent|なし|
|alpha|wolf|同梱実録 / howl（PD）|可|
|giantSnake|snake|snake-hiss-03 / hiss|なし|
|oldBear|blackBear|bear-growl-01 / growl|なし|
|giantBoar|boar|boar-grunt-02 / grunt|可|
|blackPanther|blackPanther|合成 / roar|なし|
|oneEyedWolf|wolf|同梱実録 / howl（PD）|可|
|whiteTiger|tiger|short-tiger-roar-01 / roar|なし|
|giantHyena|hyena|hyena-laugh-10 / chatter|可|
|giantLion|lion|lion-roar-02 / roar|なし|
|giantMoose|giantMoose|合成 / grunt|なし|
|giantBuffalo|giantBuffalo|合成 / grunt|なし|
|giantCrocodile|crocodile|crocodile-01 / growl|なし|
|giantHippo|hippo|hippo-04 / grunt|なし|
|giantAnaconda|giantAnaconda|合成 / hiss|なし|
|giantLizard|giantLizard|合成 / hiss|なし|
|giantGorilla|gorilla|合成 / grunt|なし|
|giantElephant|elephant|elephant-trumpet-01 / trumpet|なし|
|albinoWolf|wolf|同梱実録 / howl（PD）|可|
|giantEagle|giantEagle|合成 / whistle|なし|
|mountainGoat|mountainGoat|合成 / bleat|可|
|chimpanzee|chimpanzee|合成 / chatter|可|
|strayCat|cat|同梱CC0実録 / meow|可|
|snake|snake|snake-hiss-03 / hiss|なし|
|venomSnake|venomSnake|合成 / hiss|なし|
|raccoonDog|tanuki|合成 / yelp|なし|
|wildFox|fox|fox-01 / yelp|可|
|weasel|weasel|合成 / chatter|なし|
|frog|frog|同梱実録 / Rana temporaria (CC BY 4.0)|可|
|worldEnd|worldEnd|合成 / roar|なし|

## 再生制御
- 通常攻撃はコンボ初段のみ。全声3.2秒以上の間隔、通常同種12秒、必殺7秒、環境同種32秒。環境試行24–44秒。環境声は遮蔽・屋内・戦闘・雷雨で抑制。声は同時1音。距離と種類で音量減衰。既存ミキサー設定維持。
- 構文、全登録ID解決、PCM有限値、模擬再生制限を確認。実機試聴、外部MP3実取得・音質、音量の聴感比較は未検証。

## 2026-12-04 操作・被弾フィードバック再調整
- 全66登録種の攻撃・被弾PCM／無音を確認。通常攻撃・飛びつき・必殺技・被弾に音声を接続。操作動物優先、被弾優先、通常2.1秒／被弾1.45秒／必殺3.8秒の種別間隔。環境鳴きは既存の24–44秒試行。敵は距離減衰・遮蔽・3.8秒全体制限。鳴き声は原則1音で優先音に短いフェード切替。
- 音声ミキサーはSFXバスの二重減衰を回避、既存音量設定を維持。サンプルの先頭無音を除き、ピーク正規化を制限。コイ・ウサギは引き続き無音。連続毒・出血・飢餓は声を反復しない。
- 実コードから抽出した模擬テスト: {"types":66,"checked":128,"plays":6,"preemptions":2,"peak":0.49435620139185754}。実機聴感・外部音源の内容は未確認。

## 2026-12-04 WR-07 猫の実録音源
- 原録音: freemaster2, [Meow of a Siamese cat - freemaster2.wav](https://commons.wikimedia.org/wiki/File:Meow_of_a_Siamese_cat_-_freemaster2.wav), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。加工済みの[cat.wav](https://github.com/CureJe/sedentary-reminder/blob/main/assets/audio/cat.wav)（[出典・ライセンス](https://github.com/CureJe/sedentary-reminder/blob/main/assets/audio/README.md)）を取得。元blob 05bc0ff5f1910944c50eaffe817df155315e62a1。モノラル16bit 22050Hz、約0.97秒。音源は変更せずbase64同梱。
- 猫・野良猫のみ外部MP3・合成声の使用を廃止。初回からローカルPCMを同期復号し、通常攻撃・回避反撃・骨投擲・被弾・必殺に使用。被弾は1.10倍速、必殺0.96倍速。語尾まで切らず再生。既存の間隔・同時発声制限・音量設定を維持。
- PCMヘッダ・波形・実コードの模擬再生を検証。耳での試聴・スマホ実機は未実施。全種実録化は未完了。

## 2026-12-04 WR-07 高音・実録追加
- 猫の同一実録を通常1.0/1.30/1.10/1.36倍速、被弾1.25/1.42/1.18倍速、必殺1.08/1.30倍速で順番に再生。高音は別個体の録音ではなく再生速度調整。
- 犬はローカルWAV同期復号、狼・カラスはローカル音源起動時先読み。これらは合成音へ戻さない。犬の実録、狼の遠吠え、カラス（ズキンガラス）の鳴き声。出典・商用利用条件は voices/LICENSES.md。
- その他の全登録音声の共通合成処理に非周期変動、息・倍音、粗い発声の変化を追加。外部生成音源と種別合成は残存。実機聴感・全動物実録化は未達。

## 2026-12-05 WR-07 実録の取得復旧
- 狼・カラスは既存の同種ローカルファイルを維持し、取得/復号失敗・無音データを検出。2秒から最大30秒の間隔で再試行し、復旧成功時に失敗状態を解除。外部生成音源の自動再試行なし。音源自体の追加・変更はなし。猫・犬の同期復号、猫の高音、コイ/ウサギの無音は維持。実聴感・実ブラウザは未検証。

## 2026-12-05 WR-07 カエルの実録追加
- 一般カエルID frogのみ、Rana temporariaのフィールド録音を同梱。アマガエル・ツノガエルには流用しない。出典・加工・ライセンスは voices/LICENSES.md。24kHz mono PCM 2.15秒、最大2.2秒の再生、既存の発声間隔・音量・同時発声制限を維持。波形検査と模擬テストを実施、聴感・実機未検証。

## 2026-12-07 WR-07 ステレオ音声解析
- 全チャンネルのピーク・有音区間を検査し、片側のみ有音の録音を誤って無音と判定する問題を解消。最大8ch・30秒・8〜192kHz、非有限PCM、長さ不一致、異常な再生速度を拒否。左右のピークに基づく音量補正・有音区間の統合、解析キャッシュを追加。既存5種の実録、猫の高音、無音種、発声間隔は維持。V8構文・新規ステレオ回帰・既存猫、犬、高音、ローカル復旧回帰合格。追加実録なし。実ブラウザ・実機聴感・冷間オフラインは未検証。

## 2026-12-07 WR-07 通信切断・音源読込復旧
- オフライン中の外部生成音源取得を抑止し、ローカル実録のキャッシュ取得は維持。一時的な外部取得失敗は次の発声要求時に15/30/60/120秒間隔で再試行し、404/410は再試行しない。対応ブラウザでは10秒の取得タイムアウトを設定。既存合成フォールバック、実録5種、猫高音、無音種、音量・発声間隔を維持。
- V8構文・新規通信回帰合格。新規実録なし、外部生成音源はオンライン時のみ利用可能。実機聴感、実通信、冷間オフライン未検証。次: 商用利用条件確認済みの追加実録を同梱。

## 2026-12-07 WR-07 種別合成声の時間波形改善
- カラス系、ハイエナ、サル類、カエル、シマウマ、ペンギン、唸り声・咆哮・低い鼻声の共通パルスを分離し、種別の発声輪郭と強弱を調整。合成専用乱数を分離して音声初回生成がBGMの乱数に影響しないよう修正。実録5種、猫の高音、無音種、音量・発声間隔・優先度、ネット復旧を維持。
- 全合成プロファイルの通常・被弾PCM、有限値、振幅、無音、再生成一致、種別包絡差、キャッシュ、新規回帰・既存ステレオ・通信回帰をV8で検証。実録追加なし。実機試聴・音響学的妥当性・実ブラウザは未確認。次: 商用利用可能な実録音源の追加。

## 2026-12-07 WR-07 ハトの実録追加
- カワラバト（Columba livia）の録音を voices/pigeon-rocka.mp3 に同梱。Maky053のCC BY-SA 2.5原録音を元にした既存の403–404秒切出し（pinecone-the-pigeonのv6_rocka.mp3、15,404 bytes、元blob 9a8078bef25a4be58650e8b321b9096bd1aa28e2）を無加工コピー。出典・加工履歴・ライセンスをvoices/LICENSES.mdに追記。ハトのみ外部生成音・合成代替を廃止し、既存ローカル再試行・再生間隔を適用。実録6種。猫の高音、無音種、既存音量は維持。
- V8構文、ハトの再生経路・未取得時無音・発声間隔、既存ステレオ・通信・合成PCM回帰を模擬検証。音源の実聴・MP3デコード・公開版・スマホ実機は未検証。原録音は混在環境音と圧縮ノイズがあり、聴感受入後に必要なら差し替える。次: 他種の実録追加。

## 2026-12-07 WR-07 発声間隔の統合
- 操作個体の攻撃・必殺・種別をまたぐ短時間の発声連打を抑止（共通0.85秒）。被弾は攻撃より優先し、個体切替をまたぐ被弾1.45秒の間隔を追加。既存の種別・行動別間隔、猫の高音、実録6種、コイ/ウサギの無音を維持。雷雨中の環境声も再生入口で拒否。既存死亡リセットで共通間隔も解除。
- V8構文、新規発声間隔回帰、既存ステレオ・合成PCM・通信復旧・ハト再生経路を模擬検証。新規実録なし（チンパンジー等の候補は個別素材の帰属未確定で見送り）。実機聴感、公開版は未検証。次: 出典の確定した実録追加と実機確認。

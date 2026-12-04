# 動物鳴き声音源 / 監査（2026-12-04）
対象: 66種・ボス形態（game.js / fauna.js の実登録から抽出）。未知IDの汎用声は廃止。コイ・ウサギは鳴き声なし。
音源は実録ではなくCC0生成効果音（https://sfxmint.com/license）。異種サンプルの流用を廃止。外部取得失敗時は種別のローカルPCM合成、または無音。ボスの同種形態のみ共有。
参考: https://nationalzoo.si.edu/animals/cheetah （chirp）、https://animals.sandiegozoo.org/animals/shoebill （bill clattering）、https://www.clevelandzoosociety.org/z/2022/03/04/ask-the-expert-how-do-gorillas-communicate （grunt/grumble）。
ワニ・ヘビ追加音源の掲載確認: https://sfxmint.com/sounds/crocodile-01 / https://sfxmint.com/sounds/snake-hiss （実MP3再生は未確認）。
## 割当台帳
| ID | 解決先 | サンプルまたは合成 | 環境鳴き |
|---|---|---|---|
|fox|fox|fox-01 / yelp|可|
|cat|cat|animal-cat-meow-34 / mew|可|
|wolf|wolf|wolf-growl-01 / howl|可|
|crow|crow|crow-caw-01 / caw|可|
|pigeon|pigeon|pigeon-coo-01 / coo|可|
|tiger|tiger|short-tiger-roar-01 / roar|なし|
|cheetah|cheetah|合成 / chirp|可|
|hyena|hyena|hyena-laugh-10 / chatter|可|
|dog|dog|animal-dog-bark-25 / bark|可|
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
|alpha|wolf|wolf-growl-01 / howl|可|
|giantSnake|snake|snake-hiss-03 / hiss|なし|
|oldBear|blackBear|bear-growl-01 / growl|なし|
|giantBoar|boar|boar-grunt-02 / grunt|可|
|blackPanther|blackPanther|合成 / roar|なし|
|oneEyedWolf|wolf|wolf-growl-01 / howl|可|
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
|albinoWolf|wolf|wolf-growl-01 / howl|可|
|giantEagle|giantEagle|合成 / whistle|なし|
|mountainGoat|mountainGoat|合成 / bleat|可|
|chimpanzee|chimpanzee|合成 / chatter|可|
|strayCat|cat|animal-cat-meow-34 / mew|可|
|snake|snake|snake-hiss-03 / hiss|なし|
|venomSnake|venomSnake|合成 / hiss|なし|
|raccoonDog|tanuki|合成 / yelp|なし|
|wildFox|fox|fox-01 / yelp|可|
|weasel|weasel|合成 / chatter|なし|
|frog|frog|合成 / croak|可|
|worldEnd|worldEnd|合成 / roar|なし|

## 再生制御
- 通常攻撃はコンボ初段のみ。全声3.2秒以上の間隔、通常同種12秒、必殺7秒、環境同種32秒。環境試行24–44秒。環境声は遮蔽・屋内・戦闘・雷雨で抑制。声は同時1音。距離と種類で音量減衰。既存ミキサー設定維持。
- 構文、全登録ID解決、PCM有限値、模擬再生制限を確認。実機試聴、外部MP3実取得・音質、音量の聴感比較は未検証。

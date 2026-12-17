# 2026-12-18 05:00 JST — 東部の番人を振り切ったら補給へ
- 体力が少ない状態で番人と距離を取り、近くの番人の視線を切って3秒間戦闘を離れた後は、ガラクタへ引き返す案内より、到達可能・補給可能な訪問済みの補給地点を優先する。伏兵や地形で危険な補給先は従来どおり除外。到着後に通常の○長押しで補給し、回復すれば交戦への案内に戻る。
- 戦闘中、近くに別の番人がいる場合、奪取のチャンス、撃破済みの回収や帰巣装備案内はそのまま。敵、装備、取得条件、物資、世界・セーブ内容への書き込みは変更なし。
- 日本語と英語の案内、複数の番人、遮蔽と到達条件、補給待ち、戦闘の継続、運搬・空腹、補給所への接近を実コードの検証で比較。Android実機と自然プレイは対象外。
- Chromium: normally entered as a new cat and used an isolated test save to seed the same eastern position, 40/100 HP, living guard and a previously visited supply post. The old HUD pointed back to the guard; the new route is navigable by normal gamepad movement and shows the long-press prompt at the post, even when a nearby cache has its own short-press action. The normal simulated gamepad long press restored HP 40→46 and saved the post's new year from 1 to 4; the guard stayed alive and cooldown cleared the recovery route. Deliberately seeded encounter, not a full playthrough or Android/FPS coverage. No controls or save format were changed.

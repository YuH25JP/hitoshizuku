# コーヒー抽出条件算出アプリ 仕様書（コア仕様）

## 1. 概要と目的
豆の種類、焙煎度、好みの味、抽出器具、杯数（仕上がり量）などの条件を入力し、最適な抽出レシピ（粉量、湯量、湯温、挽き目、注湯スケジュール）を算出するアプリケーションのドメインモデルおよびアルゴリズム仕様を定義する。UIやモバイル固有の実装詳細は別途 `MOBILE_SPEC.md` に定義する。

---

## 2. ドメイン指標とパラメータ定義

### 2.1 味・香りの評価指標（目標状態・出力ターゲット）
* **酸味（Acidity）**: 抽出初期に溶出する有機酸類に由来する明るさ・フルーティーさ。
* **甘味（Sweetness）**: 抽出中盤に溶出する糖類・メイラード反応生成物に由来するまろやかさ・丸み。
* **苦味・渋味（Bitterness / Astringency）**: 抽出終盤に溶出するカフェイン、クロロゲン酸ラクトン、高分子ポリフェノール等に由来するコク・キレ・ドライ感。
* **ボディ（Body / Mouthfeel）**: 液体の重さ・厚み・クリーンさ。主にTDSおよび濾過方式（ペーパー／金属／浸漬）に依存する。
* **アフターテイスト（Aftertaste）**: 飲み込んだ後の余韻の長さと質。
* **フレーバー（Flavor / Aroma）**: 品種・精製・焙煎で決まる香気特性（フローラル、ナッツ、チョコ、スパイス等）の引き出し度合い。

### 2.2 入力パラメータ（制約条件・ユーザー設定）
* **必須入力**
  * `brew_method`: 抽出器具（例: `v60`, `wave`, `french_press`, `aeropress`）
  * `servings` または `target_beverage_g`: 杯数または仕上がり液量 $m_{\text{bev,target}}$ [g]（$1\text{ mL} \approx 1\text{ g}$ として扱う）
  * `roast_level`: 焙煎度（例: `light`, `medium_light`, `medium`, `medium_dark`, `dark`）
  * `taste_balance`: 味のバランス指標 $b \in [-1.0, 1.0]$（`-1.0`: 酸味寄り, `0.0`: バランス, `+1.0`: 甘味・苦味寄り）
  * `strength_level`: 濃さ・ボディの指標（例: `1`: すっきり/薄め, `2`: 標準, `3`: 濃厚/濃いめ）
* **任意入力（未入力時はデフォルト値を適用）**
  * `process`: 精製方法（`washed`, `natural`, `honey` 等）
  * `days_since_roast`: 焙煎後経過日数（ガス抜け・蒸らし補正用）
  * `grinder_model`: ミル機種（クリック数・粒度変換用）
  * `water_hardness_type`: 水質区分（`soft`, `medium`, `hard`）

### 2.3 出力パラメータ（算出対象）
* `coffee_dose_g`: コーヒー粉量 $m_{\text{dry}}$ [g]
* `total_water_g`: 総投入湯量 $m_{\text{w,in}}$ [g]
* `water_temp_c`: 湯温 $T$ [℃]
* `grind_setting`: 挽き目（粒度目安 [μm]、粗さ区分、またはミルクリック数）
* `pouring_schedule`: 注湯スケジュール（ステップ番号、開始秒数、注湯秒数、投入量 [g]、累計湯量 [g]、役割メモ）
* `estimated_total_time_sec`: 目標抽出完了時間 [s]
* `target_ey` / `target_tds`: 設計上の目標収率（EY [%]）および目標濃度（TDS [%]）

---

## 3. 数理モデル：質量保存則とレシピ逆算

### 3.1 変数定義
* $m_{\text{dry}}$: 乾燥コーヒー粉質量 [g]
* $m_{\text{w,in}}$: 投入湯質量 [g]
* $k_{\text{abs}}$: 吸水係数 [g/g]（デフォルト目安: `2.0`、焙煎度・微粉量により約 `1.8`〜`2.2` で調整）
* $m_{\text{abs}} = k_{\text{abs}} \cdot m_{\text{dry}}$: 粉に保持される水分質量 [g]
* $Y$（小数 $y = Y / 100$）: 収率（Extraction Yield [%]）。$y = m_{\text{sol}} / m_{\text{dry}}$
* $C_{\text{tds}}$（小数 $c = C_{\text{tds}} / 100$）: 抽出液濃度（TDS [%]）。$c = m_{\text{sol}} / m_{\text{bev}}$
* $m_{\text{bev}}$: 仕上がり抽出液質量 [g]

### 3.2 質量バランスと逆算式
溶出した可溶性固形分質量を $m_{\text{sol}}$ とすると、質量保存より以下が成り立つ。

$$m_{\text{bev}} = m_{\text{w,in}} - k_{\text{abs}} \, m_{\text{dry}} + y \, m_{\text{dry}} = m_{\text{w,in}} - (k_{\text{abs}} - y)\,m_{\text{dry}}$$

また、$m_{\text{sol}} = y \, m_{\text{dry}} = c \, m_{\text{bev}}$ より、目標仕上がり液量 $m_{\text{bev,target}}$、目標収率 $y_{\text{target}}$、目標濃度 $c_{\text{target}}$ から以下の順で逆算する。

1. **必要粉量 $m_{\text{dry}}$**
   $$m_{\text{dry}} = \frac{c_{\text{target}}}{y_{\text{target}}} \cdot m_{\text{bev,target}}$$
   （実運用向けに `0.5g` または `0.1g` 単位へ丸める）

2. **必要投入湯量 $m_{\text{w,in}}$**
   $$m_{\text{w,in}} = m_{\text{bev,target}} + (k_{\text{abs}} - y_{\text{target}}) \cdot m_{\text{dry}}$$

### 3.3 収率（EY）の抽出ダイナミクスモデル（拡張・シミュレーション用）
湯温 $T$ [℃]、粒度 $d$ [μm]、液粉比 $R = m_{\text{w,in}} / m_{\text{dry}}$、抽出時間 $t$ [s] による収率変化をモデル化する場合は、飽和型（指数漸近）モデルを用いる。

$$y(d, T, t, R) = y_{\max} \left( 1 - \exp\left( -k_{\text{ext}} \cdot f_{\text{grind}}(d) \cdot f_{\text{temp}}(T) \cdot f_{\text{ratio}}(R) \cdot t \right) \right)$$

* $y_{\max}$: 焙煎度等に依存する抽出可能上限（目安: `0.26`〜`0.30`）
* $f_{\text{grind}}(d) = (d_0 / d)^{\alpha}$: 細かいほど比表面積が増え抽出速度が上昇（$\alpha > 0$）
* $f_{\text{temp}}(T)$: 温度上昇に伴う溶解・拡散速度の上昇項（アレニウス型または基準温度からの補正項）
* $f_{\text{ratio}}(R)$: 湯量比に伴う濃度勾配維持項

---

## 4. 4:6メソッドに基づく注湯スケジュール算出アルゴリズム

総投入湯量 $W_{\text{total}}$ [g] を**前半40%**（味バランス：酸味／甘味）と**後半60%**（濃度・ボディ）に分割してスケジュールを生成する。

### 4.1 湯量分割ルール
* $W_{\text{40}} = 0.4 \cdot W_{\text{total}}$
* $W_{\text{60}} = 0.6 \cdot W_{\text{total}}$

#### 前半40%（1投目・2投目）
* 入力 `balance` $b \in [-1.0, 1.0]$（`-1.0`: 酸味寄り、`0.0`: 標準、`+1.0`: 甘味寄り）
* シフト係数 $\Delta r = r_{\max} \cdot b$（例: $r_{\max} = 0.067$。$b=0$ のとき各 `20%`、$b=-1$ のとき1投目 `~13.3%`・2投目 `~26.7%`、$b=+1$ のとき1投目 `~26.7%`・2投目 `~13.3%`）
* 1投目（蒸らし）湯量:
  $$w_1 = \text{clamp}\big((0.20 + \Delta r) \cdot W_{\text{total}},\ 1.8 \cdot m_{\text{dry}},\ W_{\text{40}} - 10.0\big)$$
* 2投目湯量:
  $$w_2 = W_{\text{40}} - w_1$$

#### 後半60%（3投目以降）
* 濃度分割数 $N_{\text{60}} \in \{1, 2, 3\}$（`1`: 薄め/計3投、`2`: 標準/計4投、`3`: 濃いめ/計5投）
* 各投の湯量:
  $$w_i = \frac{W_{\text{60}}}{N_{\text{60}}} \quad (i = 3, \dots, 2 + N_{\text{60}})$$
* 整数 [g] に丸めた後、合計が $W_{\text{total}}$ と一致するよう最終投で差分を調整する。

### 4.2 タイムライン算出ルール
* 総投数: $N_{\text{total}} = 2 + N_{\text{60}}$
* 注湯間隔 $\Delta t$ [s]: 基準45秒とし、総湯量に応じて `35`〜`55` 秒の範囲でスケーリング
  $$\Delta t = \text{round}\left(\text{clamp}\left(45 \cdot \left(\frac{W_{\text{total}}}{300}\right)^{0.25},\ 35,\ 55\right)\right)$$
* 第 $i$ 投の開始時刻: $T_{\text{start}, i} = (i - 1) \cdot \Delta t$ [s]
* 第 $i$ 投の注湯時間目安: $t_{\text{pour}, i} = \max\big(3, \text{round}(w_i / v_{\text{pour}})\big)$ [s]（注湯速度 $v_{\text{pour}}$ の目安は約 `8.0`〜`10.0 g/s`）
* 目標抽出完了時刻: $T_{\text{end}} = N_{\text{total}} \cdot \Delta t$ [s]

### 4.3 実装リファレンス（Python）

```python
from dataclasses import dataclass

@dataclass
class PourStep:
    step: int
    start_sec: int
    pour_duration_sec: int
    add_water_g: int
    target_total_g: int
    role: str

def build_46_schedule(
    total_water_g: float,
    coffee_dose_g: float,
    balance: float = 0.0,
    strength_level: int = 2,
    pour_rate_gps: float = 9.0,
) -> dict:
    w_40 = total_water_g * 0.4
    w_60 = total_water_g * 0.6

    clamped_b = max(-1.0, min(1.0, balance))
    delta_ratio = 0.067 * clamped_b

    min_bloom = coffee_dose_g * 1.8
    max_bloom = max(min_bloom, w_40 - 10.0)
    w1 = max(min_bloom, min(max_bloom, total_water_g * (0.20 + delta_ratio)))
    w2 = w_40 - w1

    n_60 = max(1, min(3, strength_level))
    raw_pours = [w1, w2] + [w_60 / n_60] * n_60

    pours = [round(x) for x in raw_pours]
    pours[-1] += round(total_water_g) - sum(pours)

    interval = round(max(35.0, min(55.0, 45.0 * ((total_water_g / 300.0) ** 0.25))))

    steps: list[PourStep] = []
    cumulative_g = 0
    for idx, w in enumerate(pours, start=1):
        cumulative_g += w
        start_sec = (idx - 1) * interval
        pour_duration_sec = max(3, round(w / pour_rate_gps))
        if idx == 1:
            role = "bloom_and_flavor_base"
        elif idx == 2:
            role = "acidity_sweetness_balance"
        else:
            role = "strength_body_control"

        steps.append(
            PourStep(
                step=idx,
                start_sec=start_sec,
                pour_duration_sec=pour_duration_sec,
                add_water_g=w,
                target_total_g=cumulative_g,
                role=role,
            )
        )

    return {
        "total_water_g": sum(pours),
        "grind_profile": "coarse_to_medium_coarse",
        "estimated_total_time_sec": len(pours) * interval,
        "steps": steps,
    }
```

### 4.4 コーディングAI向け実装指針
1. **型安全性と純粋関数化**: 計算コア（粉量・湯量逆算、EY/TDS算出、4:6スケジュール生成）はUIやDB/タイマー状態から切り離した純粋関数・データ構造として実装すること。
2. **境界値テスト**: `total_water_g` の大小（例: 150g〜600g）、`balance` の端値（`-1.0`, `0.0`, `+1.0`）、`strength_level`（`1`, `2`, `3`）において、各ステップの湯量が負にならないこと、および `sum(add_water_g) == total_water_g` が常に成立することを単体テストで検証すること。
3. **抽出方式との連動**: 4:6メソッド選択時は、落ち切り前提のため通常ペーパードリップより粗めの挽き目プロファイルおよび焙煎度に応じた湯温補正を出力に反映させること。

## 5 For Future
将来的に以下の機能を取り入れることを念頭に、構造を考えること。
### 5.1 単位・ロケール切り替え
質量は g、温度は ℃ を基本としつつ、将来的な単位切り替え（oz / ℉）を想定すること。

### 5.2 抽出後フィードバック
「少し酸っぱい／苦い／薄い」といった感想から、次回レシピの湯温・挽き目・4:6配分を補正する機能を追加したい。

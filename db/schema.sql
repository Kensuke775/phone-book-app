-- 電話帳アプリ テーブル設計
--
-- 観点:
-- 1. カラム候補: 名前・ふりがな・電話番号・メールアドレス(+検討中: グループ、住所、備考)
-- 2. 型選定: 特に電話番号は数値型/文字列型どちらにするか
-- 3. NULL許容: 必須項目と任意項目の切り分け
-- 4. 主キー: 連番IDか、他の値か
-- 5. 一意制約: 重複を許さない項目はあるか
-- 6. 並び替え・検索: ふりがな順の一覧、名前・ふりがなの部分一致検索

CREATE TABLE contacts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    kana VARCHAR(255) NOT NULL,
    phone_number VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    address VARCHAR(255)
);

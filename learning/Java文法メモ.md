# Java文法メモ(TypeScript/JavaScriptとの対応)

アルゴリズム自体はpaizaでAランク取得済みで理解済み。ここではJava特有の文法だけを、書き慣れているTypeScript/JavaScriptと対応させて覚える。

## 実行方法(環境構築なしでOK)

Spring Boot/Mavenは使わず、`javac`(コンパイラ)と`java`(実行)だけで動かす。

```bash
javac Main.java   # コンパイル → Main.class が生成される
java Main         # 実行
```

## 1. プログラムの基本構造

TS/JSと違い、Javaは全てのコードがクラスの中に書かれ、実行の起点は`main`メソッド固定。

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java");
    }
}
```

対応するTS:
```ts
console.log("Hello, TypeScript");
```

- ファイル名は`public class`の名前と一致させる必要がある(`Main.java` → `class Main`)
- `System.out.println(...)`が`console.log(...)`にあたる

## 2. 変数と型

TSは`let x: number`のように「変数名: 型」だが、Javaは「型 変数名」で順番が逆。また、TSの`number`は1種類だが、Javaは整数と小数で型が分かれる。

```java
int age = 25;          // 整数
double price = 19.8;   // 小数
boolean isActive = true;
String name = "Ken";   // 文字列はStringクラス(小文字のstringではない)
```

対応するTS:
```ts
let age: number = 25;
let price: number = 19.8;
let isActive: boolean = true;
let name: string = "Ken";
```

つまずきやすい点:
- `int`と`double`を混ぜて計算すると型変換が必要になる場合がある(例: `int / int`は整数除算になり切り捨てられる)
- `String`は先頭大文字(クラス)、`int`/`double`/`boolean`は小文字(プリミティブ型)という使い分けがある

## 3. 標準入力(Scanner)

paizaの問題は標準入力を使うことが多いので、まずここを押さえる。

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        System.out.println(a + b);
    }
}
```

## 4. 条件分岐・ループ

if/else、for、whileの書き方自体はTS/JSとほぼ同じ(波括弧を使う言語同士なので違和感は少ないはず)。

```java
if (age >= 20) {
    System.out.println("成人");
} else {
    System.out.println("未成年");
}

for (int i = 0; i < 5; i++) {
    System.out.println(i);
}
```

## 5. 配列・リスト

TSの`number[]`にあたるのが配列(固定長)。可変長で使いたい場合は`ArrayList`を使う。

```java
int[] numbers = {1, 2, 3};          // 固定長配列

import java.util.ArrayList;
ArrayList<Integer> list = new ArrayList<>();
list.add(10);
list.add(20);
```

対応するTS:
```ts
const numbers: number[] = [1, 2, 3];
const list: number[] = [];
list.push(10);
```

- `ArrayList<Integer>`のように、プリミティブ型(`int`)ではなくラッパークラス(`Integer`)を使う点に注意

## 6. メソッド(関数)

TSは`function`または`() => {}`だが、Javaはクラスの中に必ずメソッドとして定義し、戻り値の型を明記する。

```java
public static int add(int a, int b) {
    return a + b;
}
```

対応するTS:
```ts
function add(a: number, b: number): number {
    return a + b;
}
```

## 練習問題(paiza Dランク相当)

以下は`Main.java`として保存し、`javac Main.java && java Main`で動作確認する。

### 問題1: 2つの整数の四則演算

標準入力で整数`a`, `b`を受け取り、`a + b`, `a - b`, `a * b`, `a / b`を1行ずつ出力する。

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();

        // ここに続きを書く
    }
}
```

### 問題2: 偶数・奇数判定

標準入力で整数`n`を受け取り、偶数なら`"Even"`、奇数なら`"Odd"`と出力する。

### 問題3: 1からNまでの合計

標準入力で整数`n`を受け取り、1から`n`までの合計を出力する(forループを使う)。

---

書けたら教えてください。1問ずつ一緒に確認していきましょう。

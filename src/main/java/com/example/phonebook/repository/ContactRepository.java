package com.example.phonebook.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.phonebook.entity.Contact;
import java.util.List;

public interface ContactRepository extends JpaRepository<Contact, Long> {

    // Spring Data JPAには「メソッド名のルールに沿って書くだけでSQLを自動生成してくれる」機能がある。
    // findBy〇〇, OrderBy〇〇, Containing, Or/And などのキーワードを組み合わせて名前を書くだけでよく、
    // 中身(実装)は一切書かなくていい。

    // 1. 一覧をふりがな順で全件取得するメソッド
    //    ルール: findAllByOrderBy + カラム名(先頭大文字) + Asc(昇順) or Desc(降順)
    //    戻り値の型: List<Contact>
    //    例: findAllByOrderByXxxAsc()  ← Xxxをkanaに置き換えて書いてみる
    List<Contact> findAllByOrderByKanaAsc();

    // 2. 名前・ふりがなの部分一致検索メソッド
    //    ルール: findBy + カラム名(先頭大文字) + Containing + Or + カラム名(先頭大文字) + Containing
    //    引数: 検索したい文字列を2つ(name用とkana用)受け取る形にする
    //    戻り値の型: List<Contact>
    //    例: findByXxxContainingOrYyyContaining(String xxx, String yyy)
    List<Contact> findByKanaContainingOrNameContaining(String kana, String name);

}

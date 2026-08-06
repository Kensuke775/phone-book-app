package com.example.phonebook.entity;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;

// Entity(エンティティ)は、JPAというライブラリに「このクラスはDBのテーブルの1行と対応するデータですよ」と教えるための印です。
// @Entityをクラスに付けると、JPA(実際に動くのはHibernateというライブラリ)がそのクラスを「DBと同期して管理すべき対象」として認識します。これにより、後でContactRepositoryというクラスを作った時に、SQLを1行も書かずに「保存」「検索」「更新」「削除」ができるようになります(JPAが裏側で自動的にSQLを組み立ててくれる)。
// イメージとしては、Next.jsでPrismaのようなORMを使ったことがあれば、schema.prismaのmodel定義に近い役割です。Javaの場合は別ファイルではなく、Javaのクラス自体にアノテーションを付けて同じことを表現します。
// @Entityを付けていないただのJavaクラスは、JPAから見れば「ただのオブジェクト」で、DBとは何の関係もありません。この印があって初めて、DBとやり取りする対象になります。

//「Entity」はContactクラスの中身ではなく、Contactクラス全体を指します
@Entity
@Table(name = "contacts")
public class Contact {
    // @Id: このフィールドが主キーであることを示す印
    // @GeneratedValue(strategy = GenerationType.IDENTITY): 値の採番をDB側に任せる、という指定。テーブル設計でidをSERIAL(DB側の自動採番)にしたので、それに対応する書き方です。JPA側で番号を作るのではなく、「DBが採番した値をそのまま使う」という意味です
    // private Long id;: 実際のフィールド宣言。型がlong(小文字)ではなくLong(大文字、ラッパークラス)なのは、DBに保存する前はidがまだ存在しない(null)状態を表現する必要があるためです。プリミティブ型のlongはnullを持てませんが、Longは持てます
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 4. name (NOT NULL なので @Column(nullable = false) を付ける)
    //    型は String
    @Column(nullable = false)
    @NotBlank
    private String name;

    // 5. kana (NOT NULL)
    @Column(nullable = false)
    @NotBlank
    private String kana;

    // 6. phoneNumber (NOT NULL)
    //    Javaのフィールド名はキャメルケースでOK → 自動でDBの phone_number に対応する
    @Column(nullable = false)
    @NotBlank
    private String phoneNumber;
    // 7. email (NULL許容 → @Column は付けなくていい)
    @Email
    private String email;
    // 8. address (NULL許容)
    private String address;

    public Long getId(){
        return id;
    }

    public void setId(Long id){
        this.id = id;
    }

    public String getName(){
        return name;
    }

    public void setName(String name){
        this.name = name;
    }

    public String getKana(){
        return kana;
    }

    public void setKana(String kana){
        this.kana = kana;
    }

    public String getPhoneNumber(){
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber){
        this.phoneNumber = phoneNumber;
    }


    public String getEmail(){
        return email;
    }

    public void setEmail(String email){
        this.email = email;
    }

    public String getAddress(){
        return address;
    }

    public void setAddress(String address){
        this.address = address;
    }
}
package com.example.phonebook.controller;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.example.phonebook.service.ContactService;

import jakarta.validation.Valid;

import com.example.phonebook.entity.Contact;
import java.util.List;
import java.util.Optional;

//クロスオリジン用
import org.springframework.web.bind.annotation.CrossOrigin;
@CrossOrigin(origins = "http://localhost:5173")

@RestController
@RequestMapping("/api/contacts")

// @RestController
// このクラスが「HTTPリクエストを受け取って、JSONを直接返す」役割であることを示す印です。Next.jsでAPI Routeのファイル(route.tsなど)を作った時と同じ立ち位置で、「ここがAPIのエンドポイントですよ」とSpring Bootに伝えています。


// @RequestMapping("/api/contacts")
// クラス全体に共通するURLの土台部分を指定します。これを付けておくと、クラスの中の各メソッドは/api/contactsから始まるURLとして扱われます(重複を書かなくて済むための省略記法)。

public class ContactController {
    private final ContactService contactService;

    public ContactController(ContactService contactService){
        this.contactService = contactService;
    }

    // @GetMapping / @PostMapping
    // GET(データを取得する時)とPOST(データを新規作成する時)のHTTPリクエストを、それぞれ対応するメソッドに紐付けます。
    // ZasekiでGET関数、POST関数をファイルにexportしていたのと同じ役割ですが、
    // Spring Bootではファイルの位置ではなくアノテーションでこれを表現します。

    @GetMapping
    public List<Contact> getAllContacts(){
        return contactService.getAllContacts();
    }

    // @PathVariable
    // URLの中に埋め込まれた値({id}の部分)を、メソッドの引数として受け取るための印です。

    @GetMapping("/{id}")
    public Optional<Contact> getContactById(@PathVariable Long id){
        return this.contactService.getContactById(id);
    }

    // @GetMapping / @PostMapping
    // GET(データを取得する時)とPOST(データを新規作成する時)のHTTPリクエストを、それぞれ対応するメソッドに紐付けます。ZasekiでGET関数、POST関数をファイルにexportしていたのと同じ役割ですが、Spring Bootではファイルの位置ではなくアノテーションでこれを表現します。

    @PostMapping
    public Contact createContact(@Valid @RequestBody Contact contact) {
        return this.contactService.createContact(contact);
    }

    @DeleteMapping("/{id}")
    public void deleteContact(@PathVariable Long id) {
        contactService.deleteContact(id);
    }

    @GetMapping("/search")
    public List<Contact> searchContacts(@RequestParam String keyword) {
        return contactService.searchContacts(keyword);
    }

    @PutMapping("/{id}")
    public Contact updateContact(@PathVariable Long id, @Valid @RequestBody Contact contact) {
        return contactService.updateContact(id, contact);
    }
}

package com.example.phonebook.service;

import com.example.phonebook.repository.ContactRepository;
import org.springframework.stereotype.Service;
import com.example.phonebook.entity.Contact;
import java.util.List;
import java.util.Optional;

@Service
public class ContactService {
    private final ContactRepository contactRepository;

    //コンストラクタ(名前は選べません。クラス名と完全に同じ名前にする、というJavaの厳格なルールがあります。)
    public ContactService(ContactRepository contactRepository){
        this.contactRepository = contactRepository;
    }

    //複数なのでList
    public List<Contact> searchContacts(String keyword){
        return contactRepository.findByKanaContainingOrNameContaining(keyword, keyword);
    }

    //一件のみなのでOptional
    public Optional<Contact> getContactById(Long id) {
       return contactRepository.findById(id);
    }

    public Contact createContact(Contact contact) {
        return contactRepository.save(contact);
    }

    public List<Contact> getAllContacts(){
        return contactRepository.findAllByOrderByKanaAsc();
    }

    //voidは返り値なし
    public void deleteContact(Long id) {
        contactRepository.deleteById(id);
     }

     public Contact updateContact(Long id, Contact updatedContact) {
        Contact existingContact = contactRepository.findById(id).orElseThrow();
        existingContact.setName(updatedContact.getName());
        existingContact.setKana(updatedContact.getKana());
        existingContact.setPhoneNumber(updatedContact.getPhoneNumber());
        existingContact.setEmail(updatedContact.getEmail());
        existingContact.setAddress(updatedContact.getAddress());
        return contactRepository.save(existingContact);
    }

}

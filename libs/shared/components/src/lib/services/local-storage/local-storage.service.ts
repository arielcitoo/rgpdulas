import { Injectable } from '@angular/core';
import { AESEncryptDecryptService } from './aesencrypt-decrypt.service';

@Injectable({
  providedIn: 'root',
})
export class LocalStorageService {
  token_key = 'O.o';
  profile_key = '|q_p|';

  constructor(private aesEncryptDecryptService: AESEncryptDecryptService) { }

  setToken(value: any) {
    // localStorage.setItem(this.token_key, this.aesEncryptDecryptService.encrypt(JSON.stringify(value)));
    localStorage.setItem(this.token_key, JSON.stringify(value));
  }

  tokenExpired() {
    const token = this.getToken().access_token;
    const expiry = JSON.parse(atob(token.split('.')[1])).exp;
    // const iat = (JSON.parse(atob(token.split('.')[1]))).iat;
    // console.log(iat);
    // console.log(expiry);
    // console.log(expiry - iat);
    return Math.floor(new Date().getTime() / 1000) >= expiry;
  }

  getToken() {
    const oo = localStorage.getItem(this.token_key);
    return JSON.parse(oo);
    // if (oo) return JSON.parse(this.aesEncryptDecryptService.decrypt(oo));
    // else return null;
  }

  isLogged() {
    if (this.getToken()) {
      return true;
    } else {
      return false;
    }
  }

  removeToken() {
    localStorage.removeItem(this.token_key);
    localStorage.removeItem(this.profile_key);
  }

  setProfile(value: string) {
    localStorage.setItem(
      this.profile_key,
      this.aesEncryptDecryptService.encrypt(value)
    );
  }

  setKey(key: string, value: string) {
    localStorage.setItem(key, this.aesEncryptDecryptService.encrypt(value));
  }

  getKey(key: string) {
    const encryptedValue = localStorage.getItem(key);
    if (encryptedValue) {
      return this.aesEncryptDecryptService.decrypt(encryptedValue);
    }
    return null;
  }


  getProfile() {
    return JSON.parse(
      this.aesEncryptDecryptService.decrypt(
        localStorage.getItem(this.profile_key)
      )
    );
  }
  clearAllKeys() {
    localStorage.clear();
  }
  removeKey(key: string) {
    localStorage.removeItem(key);
  }
}

import { Injectable } from '@nestjs/common';
import { compare, genSalt, hash } from 'bcrypt';

@Injectable()
export class BcryptService {
  /**
   * Generates a salt and hashes the provided plaintext data.
   *
   * @param {string} data - The plaintext data to be hashed.
   * @returns {Promise<string>} A promise that resolves to the hashed string.
   */
  async hash(data: string): Promise<string> {
    const salt = await genSalt();
    return hash(data, salt);
  }

  /**
   * Compares a plaintext string with an encrypted hash.
   *
   * @param {string} data - The plaintext data to compare.
   * @param {string} encrypted - The hashed string to compare against.
   * @returns {Promise<boolean>} A promise that resolves to true if the data matches the hash; otherwise, false.
   */
  async compare(data: string, encrypted: string): Promise<boolean> {
    return compare(data, encrypted);
  }
}

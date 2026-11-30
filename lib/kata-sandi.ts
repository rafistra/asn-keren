import { hash, verify } from "@node-rs/argon2";

// NFR-003: kata sandi di-hash dengan Argon2id (algoritma bawaan @node-rs/argon2).
export async function hashKataSandi(sandi: string) {
  return hash(sandi, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
}

export async function cocokKataSandi(hashTersimpan: string, sandi: string) {
  try {
    return await verify(hashTersimpan, sandi);
  } catch {
    return false;
  }
}

import { compare, hash } from 'bcryptjs'

// Biaya hashing bcrypt. Semakin tinggi, semakin lambat namun semakin aman.
const BCRYPT_ROUNDS = 10

type BunPassword = {
    verify(password: string, hash: string): Promise<boolean>
}

/**
 * Hash password dengan bcrypt agar bisa berjalan di Node.js maupun Bun.
 */
export async function hashPassword(password: string): Promise<string> {
    return hash(password, BCRYPT_ROUNDS)
}

/**
 * Verifikasi password.
 *
 * Hash baru memakai bcrypt. Hash lama yang dibuat dengan Bun.password memakai
 * Argon2id, jadi tetap diverifikasi lewat Bun jika aplikasi dijalankan dengan
 * runtime Bun. Di Node.js, pengguna dengan hash lama perlu mengatur ulang
 * password.
 */
export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
    if (passwordHash.startsWith('$argon2')) {
        const bun = (globalThis as typeof globalThis & { Bun?: { password: BunPassword } }).Bun

        if (!bun) {
            return false
        }

        return bun.password.verify(password, passwordHash)
    }

    return compare(password, passwordHash)
}

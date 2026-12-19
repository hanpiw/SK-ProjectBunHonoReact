// import PrismaClient dari @prisma/client
import { PrismaClient } from '../generated/prisma/client.js'

// inisialisasi prisma client
const prisma = new PrismaClient()

// export default prisma agar bisa digunakan di file lain
export default prisma

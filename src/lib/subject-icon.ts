import {
  Atom,
  BookOpen,
  Calculator,
  Dumbbell,
  FlaskConical,
  Globe,
  HandHeart,
  Landmark,
  Languages,
  Laptop,
  Palette,
  Scale,
  type LucideIcon,
} from 'lucide-react'

/**
 * Ikon mata pelajaran dari namanya (DESIGN.md 8). Mapel dibuat admin dengan nama bebas, jadi pencocokan memakai kata
 * kunci yang umum di SMP/MTs. Nama yang tidak dikenali memakai ikon buku, sehingga ikon tidak pernah menebak arti lain.
 */
const rules: [RegExp, LucideIcon][] = [
  [/\b(ipa|sains|science)\b/i, FlaskConical],
  [/fisika|physics/i, Atom],
  [/kimia|chemistry|biologi|biology/i, FlaskConical],
  [/matematika|math/i, Calculator],
  [/inggris|english|arab|arabic|jepang|mandarin/i, Globe],
  [/bahasa|indonesia|sunda|jawa|language/i, Languages],
  [/\b(ips|sejarah|geografi|ekonomi|history|social)\b/i, Landmark],
  [/pkn|ppkn|pancasila|kewarganegaraan|civic/i, Scale],
  [/agama|\bpai\b|fiqih|fikih|akidah|aqidah|quran|hadis|hadits|religion/i, HandHeart],
  [/pjok|olahraga|penjas|sport|physical/i, Dumbbell],
  [/seni|budaya|prakarya|\bart\b/i, Palette],
  [/informatika|\btik\b|komputer|computer|\bict\b/i, Laptop],
]

export function subjectIcon(name: string | null | undefined): LucideIcon {
  if (!name) return BookOpen
  return rules.find(([pattern]) => pattern.test(name))?.[1] ?? BookOpen
}

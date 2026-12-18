import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { pl } from '@payloadcms/translations/languages/pl'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Files } from './collections/Files'
import { Publications } from './collections/Publications'
import { Items } from './collections/Items'
import { Windows } from './collections/Windows'
import { Home } from './globals/Home'
import { TextColorFeature } from './lexical/textColor/feature.server'
import { WindowTriggerFeature } from './lexical/windowTrigger/feature.server'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Items, Publications, Media, Files, Windows, Users],
  globals: [Home],
  i18n: {
    supportedLanguages: { pl, en },
    fallbackLanguage: 'pl',
  },
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [...defaultFeatures, TextColorFeature(), WindowTriggerFeature()],
  }),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
    },
    // Drizzle push recreates the same index twice and rolls the whole change back.
    push: false,
  }),
  sharp,
  plugins: [],
})
